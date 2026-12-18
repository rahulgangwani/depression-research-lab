import { useEffect, useMemo, useRef, useState } from 'react'
import { BrainScene, webglAvailable, type LabelOut, type SceneState, type View } from '../three/BrainScene'
import { PATHWAYS, REGIONS, REGION_BY_ID } from '../data/regions'
import { Callout, Evidence, ModelCard, RefList, Segmented, Toggle } from '../ui/primitives'
import type { BrainRegion } from '../data/types'

const KIND_LABEL: Record<BrainRegion['kind'], string> = {
  cortex: 'Cortex',
  subcortical: 'Subcortical',
  brainstem: 'Brainstem / midbrain',
  hypothalamic: 'Hypothalamic',
}

/** Flat 2D fallback drawn from the same coordinates, used when WebGL is unavailable. */
function Flat2D({ selected, onSelect, visible }: { selected: string | null; onSelect: (id: string) => void; visible: string[] }) {
  // Sagittal projection: y (anterior) to the right, z (superior) up.
  const W = 560
  const H = 360
  const sx = (y: number) => W / 2 + y * 3.4
  const sy = (z: number) => H / 2 - z * 3.4
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Flat sagittal diagram of brain regions" style={{ width: '100%', height: 'auto' }}>
      <ellipse cx={W / 2 + 10} cy={H / 2 - 20} rx={150} ry={105} fill="#132038" stroke="#2c3d60" />
      <ellipse cx={W / 2 - 95} cy={H / 2 + 56} rx={46} ry={30} fill="#16243d" stroke="#2c3d60" />
      <rect x={W / 2 - 22} y={H / 2 + 20} width={26} height={78} rx={12} fill="#16243d" stroke="#2c3d60" />
      {REGIONS.filter((r) => visible.includes(r.id)).map((r) => (
        <g key={r.id} className="pin" onClick={() => onSelect(r.id)} tabIndex={0} role="button" aria-label={r.name} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(r.id)}>
          <ellipse cx={sx(r.centre[1])} cy={sy(r.centre[2])} rx={Math.max(5, r.radii[1] * 1.5)} ry={Math.max(5, r.radii[2] * 1.5)} fill={r.color} opacity={selected === r.id ? 0.95 : 0.6} stroke={selected === r.id ? '#e7ecf7' : 'none'} strokeWidth="1.5" />
          <text x={sx(r.centre[1])} y={sy(r.centre[2]) - Math.max(7, r.radii[2] * 1.5) - 3} textAnchor="middle" fill="#b7c2d9" fontSize="10">
            {r.abbr}
          </text>
        </g>
      ))}
      <text x={12} y={H - 10} fill="#5d6a86" fontSize="10" fontFamily="var(--mono)">
        Sagittal schematic · anterior to the right · not to scale
      </text>
    </svg>
  )
}

