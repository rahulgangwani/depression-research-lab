/**
 * Three.js scene for the Brain Explorer.
 *
 * The cortical/cerebellar/brainstem surfaces come from the bundled anatomy file
 * (see public/anatomy/ATTRIBUTION.txt, CC BY-SA 4.0). Deep structures are
 * schematic ellipsoids generated in code from rounded textbook coordinates, and
 * pathways are tubes between those centres. Nothing here is an atlas.
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { REGIONS, PATHWAYS } from '../data/regions'
import type { BrainRegion } from '../data/types'

export type Shell = 'glass' | 'solid' | 'hidden'
export type View = 'lateral' | 'medial' | 'anterior' | 'superior'

export interface SceneState {
  shell: Shell
  /** Region ids to draw; others are hidden. */
  visible: string[]
  selected: string | null
  hovered: string | null
  /** Pathway ids to draw. */
  pathways: string[]
  /** Colour regions by their depression-associated direction of change. */
  overlay: 'none' | 'finding' | 'evidence' | 'target'
  labels: boolean
  spin: boolean
  view: View
  /** Both hemispheres, or right only (clearer for deep structures). */
  bilateral: boolean
}

export interface LabelOut {
  id: string
  text: string
  x: number
  y: number
  visible: boolean
}

const glassVert = /* glsl */ `
varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }`
const glassFrag = /* glsl */ `
uniform vec3 base; uniform vec3 rim; uniform float opacity;
varying vec3 vN; varying vec3 vV;
void main(){
  vec3 v = normalize(vV);
  vec3 n = dot(vN,vN) > 1e-10 ? normalize(vN) : v;
  float facing = abs(dot(n,v));
  float fres = pow(1.0 - facing, 2.3);
  float light = 0.4 + 0.6 * max(dot(n, normalize(vec3(-0.3,0.8,0.5))), 0.0);
  gl_FragColor = vec4(mix(base*light, rim, fres), opacity*(0.10+0.90*fres));
}`

const FINDING_COLOR: Record<string, string> = { up: '#ff8aa6', down: '#6cb2ff', mixed: '#f0b64a' }
const EVIDENCE_COLOR: Record<string, string> = {
  established: '#79d68f', strong: '#6cb2ff', emerging: '#5fd4c8', preliminary: '#f0b64a', controversial: '#ff8aa6', hypothesis: '#a597ff',
}

export class BrainScene {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private controls: OrbitControls
  private root = new THREE.Group()
  private shellMeshes: THREE.Mesh[] = []
  private regionMeshes = new Map<string, THREE.Mesh[]>()
  private pathwayMeshes = new Map<string, THREE.Object3D[]>()
  private raycaster = new THREE.Raycaster()
  private pointer = new THREE.Vector2()
  private frame = 0
  private dirty = true
  private disposed = false
  private state: SceneState | null = null
  private onLabels: (l: LabelOut[]) => void
  private onPick: (id: string | null) => void
  private onHover: (id: string | null) => void
  private host: HTMLElement
  private observer: IntersectionObserver
  private onScreen = true
  private quality = 1

  constructor(host: HTMLElement, cb: { onLabels: (l: LabelOut[]) => void; onPick: (id: string | null) => void; onHover: (id: string | null) => void }) {
    this.host = host
    this.onLabels = cb.onLabels
    this.onPick = cb.onPick
    this.onHover = cb.onHover

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.renderer.setClearColor(0x000000, 0)
    host.appendChild(this.renderer.domElement)

    this.camera = new THREE.PerspectiveCamera(36, 1, 1, 2000)
    this.camera.position.set(220, 60, 120)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.minDistance = 90
    this.controls.maxDistance = 460
    this.controls.target.set(0, -8, 2)
    this.controls.addEventListener('change', () => (this.dirty = true))

    this.scene.add(new THREE.AmbientLight(0xffffff, 1.0))
    const key = new THREE.DirectionalLight(0xffffff, 1.5)
    key.position.set(-90, 130, 110)
    this.scene.add(key)
    const fill = new THREE.DirectionalLight(0x9db4ff, 0.7)
    fill.position.set(120, -40, -80)
    this.scene.add(fill)
    this.scene.add(this.root)

    this.buildRegions()
    this.buildPathways()

    this.renderer.domElement.addEventListener('pointermove', this.handleMove)
    this.renderer.domElement.addEventListener('click', this.handleClick)
    this.renderer.domElement.addEventListener('pointerleave', () => {
      this.onHover(null)
    })

    this.observer = new IntersectionObserver(([e]) => {
      this.onScreen = e.isIntersecting
    })
    this.observer.observe(host)
    this.resize()
    this.loop()
  }

