import { LESSONS, MODULES, MODULE_BY_ID, PATH, PHASES, lessonsOf } from '../data/curriculum'
import { LAB_BY_ID } from '../labs/registry'
import { bestScore, lessonMastery, useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { Bar, Panel } from '../ui/primitives'

export function CurriculumPage() {
  const p = useProgress()
  const done = PATH.filter((id) => p.done[id]).length

  return (
    <main className="page">
      <header className="page-head">
        <h1>Learning path</h1>
        <p className="lede">
          Fifteen modules in six phases. The order matters: the detection and treatment modules assume the mechanisms taught in the systems phase, and the final
          module asks you to put all of them together on a case.
        </p>
        <Bar percent={(done / PATH.length) * 100} />
        <p className="tiny muted">
          {done} of {PATH.length} lessons passed ({LESSONS.length} written; modules list their full scope, and lessons are being added to each).
        </p>
      </header>

      {PHASES.map((phase) => {
        const mods = MODULES.filter((m) => m.phase === phase)
        if (!mods.length) return null
        return (
          <section key={phase} className="phase">
            <h2 className="phase-title">{phase}</h2>
            <div className="grid-2">
              {mods.map((m) => {
                const ls = lessonsOf(m.n)
                const passed = ls.filter((l) => p.done[l.id]).length
                return (
                  <button key={m.id} className="module-card" onClick={() => navigate(`/module/${m.id}`)}>
                    <div className="module-top">
                      <span className="module-n">{m.n}</span>
                      <h3>{m.title}</h3>
                    </div>
                    <p className="small">{m.blurb}</p>
                    <div className="module-foot">
                      <span className="tiny muted">
                        {ls.length} lesson{ls.length === 1 ? '' : 's'} · {passed} passed
                      </span>
                      <span className="tiny muted">{m.labs.map((l) => LAB_BY_ID[l]?.title).filter(Boolean).join(' · ')}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
    </main>
  )
}

export function ModulePage({ id }: { id: string }) {
  const m = MODULE_BY_ID[id]
  const p = useProgress()
  if (!m) {
    return (
      <main className="page">
        <h1>Module not found</h1>
        <button className="link" onClick={() => navigate('/curriculum')}>
          Back to the curriculum
        </button>
      </main>
    )
  }
  const ls = lessonsOf(m.n)
  return (
    <main className="page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <button className="link" onClick={() => navigate('/curriculum')}>
          Curriculum
        </button>
        <span aria-hidden>›</span>
        <span className="muted">{m.phase}</span>
      </nav>
      <header className="page-head">
        <p className="kicker">Module {m.n} of 15</p>
        <h1>{m.title}</h1>
        <p className="lede">{m.blurb}</p>
      </header>

      <div className="grid-2">
        <Panel title={`Lessons (${ls.length})`}>
          <div className="stack">
            {ls.map((l) => {
              const score = bestScore(p, l.id)
              const mastery = lessonMastery(p, l.id, 9)
              return (
                <button key={l.id} className="lesson-row" onClick={() => navigate(`/lesson/${l.id}`)}>
                  <div>
                    <h4>{l.title}</h4>
                    <p className="small muted">{l.summary}</p>
                    <span className="tiny muted">
                      {l.minutes} min · difficulty {l.difficulty}/3 · {l.quiz.length} quiz questions
                      {l.experiment ? ` · lab: ${LAB_BY_ID[l.experiment.lab]?.title ?? l.experiment.lab}` : ''}
                    </span>
                  </div>
                  <div className="lesson-row-right">
                    {p.done[l.id] ? <span className="pill pill-ok">Passed</span> : score !== null ? <span className="pill pill-warn">{(score * 100).toFixed(0)}%</span> : null}
                    <span className="tiny muted">{mastery}%</span>
                  </div>
                </button>
              )
            })}
            {!ls.length && <p className="muted small">Lessons for this module are not written yet. Its scope is listed opposite.</p>}
          </div>
        </Panel>

        <div className="stack">
          <Panel title="Full module scope">
            <ul className="small">
              {m.scope.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Panel>
          {m.labs.length > 0 && (
            <Panel title="Labs used in this module">
              <div className="stack">
                {m.labs.map((lid) => {
                  const lab = LAB_BY_ID[lid]
                  if (!lab) return null
                  return (
                    <button key={lid} className="lab-row" onClick={() => navigate(`/labs/${lid}`)}>
                      <h4>{lab.title}</h4>
                      <p className="small muted">{lab.blurb}</p>
                      <span className="tiny muted">You manipulate: {lab.manipulate}</span>
                    </button>
                  )
                })}
              </div>
            </Panel>
          )}
        </div>
      </div>
    </main>
  )
}