export function BrainExplorer({ focus, compact }: { focus?: string[]; compact?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<BrainScene | null>(null)
  const [labels, setLabels] = useState<LabelOut[]>([])
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(focus?.[0] ?? null)
  const [shell, setShell] = useState<SceneState['shell']>('glass')
  const [overlay, setOverlay] = useState<SceneState['overlay']>('none')
  const [view, setView] = useState<View>('lateral')
  const [showLabels, setShowLabels] = useState(true)
  const [spin, setSpin] = useState(false)
  const [bilateral, setBilateral] = useState(true)
  const [kinds, setKinds] = useState<BrainRegion['kind'][]>(['cortex', 'subcortical', 'brainstem', 'hypothalamic'])
  const [pathways, setPathways] = useState<string[]>([])
  const [gl] = useState(() => webglAvailable())
  const [error, setError] = useState<string | null>(null)

  const visible = useMemo(() => {
    const base = REGIONS.filter((r) => kinds.includes(r.kind)).map((r) => r.id)
    if (focus?.length) return Array.from(new Set([...focus, ...base.filter((b) => focus.includes(b))]))
    return base
  }, [kinds, focus])

  useEffect(() => {
    if (!gl || !hostRef.current) return
    const scene = new BrainScene(hostRef.current, {
      onLabels: setLabels,
      onPick: (id) => id && setSelected(id),
      onHover: setHovered,
    })
    sceneRef.current = scene
    scene.load(import.meta.env.BASE_URL + 'anatomy/').catch(() => setError('The brain surface model could not be loaded, so only the deep structures are shown.'))
    const ro = new ResizeObserver(() => scene.resize())
    ro.observe(hostRef.current)
    return () => {
      ro.disconnect()
      scene.dispose()
      sceneRef.current = null
    }
  }, [gl])

  useEffect(() => {
    sceneRef.current?.update({ shell, visible, selected, hovered, pathways, overlay, labels: showLabels, spin, view, bilateral })
  }, [shell, visible, selected, hovered, pathways, overlay, showLabels, spin, view, bilateral])

  const region = selected ? REGION_BY_ID[selected] : null

  return (
    <div className="lab">
      <div className="lab-head">
        <h3>Interactive 3D brain explorer</h3>
        <div className="row">
          <Segmented
            value={view}
            onChange={(v) => {
              setView(v)
              sceneRef.current?.applyView(v)
            }}
            label="Camera view"
            options={[
              { value: 'lateral', label: 'Lateral' },
              { value: 'medial', label: 'Medial' },
              { value: 'anterior', label: 'Front' },
              { value: 'superior', label: 'Top' },
            ]}
          />
          <Segmented
            value={shell}
            onChange={setShell}
            label="Cortical surface"
            options={[
              { value: 'glass', label: 'Glass' },
              { value: 'solid', label: 'Solid' },
              { value: 'hidden', label: 'Hidden' },
            ]}
          />
        </div>
      </div>

      <div className="lab-body wide-controls">
        <div className="lab-controls">
          <h4>Structures</h4>
          <div className="row" style={{ gap: 5, marginBottom: 10 }}>
            {(Object.keys(KIND_LABEL) as BrainRegion['kind'][]).map((k) => (
              <button key={k} className="chip" aria-pressed={kinds.includes(k)} onClick={() => setKinds((cur) => (cur.includes(k) ? cur.filter((c) => c !== k) : [...cur, k]))}>
                {KIND_LABEL[k]}
              </button>
            ))}
          </div>
          <div className="region-list" style={{ maxHeight: compact ? 220 : 300 }}>
            {REGIONS.filter((r) => kinds.includes(r.kind)).map((r) => (
              <button key={r.id} className="region-btn" aria-pressed={selected === r.id} onClick={() => setSelected(r.id === selected ? null : r.id)} onMouseEnter={() => setHovered(r.id)} onMouseLeave={() => setHovered(null)}>
                <span className="swatch" style={{ background: r.color }} />
                <span>
                  {r.name}
                  <span className="tiny muted" style={{ display: 'block' }}>
                    {r.abbr}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <h4>Circuits and networks</h4>
          <div className="row" style={{ gap: 5 }}>
            {PATHWAYS.map((p) => (
              <button
                key={p.id}
                className="chip"
                aria-pressed={pathways.includes(p.id)}
                style={pathways.includes(p.id) ? { borderColor: p.color, color: p.color } : undefined}
                onClick={() => setPathways((cur) => (cur.includes(p.id) ? cur.filter((c) => c !== p.id) : [...cur, p.id]))}
                title={p.about}
              >
                {p.short}
              </button>
            ))}
          </div>

          <h4>Overlay</h4>
          <Segmented
            value={overlay}
            onChange={setOverlay}
            label="Colour overlay"
            options={[
              { value: 'none', label: 'Anatomy', title: 'Each structure in its own colour' },
              { value: 'finding', label: 'Finding', title: 'Direction of the depression-associated difference' },
              { value: 'evidence', label: 'Evidence', title: 'How strong the evidence is for that structure' },
              { value: 'target', label: 'Targets', title: 'Structures that treatments target directly' },
            ]}
          />
          {overlay === 'finding' && (
            <div className="legend tiny" style={{ marginTop: 8 }}>
              <span>
                <i style={{ background: '#ff8aa6' }} /> higher / overactive
              </span>
              <span>
                <i style={{ background: '#6cb2ff' }} /> lower / underactive
              </span>
              <span>
                <i style={{ background: '#f0b64a' }} /> mixed or unclear
              </span>
            </div>
          )}
          {overlay === 'evidence' && (
            <p className="tiny muted" style={{ marginTop: 8 }}>
              Green through violet: established, strong, emerging, preliminary, controversial, hypothesis.
            </p>
          )}

          <h4>Display</h4>
          <Toggle label="Show labels" checked={showLabels} onChange={setShowLabels} />
          <Toggle label="Both hemispheres" checked={bilateral} onChange={setBilateral} hint="Turn off to see deep structures more clearly" />
          <Toggle label="Rotate automatically" checked={spin} onChange={setSpin} />
        </div>

        <div className="lab-stage">
          {error && <Callout tone="warn">{error}</Callout>}
          {gl ? (
            <div className="brain-stage" style={compact ? { height: 380 } : undefined}>
              <div ref={hostRef} style={{ position: 'absolute', inset: 0 }} />
              {labels
                .filter((l) => l.visible && (!selected || l.id === selected || l.id === hovered))
                .map((l) => (
                  <span key={l.id} className="brain-label" style={{ left: l.x, top: l.y }}>
                    {l.text}
                  </span>
                ))}
              <div className="brain-overlay">
                <span className="chip">Drag to rotate · scroll to zoom · click a structure</span>
                {hovered && <span className="chip accent">{REGION_BY_ID[hovered]?.name}</span>}
              </div>
            </div>
          ) : (
            <>
              <Callout tone="warn" title="3D view unavailable">
                This browser does not support WebGL, so the schematic 2D diagram below is shown instead. All the same structures are selectable.
              </Callout>
              <div className="label-diagram">
                <Flat2D selected={selected} onSelect={setSelected} visible={visible} />
              </div>
            </>
          )}

          {region ? (
            <div className="card fade-in" key={region.id}>
              <div className="spread">
                <div>
                  <span className="mod-num">{KIND_LABEL[region.kind]}</span>
                  <h3 style={{ margin: '2px 0 4px' }}>{region.name}</h3>
                  <div className="row" style={{ gap: 6 }}>
                    <span className="chip" style={{ borderColor: region.color, color: region.color }}>
                      {region.abbr}
                    </span>
                    {region.networks.map((n) => (
                      <span key={n} className="chip">
                        {n}
                      </span>
                    ))}
                    <Evidence level={region.evidence.level} />
                  </div>
                </div>
                <button className="btn small ghost" onClick={() => setSelected(null)}>
                  Clear selection
                </button>
              </div>
              <div className="grid g2" style={{ marginTop: 14 }}>
                <div className="stack">
                  <div>
                    <h4>Normal function</h4>
                    <p className="small muted" style={{ margin: 0 }}>
                      {region.function}
                    </p>
                  </div>
                  <div>
                    <h4>In emotion, motivation and cognition</h4>
                    <p className="small muted" style={{ margin: 0 }}>
                      {region.emotion}
                    </p>
                  </div>
                  <div>
                    <h4>How it communicates</h4>
                    <p className="small muted" style={{ margin: 0 }}>
                      {region.connections}
                    </p>
                  </div>
                </div>
                <div className="stack">
                  <div>
                    <h4>What has been found in depression</h4>
                    <p className="small muted" style={{ margin: 0 }}>
                      {region.depression}
                    </p>
                  </div>
                  <div>
                    <h4>Correlation, causation or uncertainty?</h4>
                    <p className="small muted" style={{ margin: 0 }}>
                      {region.evidenceType}
                    </p>
                    <p className="tiny muted" style={{ marginTop: 6 }}>
                      {region.evidence.note}
                    </p>
                  </div>
                  <div>
                    <h4>Treatment relevance</h4>
                    <p className="small muted" style={{ margin: 0 }}>
                      {region.treatments}
                    </p>
                  </div>
                </div>
              </div>
              <hr className="sep" />
              <RefList ids={region.refs} />
            </div>
          ) : (
            <div className="empty">Select a structure in the 3D view or the list to open its learning panel.</div>
          )}

          {pathways.length > 0 && (
            <div className="grid" style={{ gap: 10 }}>
              {pathways.map((id) => {
                const p = PATHWAYS.find((x) => x.id === id)!
                return (
                  <div key={id} className="card tight">
                    <div className="row" style={{ gap: 8 }}>
                      <span className="swatch" style={{ background: p.color }} />
                      <b>{p.name}</b>
                    </div>
                    <p className="small muted" style={{ margin: '6px 0 0' }}>
                      {p.about}
                    </p>
                    <div className="row tiny muted" style={{ marginTop: 6 }}>
                      {p.nodes.map((n) => REGION_BY_ID[n]?.abbr).join(' → ')}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <ModelCard
            variables={['Which structures and circuits are displayed', 'Camera view and cortical surface rendering', 'Which overlay colours the structures']}
            assumptions={[
              'Deep structures are drawn as smooth ellipsoids at rounded textbook coordinates in an approximately MNI-like frame.',
              'Pathways are smooth tubes between structure centres; real axonal tracts follow different routes and branch extensively.',
              'The cortical surface is a template average, only approximately aligned to the schematic deep structures.',
            ]}
            modelled={[
              'Structure size and position are illustrative, not measured from any individual.',
              'The "finding" overlay compresses a varied literature into one arrow per structure.',
            ]}
            notInferable={[
              'Any individual brain anatomy: template brains differ substantially from real ones.',
              'Surgical or stimulation targets: nothing here is accurate enough for planning.',
              'That a coloured structure is abnormal in any particular person.',
            ]}
            refs={['schmaal2016', 'schmaal2017', 'kaiser2015']}
          />
        </div>
      </div>
      <div className="lab-foot">
        Surfaces adapted from Cortex Atlas anatomy (CC BY-SA 4.0, see public/anatomy/ATTRIBUTION.txt). Deep structures are schematic shapes generated in code and are not an atlas.
      </div>
    </div>
  )
}