  /** Load the surface shell. Safe to call once; failure leaves the deep model usable. */
  async load(base: string): Promise<void> {
    const [meta, bin] = await Promise.all([
      fetch(base + 'brain.json').then((r) => {
        if (!r.ok) throw new Error('anatomy manifest unavailable')
        return r.json() as Promise<{ parts: { name: string; vertices: number; triangles: number; offset: number }[] }>
      }),
      fetch(base + 'brain.bin').then((r) => {
        if (!r.ok) throw new Error('anatomy surfaces unavailable')
        return r.arrayBuffer()
      }),
    ])
    for (const part of meta.parts) {
      if (part.name === 'scalp') continue
      const q = new Int16Array(bin, part.offset, part.vertices * 3)
      const tris = new Uint32Array(bin.slice(part.offset + part.vertices * 6, part.offset + part.vertices * 6 + part.triangles * 12))
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(q, (v) => v / 64), 3))
      g.setIndex(new THREE.BufferAttribute(tris, 1))
      g.computeVertexNormals()
      const tint = part.name === 'cerebellum' ? '#9fb0e8' : part.name === 'brainstem' ? '#aebbe0' : '#93a9d8'
      const glass = new THREE.ShaderMaterial({
        vertexShader: glassVert,
        fragmentShader: glassFrag,
        uniforms: { base: { value: new THREE.Color(tint) }, rim: { value: new THREE.Color('#dce9ff') }, opacity: { value: 0.5 } },
        transparent: true,
        depthWrite: false,
      })
      const solid = new THREE.MeshStandardMaterial({ color: part.name === 'cerebellum' ? '#c9aeb4' : '#d6b9b6', roughness: 0.82, metalness: 0 })
      const mesh = new THREE.Mesh(g, glass)
      mesh.renderOrder = 2
      mesh.userData = { glass, solid, part: part.name }
      this.shellMeshes.push(mesh)
      this.root.add(mesh)
    }
    if (this.state) this.update(this.state)
    this.dirty = true
  }

  private ellipsoid(r: BrainRegion, mirror: boolean): THREE.Mesh {
    const g = new THREE.SphereGeometry(1, 26, 18)
    const m = new THREE.MeshStandardMaterial({ color: r.color, roughness: 0.42, metalness: 0.05, transparent: true, opacity: 0.95, emissive: new THREE.Color(r.color), emissiveIntensity: 0.12 })
    const mesh = new THREE.Mesh(g, m)
    mesh.scale.set(r.radii[0], r.radii[1], r.radii[2])
    mesh.position.set(mirror ? -r.centre[0] : r.centre[0], r.centre[1], r.centre[2])
    mesh.renderOrder = 4
    mesh.userData = { regionId: r.id, baseColor: r.color }
    return mesh
  }

  private buildRegions() {
    for (const r of REGIONS) {
      const meshes = [this.ellipsoid(r, false)]
      if (!r.midline) meshes.push(this.ellipsoid(r, true))
      meshes.forEach((m) => this.root.add(m))
      this.regionMeshes.set(r.id, meshes)
    }
  }

  private buildPathways() {
    for (const p of PATHWAYS) {
      const objs: THREE.Object3D[] = []
      for (const mirror of [false, true]) {
        const pts = p.nodes
          .map((n) => REGIONS.find((r) => r.id === n))
          .filter((r): r is BrainRegion => !!r)
          .map((r) => new THREE.Vector3(mirror && !r.midline ? -r.centre[0] : r.centre[0], r.centre[1], r.centre[2]))
        if (pts.length < 2) continue
        const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4)
        const geo = new THREE.TubeGeometry(curve, 64, 1.1, 8, false)
        const mat = new THREE.MeshStandardMaterial({ color: p.color, emissive: new THREE.Color(p.color), emissiveIntensity: 0.5, roughness: 0.4, transparent: true, opacity: 0.85 })
        const tube = new THREE.Mesh(geo, mat)
        tube.renderOrder = 5
        objs.push(tube)
        this.root.add(tube)
        if (mirror) break // midline-only pathways are drawn once
      }
      this.pathwayMeshes.set(p.id, objs)
    }
  }

  private hitTargets(): THREE.Mesh[] {
    const out: THREE.Mesh[] = []
    for (const [id, meshes] of this.regionMeshes) {
      if (this.state && !this.state.visible.includes(id)) continue
      for (const m of meshes) if (m.visible) out.push(m)
    }
    return out
  }

  private pickAt(ev: PointerEvent | MouseEvent): string | null {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.pointer.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1)
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hits = this.raycaster.intersectObjects(this.hitTargets(), false)
    return hits.length ? (hits[0].object.userData.regionId as string) : null
  }

  private handleMove = (ev: PointerEvent) => {
    const id = this.pickAt(ev)
    this.renderer.domElement.style.cursor = id ? 'pointer' : 'grab'
    this.onHover(id)
  }

  private handleClick = (ev: MouseEvent) => {
    this.onPick(this.pickAt(ev))
  }

  /** Apply view state. Call whenever the React state changes. */
  update(s: SceneState) {
    const prev = this.state
    this.state = s

    for (const mesh of this.shellMeshes) {
      mesh.visible = s.shell !== 'hidden'
      const want = s.shell === 'solid' ? (mesh.userData.solid as THREE.Material) : (mesh.userData.glass as THREE.Material)
      if (mesh.material !== want) mesh.material = want
      mesh.renderOrder = s.shell === 'solid' ? 1 : 2
    }

    for (const r of REGIONS) {
      const meshes = this.regionMeshes.get(r.id) ?? []
      const on = s.visible.includes(r.id)
      for (const [i, m] of meshes.entries()) {
        m.visible = on && (s.bilateral || i === 0)
        const mat = m.material as THREE.MeshStandardMaterial
        let color = r.color
        if (s.overlay === 'finding') color = FINDING_COLOR[r.finding ?? 'mixed']
        else if (s.overlay === 'evidence') color = EVIDENCE_COLOR[r.evidence.level]
        else if (s.overlay === 'target') color = r.target?.length ? '#5fd4c8' : '#48566f'
        const selected = s.selected === r.id
        const hovered = s.hovered === r.id
        mat.color.set(color)
        mat.emissive.set(color)
        mat.emissiveIntensity = selected ? 0.75 : hovered ? 0.4 : 0.12
        mat.opacity = s.selected && !selected ? 0.42 : 0.95
        const k = selected ? 1.14 : 1
        m.scale.set(r.radii[0] * k, r.radii[1] * k, r.radii[2] * k)
      }
    }

    for (const [id, objs] of this.pathwayMeshes) {
      const on = s.pathways.includes(id)
      for (const o of objs) o.visible = on
    }

    this.controls.autoRotate = s.spin
    this.controls.autoRotateSpeed = 0.9

    if (!prev || prev.view !== s.view) this.applyView(s.view)
    this.dirty = true
  }

  applyView(v: View) {
    const d = 230
    const target: Record<View, [number, number, number]> = {
      lateral: [d, 20, 40],
      medial: [8, 20, d],
      anterior: [10, 14, -d],
      superior: [6, d, 30],
    }
    const [x, y, z] = target[v]
    this.camera.position.set(x, y, z)
    this.controls.target.set(0, -8, 2)
    this.controls.update()
    this.dirty = true
  }

  resize() {
    const w = this.host.clientWidth || 600
    const h = this.host.clientHeight || 420
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2) * this.quality)
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.dirty = true
  }

  private emitLabels() {
    if (!this.state?.labels) {
      this.onLabels([])
      return
    }
    const w = this.renderer.domElement.clientWidth
    const h = this.renderer.domElement.clientHeight
    const out: LabelOut[] = []
    const camDir = new THREE.Vector3()
    this.camera.getWorldDirection(camDir)
    for (const r of REGIONS) {
      if (!this.state.visible.includes(r.id)) continue
      const p = new THREE.Vector3(r.centre[0], r.centre[1] + r.radii[1] * 0.2, r.centre[2] + r.radii[2] + 2)
      const world = p.clone()
      const toPoint = world.clone().sub(this.camera.position)
      const proj = world.clone().project(this.camera)
      const onScreen = proj.z < 1 && Math.abs(proj.x) < 1.05 && Math.abs(proj.y) < 1.05 && toPoint.dot(camDir) > 0
      out.push({ id: r.id, text: r.abbr, x: ((proj.x + 1) / 2) * w, y: ((1 - proj.y) / 2) * h, visible: onScreen })
    }
    this.onLabels(out)
  }

  private last = 0
  private slowFrames = 0
  private loop = () => {
    if (this.disposed) return
    this.frame = requestAnimationFrame(this.loop)
    const t = performance.now()
    const dt = t - this.last
    if (!this.onScreen) {
      this.last = t
      return
    }
    const moving = this.controls.autoRotate || this.controls.enableDamping
    this.controls.update()
    if (this.dirty || this.controls.autoRotate) {
      this.renderer.render(this.scene, this.camera)
      this.emitLabels()
      this.dirty = this.controls.autoRotate || (moving && dt < 30)
      // Reduce resolution if frames are consistently slow.
      if (dt > 34) {
        this.slowFrames++
        if (this.slowFrames > 30 && this.quality > 0.6) {
          this.quality = 0.6
          this.slowFrames = 0
          this.resize()
        }
      } else if (this.slowFrames > 0) this.slowFrames--
    }
    this.last = t
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.frame)
    this.observer.disconnect()
    this.renderer.domElement.removeEventListener('pointermove', this.handleMove)
    this.renderer.domElement.removeEventListener('click', this.handleClick)
    this.controls.dispose()
    this.scene.traverse((o) => {
      const any = o as THREE.Mesh
      if (any.geometry) any.geometry.dispose()
      const mat = any.material as THREE.Material | THREE.Material[] | undefined
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
      else mat?.dispose()
    })
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}

export function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
