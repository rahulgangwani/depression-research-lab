import { useState } from 'react'
import { LABS, LAB_BY_ID, LAB_KIND_LABEL, Lab } from '../labs/registry'
import { MODULE_BY_ID } from '../data/curriculum'
import { LESSONS } from '../data/curriculum'
import { navigate } from '../app/router'
import { useProgress } from '../app/progress'
import { BrainExplorerLazy } from '../labs/BrainExplorerLazy'
import { Callout, Panel, Segmented } from '../ui/primitives'

type Kind = 'all' | (typeof LABS)[number]['kind']

export function LabsIndex() {
  const [kind, setKind] = useState<Kind>('all')
  const p = useProgress()
  const kinds: { value: Kind; label: string }[] = [
    { value: 'all', label: 'All' },
    ...Array.from(new Set(LABS.map((l) => l.kind))).map((k) => ({ value: k as Kind, label: LAB_KIND_LABEL[k] })),
  ]
  const shown = LABS.filter((l) => kind === 'all' || l.kind === kind)

  return (
    <main className="page">
      <header className="page-head">
        <h1>Interactive labs</h1>
        <p className="lede">
          Thirteen working simulations. Each states what it manipulates, what it assumes, which relationships are modelled rather than measured, and what
          cannot be inferred from it — on a model card you can open inside the lab. None of them predicts anything about a real person.
        </p>
        <Segmented value={kind} options={kinds} onChange={setKind} label="Filter by kind" />
      </header>

      <div className="grid-3">
        {shown.map((l) => {
          const tasks = p.labTasks[l.id]?.length ?? 0
          const lessons = LESSONS.filter((ls) => ls.experiment?.lab === l.id)
          return (
            <button key={l.id} className="lab-card" onClick={() => navigate(`/labs/${l.id}`)}>
              <span className="chip tiny static">{LAB_KIND_LABEL[l.kind]}</span>
              <h3>{l.title}</h3>
              <p className="small">{l.blurb}</p>
              <div className="lab-card-foot">
                <span className="tiny muted">Manipulate: {l.manipulate}</span>
                <span className="tiny muted">
                  {l.modules.map((m) => MODULE_BY_ID[m]?.short).filter(Boolean).join(' · ')}
                  {lessons.length ? ` · used in ${lessons.length} lesson${lessons.length === 1 ? '' : 's'}` : ''}
                  {tasks ? ` · ${tasks} task${tasks === 1 ? '' : 's'} done` : ''}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </main>
  )
}

export function LabPage({ id }: { id: string }) {
  const def = LAB_BY_ID[id]
  if (!def) {
    return (
      <main className="page">
        <h1>Lab not found</h1>
        <button className="link" onClick={() => navigate('/labs')}>
          All labs
        </button>
      </main>
    )
  }
  const lessons = LESSONS.filter((l) => l.experiment?.lab === id)
  return (
    <main className="page wide">
      <nav className="crumbs" aria-label="Breadcrumb">
        <button className="link" onClick={() => navigate('/labs')}>
          Interactive labs
        </button>
        <span aria-hidden>›</span>
        <span className="muted">{LAB_KIND_LABEL[def.kind]}</span>
      </nav>
      <Lab id={id} />
      {lessons.length > 0 && (
        <Panel title="Lessons that use this lab">
          <div className="stack">
            {lessons.map((l) => (
              <button key={l.id} className="lesson-row" onClick={() => navigate(`/lesson/${l.id}`)}>
                <div>
                  <h4>{l.title}</h4>
                  <p className="small muted">{l.experiment?.intro}</p>
                </div>
              </button>
            ))}
          </div>
        </Panel>
      )}
    </main>
  )
}

export function BrainPage() {
  return (
    <main className="page wide">
      <header className="page-head">
        <h1>Brain explorer</h1>
        <p className="lede">
          Eighteen regions and eight pathways on a real cortical surface. Pick a region for what it normally does, how it connects, what is reported in
          depression, whether that evidence is correlational or causal, and how treatments are thought to reach it.
        </p>
        <Callout tone="warn" title="What this anatomy is and is not">
          The cortical surface is a real reconstructed mesh. The deep structures are schematic ellipsoids placed at approximate coordinates, not segmented
          anatomy, and the pathways are drawn as idealised curves rather than tractography. Use it to learn what connects to what, not to measure anything.
        </Callout>
      </header>
      <BrainExplorerLazy />
    </main>
  )
}
