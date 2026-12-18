import { useMemo, useState } from 'react'
import { PATHWAY_DEFS, PATHWAY_BY_ID, edgeKey, type PathwayDef } from '../data/pathways'
import { Callout, Evidence, ModelCard, RefList } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

const NODE_W = 124
const NODE_H = 52
const GAP_X = 52
const GAP_Y = 34

function layout(def: PathwayDef) {
  const cols = Math.max(...def.nodes.map((n) => n.col)) + 1
  const rows = Math.max(...def.nodes.map((n) => n.row)) + 1
  return {
    width: cols * NODE_W + (cols - 1) * GAP_X + 24,
    height: rows * NODE_H + (rows - 1) * GAP_Y + 24,
    x: (c: number) => 12 + c * (NODE_W + GAP_X),
    y: (r: number) => 12 + r * (NODE_H + GAP_Y),
  }
}

export function PathwayExplorer({ preset, tasks }: LabProps) {
  const [id, setId] = useState(preset && PATHWAY_BY_ID[preset] ? preset : PATHWAY_DEFS[0].id)
  const def = PATHWAY_BY_ID[id]
  const [step, setStep] = useState(0)
  const [active, setActive] = useState<string[]>([])
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null)
  const lab = useLabTasks('pathways', tasks)

  const L = useMemo(() => layout(def), [def])
  const blocked = useMemo(() => new Set(active.flatMap((a) => def.interventions.find((i) => i.id === a)?.blocks ?? [])), [active, def])
  const boosted = useMemo(() => new Set(active.flatMap((a) => def.interventions.find((i) => i.id === a)?.boosts ?? [])), [active, def])

  // Walking through the pathway lights edges up to the current step.
  const litCount = step
  const node = selectedNode ? def.nodes.find((n) => n.id === selectedNode) : null
  const edge = selectedEdge ? def.edges.find((e) => edgeKey(e.from, e.to) === selectedEdge) : null

  const switchPathway = (next: string) => {
    setId(next)
    setStep(0)
    setActive([])
    setSelectedNode(null)
    setSelectedEdge(null)
    lab.complete('explored-' + next)
  }

  return (
    <LabFrame
      title="Biological pathway explorer"
      subtitle="Follow a pathway one step at a time, then switch interventions on to see which steps change."
      wide
      headerRight={<Evidence level={def.evidence} />}
      controls={
        <>
          <h4>Pathway</h4>
          <select value={id} onChange={(e) => switchPathway(e.currentTarget.value)} aria-label="Choose a pathway">
            {PATHWAY_DEFS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <p className="tiny muted" style={{ marginTop: 8 }}>
            {def.blurb}
          </p>

          <h4>Guided walk</h4>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn small" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
              ← Back
            </button>
            <button
              className="btn small primary"
              onClick={() => {
                const next = Math.min(def.walk.length, step + 1)
                setStep(next)
                if (next === def.walk.length) lab.complete('walk-' + id)
              }}
              disabled={step >= def.walk.length}
            >
              {step === 0 ? 'Start the walk' : 'Next step →'}
            </button>
            {step > 0 && (
              <button className="btn small ghost" onClick={() => setStep(0)}>
                Reset
              </button>
            )}
          </div>
          <p className="tiny muted" style={{ marginTop: 6 }}>
            Step {step} of {def.walk.length}
          </p>

          <h4>Interventions</h4>
          <div className="grid" style={{ gap: 4 }}>
            {def.interventions.map((iv) => (
              <button
                key={iv.id}
                className="chip"
                aria-pressed={active.includes(iv.id)}
                style={{ justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal', lineHeight: 1.35 }}
                onClick={() => {
                  setActive((cur) => (cur.includes(iv.id) ? cur.filter((c) => c !== iv.id) : [...cur, iv.id]))
                  lab.complete('intervention')
                }}
              >
                {iv.name}
              </button>
            ))}
          </div>

          {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
        </>
      }
      foot="Diagrams are simplified teaching schematics. Real pathways have more intermediates, regulatory loops and cell-type differences than can be drawn here."
    >
      {step > 0 && (
        <Callout tone="violet" title={`Step ${step} of ${def.walk.length}`}>
          <p style={{ margin: 0 }}>{def.walk[step - 1]}</p>
        </Callout>
      )}

      <div className="pathway scroll-x">
        <svg viewBox={`0 0 ${L.width} ${L.height}`} style={{ minWidth: Math.min(L.width, 980) }} role="group" aria-label={`${def.name} diagram`}>
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--line-2)" />
            </marker>
            <marker id="arrow-lit" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)" />
            </marker>
            <marker id="bar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 7 0 L 7 10" stroke="var(--rose)" strokeWidth="2.5" />
            </marker>
          </defs>

          {def.edges.map((e, i) => {
            const a = def.nodes.find((n) => n.id === e.from)!
            const b = def.nodes.find((n) => n.id === e.to)!
            const k = edgeKey(e.from, e.to)
            const x1 = L.x(a.col) + NODE_W / 2
            const y1 = L.y(a.row) + NODE_H / 2
            const x2 = L.x(b.col) + NODE_W / 2
            const y2 = L.y(b.row) + NODE_H / 2
            // Trim the line to the node edges so arrowheads are visible.
            const dx = x2 - x1
            const dy = y2 - y1
            const len = Math.hypot(dx, dy) || 1
            const tx = (dx / len) * (NODE_W / 2 + 6)
            const ty = (dy / len) * (NODE_H / 2 + 6)
            const sx = x1 + tx * Math.min(1, Math.abs(dx) / (Math.abs(dx) + Math.abs(dy) + 0.001) + 0.35)
            const sy = y1 + ty * 0.9
            const ex = x2 - tx * Math.min(1, Math.abs(dx) / (Math.abs(dx) + Math.abs(dy) + 0.001) + 0.35)
            const ey = y2 - ty * 0.9
            const mx = (sx + ex) / 2
            const my = (sy + ey) / 2 - (a.row === b.row ? 0 : 6)
            const isBlocked = blocked.has(k)
            const isBoosted = boosted.has(k)
            const lit = i < litCount || isBoosted
            const inhibitory = e.kind === 'inhibit'
            return (
              <g key={k} style={{ cursor: 'pointer' }} onClick={() => (setSelectedEdge(k), setSelectedNode(null))}>
                <path
                  className={`pw-edge ${lit && !isBlocked ? 'lit' : ''} ${inhibitory ? 'inhib' : ''}`}
                  d={`M${sx},${sy} Q${mx},${my} ${ex},${ey}`}
                  stroke={isBlocked ? 'var(--bad)' : isBoosted ? 'var(--amber)' : undefined}
                  strokeWidth={isBoosted ? 3 : undefined}
                  strokeDasharray={isBlocked ? '3 4' : inhibitory ? '5 4' : undefined}
                  markerEnd={inhibitory ? 'url(#bar)' : lit && !isBlocked ? 'url(#arrow-lit)' : 'url(#arrow)'}
                  opacity={isBlocked ? 0.5 : 1}
                />
                {isBlocked && (
                  <g>
                    <circle cx={mx} cy={my} r="9" fill="var(--bg)" stroke="var(--bad)" strokeWidth="1.5" />
                    <text x={mx} y={my + 4} textAnchor="middle" fill="var(--bad)" fontSize="11" fontFamily="var(--mono)">
                      ✕
                    </text>
                  </g>
                )}
                {e.label && !isBlocked && (
                  <text className="pw-edge-label" x={mx} y={my - 7} textAnchor="middle">
                    {e.label}
                  </text>
                )}
              </g>
            )
          })}

          {def.nodes.map((n) => {
            const isSel = selectedNode === n.id
            const touched = def.edges.slice(0, litCount).some((e) => e.from === n.id || e.to === n.id)
            return (
              <g
                key={n.id}
                className={`pw-node ${isSel ? 'active' : ''} ${litCount > 0 && !touched ? 'dim' : ''}`}
                transform={`translate(${L.x(n.col)},${L.y(n.row)})`}
                onClick={() => (setSelectedNode(n.id), setSelectedEdge(null))}
                tabIndex={0}
                role="button"
                aria-label={n.label}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (setSelectedNode(n.id), setSelectedEdge(null))}
              >
                <rect width={NODE_W} height={NODE_H} rx="10" />
                <text x={NODE_W / 2} y={n.sub ? 22 : 30} textAnchor="middle">
                  {n.label}
                </text>
                {n.sub && (
                  <text className="sub" x={NODE_W / 2} y={37} textAnchor="middle">
                    {n.sub}
                  </text>
                )}
                {n.kind === 'enzyme' && (
                  <text x={6} y={12} fontSize="8.5" fill="var(--amber)" fontFamily="var(--mono)">
                    ENZ
                  </text>
                )}
                {n.kind === 'outcome' && (
                  <text x={6} y={12} fontSize="8.5" fill="var(--accent)" fontFamily="var(--mono)">
                    OUT
                  </text>
                )}
                {n.kind === 'cell' && (
                  <text x={6} y={12} fontSize="8.5" fill="var(--violet)" fontFamily="var(--mono)">
                    CELL
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>

      <div className="legend tiny">
        <span>
          <i style={{ background: 'var(--accent)' }} /> active step
        </span>
        <span>
          <i style={{ background: 'var(--line-2)' }} className="dash" /> inhibition
        </span>
        <span>
          <i style={{ background: 'var(--bad)' }} /> blocked by intervention
        </span>
        <span>
          <i style={{ background: 'var(--amber)' }} /> boosted by intervention
        </span>
      </div>

      {active.length > 0 && (
        <div className="grid" style={{ gap: 8 }}>
          {active.map((a) => {
            const iv = def.interventions.find((i) => i.id === a)!
            return (
              <div key={a} className="card tight">
                <b>{iv.name}</b>
                <p className="small muted" style={{ margin: '4px 0 6px' }}>
                  {iv.note}
                </p>
                <RefList ids={iv.refs} title="" />
              </div>
            )
          })}
        </div>
      )}

      {(node || edge) && (
        <div className="card fade-in">
          {node && (
            <>
              <span className="mod-num">{node.kind}</span>
              <h4 style={{ margin: '2px 0 6px' }}>
                {node.label}
                {node.sub ? ` · ${node.sub}` : ''}
              </h4>
              <p className="small muted" style={{ margin: 0 }}>
                {node.about}
              </p>
            </>
          )}
          {edge && (
            <>
              <span className="mod-num">{edge.kind}</span>
              <h4 style={{ margin: '2px 0 6px' }}>
                {def.nodes.find((n) => n.id === edge.from)?.label} → {def.nodes.find((n) => n.id === edge.to)?.label}
              </h4>
              <p className="small muted" style={{ margin: 0 }}>
                {edge.about}
              </p>
            </>
          )}
        </div>
      )}

      <Callout tone="warn" title="How strong is the evidence for this pathway?">
        <p style={{ margin: 0 }}>{def.evidenceNote}</p>
      </Callout>

      <ModelCard
        variables={['Which pathway is displayed', 'How far through the guided walk you are', 'Which interventions are switched on']}
        assumptions={[
          'Each arrow stands for one or more biochemical steps, often several.',
          'Blocking or boosting an arrow is binary here; real interventions are partial and dose-dependent.',
          'Cell-type differences, compartmentalisation and transport across membranes are mostly omitted.',
        ]}
        modelled={['Which steps an intervention affects is drawn from reviews of that intervention, not computed.', 'No quantities are simulated in this view: it is a map, not a model.']}
        notInferable={['How much any step changes in a given person', 'Whether a change at any step causes depressive symptoms', 'Any dose, timing or treatment choice']}
        refs={def.refs}
      />

      <RefList ids={def.refs} />
    </LabFrame>
  )
}
