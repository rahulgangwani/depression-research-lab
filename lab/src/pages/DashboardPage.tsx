import { useRef, useState } from 'react'
import { CONCEPTS, LESSONS, LESSON_BY_ID, MODULES, MODULE_BY_N, PATH, lessonsOf } from '../data/curriculum'
import { PAPER_BY_ID } from '../data/papers'
import { QUESTIONS, QUESTION_BY_ID } from '../data/questions'
import { LAB_BY_ID, LABS } from '../labs/registry'
import { ASSESSMENTS } from './AssessmentsPage'
import { bestScore, lessonMastery, progress, useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { Bar, Panel, Ring, Toggle, Segmented } from '../ui/primitives'

export function DashboardPage() {
  const p = useProgress()
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')

  const passed = PATH.filter((id) => p.done[id])
  const nextId = PATH.find((id) => !p.done[id]) ?? PATH[PATH.length - 1]
  const nextLessonObj = LESSON_BY_ID[nextId]

  const answered = Object.entries(p.questions)
  const totalAnswers = answered.reduce((a, [, v]) => a + v.total, 0)
  const totalRight = answered.reduce((a, [, v]) => a + v.right, 0)

  /* Weak concepts: where the learner has answered at least twice and is below 60% right. */
  const conceptStats = CONCEPTS.map((c) => {
    const qs = QUESTIONS.filter((q) => q.concepts.includes(c))
    let right = 0
    let total = 0
    for (const q of qs) {
      const r = p.questions[q.id]
      if (r) {
        right += r.right
        total += r.total
      }
    }
    return { concept: c, right, total, pct: total ? right / total : null }
  })
  const weak = conceptStats.filter((c) => c.total >= 2 && (c.pct ?? 1) < 0.6).sort((a, b) => (a.pct ?? 1) - (b.pct ?? 1))
  const strong = conceptStats.filter((c) => c.total >= 2 && (c.pct ?? 0) >= 0.8).length

  const labTaskCount = Object.values(p.labTasks).reduce((a, v) => a + v.length, 0)

  return (
    <main className="page">
      <header className="page-head">
        <h1>Your dashboard</h1>
        <p className="lede">
          Everything here is stored in this browser only. Nothing is uploaded, and no account exists. Clearing site data or using another browser starts you
          from zero — export the file below if you want to keep it.
        </p>
      </header>

      <section className="grid-3">
        <Panel title="Course progress">
          <div className="row" style={{ gap: 18, alignItems: 'center' }}>
            <Ring percent={(passed.length / PATH.length) * 100} label={`${passed.length}/${PATH.length}`} />
            <div className="small">
              <p style={{ margin: 0 }}>lessons passed</p>
              <p className="tiny muted" style={{ margin: 0 }}>
                A lesson counts as passed at 70% on its final quiz.
              </p>
            </div>
          </div>
        </Panel>
        <Panel title="Questions answered">
          <p className="big-n">{totalAnswers}</p>
          <p className="small muted">
            {totalAnswers ? `${((totalRight / totalAnswers) * 100).toFixed(0)}% correct across every attempt, retakes included.` : 'No questions answered yet.'}
          </p>
        </Panel>
        <Panel title="Lab tasks completed">
          <p className="big-n">{labTaskCount}</p>
          <p className="small muted">
            Across {Object.keys(p.labTasks).length} of {LABS.length} labs.
          </p>
        </Panel>
      </section>

      <section className="grid-2">
        <Panel title="Recommended next">
          <h4 style={{ marginTop: 0 }}>{nextLessonObj.title}</h4>
          <p className="small muted">{nextLessonObj.summary}</p>
          <p className="tiny muted">
            Module {nextLessonObj.module} — {MODULE_BY_N[nextLessonObj.module].short} · {nextLessonObj.minutes} min
          </p>
          <button className="btn small" onClick={() => navigate(`/lesson/${nextLessonObj.id}`)}>
            {p.steps[nextLessonObj.id] ? 'Continue' : 'Start'} this lesson
          </button>
        </Panel>

        <Panel title="Knowledge gaps">
          {weak.length ? (
            <>
              <p className="small muted">Concepts you have missed more often than not. Each links to the lesson that teaches it.</p>
              <div className="stack">
                {weak.slice(0, 8).map((w) => {
                  const q = QUESTIONS.find((x) => x.concepts.includes(w.concept))
                  const lesson = q ? LESSON_BY_ID[q.lesson] : undefined
                  return (
                    <div className="gap-row" key={w.concept}>
                      <div>
                        <strong>{w.concept.replace(/-/g, ' ')}</strong>
                        <span className="tiny muted">
                          {' '}
                          — {w.right}/{w.total} correct
                        </span>
                      </div>
                      {lesson && (
                        <button className="link" onClick={() => navigate(`/lesson/${lesson.id}`)}>
                          {lesson.title}
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          ) : (
            <p className="small muted">
              {totalAnswers ? `No weak concepts yet — ${strong} concept${strong === 1 ? '' : 's'} at 80% or better.` : 'Answer some questions and the concepts you are missing will be listed here.'}
            </p>
          )}
        </Panel>
      </section>

      <section>
        <h2>Module mastery</h2>
        <div className="mastery-grid">
          {MODULES.map((m) => {
            const ls = lessonsOf(m.n)
            const pct = ls.length ? Math.round(ls.reduce((a, l) => a + lessonMastery(p, l.id, 9), 0) / ls.length) : 0
            return (
              <button key={m.id} className="mastery-row" onClick={() => navigate(`/module/${m.id}`)}>
                <span className="mastery-n">{m.n}</span>
                <span className="mastery-title">{m.short}</span>
                <span className="mastery-bar">
                  <Bar percent={pct} />
                </span>
                <span className="mastery-pct tiny muted">{pct}%</span>
              </button>
            )
          })}
        </div>
        <p className="tiny muted">Mastery combines how far you worked through each lesson (45%) with your best quiz score (55%).</p>
      </section>

      <section className="grid-2">
        <Panel title="Assessment scores">
          <div className="stack">
            {ASSESSMENTS.map((a) => {
              const s = bestScore(p, a.id)
              return (
                <div className="gap-row" key={a.id}>
                  <button className="link" onClick={() => navigate(`/assessments/${a.id}`)}>
                    {a.title}
                  </button>
                  <span className={'pill ' + (s === null ? '' : s >= 0.7 ? 'pill-ok' : 'pill-warn')}>{s === null ? 'Not attempted' : `${(s * 100).toFixed(0)}%`}</span>
                </div>
              )
            })}
          </div>
        </Panel>

        <Panel title="Bookmarks">
          {p.bookmarks.length ? (
            <div className="stack">
              {p.bookmarks.map((b) => {
                const lesson = LESSON_BY_ID[b]
                const paper = PAPER_BY_ID[b]
                if (lesson)
                  return (
                    <button key={b} className="link" onClick={() => navigate(`/lesson/${b}`)}>
                      Lesson: {lesson.title}
                    </button>
                  )
                if (paper)
                  return (
                    <button key={b} className="link" onClick={() => navigate(`/research/${b}`)}>
                      Paper: {paper.title}
                    </button>
                  )
                return null
              })}
            </div>
          ) : (
            <p className="small muted">Nothing bookmarked. The star on any lesson or publication adds it here.</p>
          )}
        </Panel>
      </section>

      <section className="grid-2">
        <Panel title="Recently explored research">
          {p.recentPapers.length ? (
            <div className="stack">
              {p.recentPapers.slice(0, 10).map((id) => {
                const paper = PAPER_BY_ID[id]
                if (!paper) return null
                return (
                  <button key={id} className="link" onClick={() => navigate(`/research/${id}`)}>
                    {paper.authors.split(',')[0]} {paper.year} — {paper.title}
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="small muted">Publications you open will be listed here.</p>
          )}
        </Panel>

        <Panel title="Reading and accessibility settings">
          <Segmented
            label="Explanation level"
            value={p.settings.level}
            options={[
              { value: 'intuitive', label: 'Plain', title: 'Everyday language, no jargon' },
              { value: 'scientific', label: 'Scientific', title: 'The standard level: correct terminology, explained' },
              { value: 'advanced', label: 'Advanced', title: 'Assumes neuroscience and statistics background' },
            ]}
            onChange={(v) => progress.setSetting('level', v)}
          />
          <Toggle
            label="Reduce motion"
            checked={p.settings.reduceMotion}
            onChange={(v) => progress.setSetting('reduceMotion', v)}
            hint="Stops animated transitions and slows continuous simulations to stepwise updates."
          />
          <Toggle label="Larger text" checked={p.settings.largeText} onChange={(v) => progress.setSetting('largeText', v)} hint="Increases the base font size across the site." />
        </Panel>
      </section>

      <section>
        <Panel title="Your data">
          <p className="small">
            Progress lives in this browser's local storage under one key. Export writes a JSON file you can keep or move to another browser; import replaces
            what is here.
          </p>
          <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
            <button
              className="btn small"
              onClick={() => {
                const blob = new Blob([progress.export()], { type: 'application/json' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `depression-lab-progress-${new Date().toISOString().slice(0, 10)}.json`
                a.click()
                URL.revokeObjectURL(url)
              }}
            >
              Export progress
            </button>
            <button className="btn small ghost" onClick={() => fileRef.current?.click()}>
              Import progress
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={async (e) => {
                const f = e.currentTarget.files?.[0]
                if (!f) return
                const res = progress.import(await f.text())
                setMessage(res.message)
                e.currentTarget.value = ''
              }}
            />
            <button
              className="btn small ghost danger"
              onClick={() => {
                if (confirm('Erase all progress stored in this browser? This cannot be undone.')) {
                  progress.reset()
                  setMessage('Progress erased.')
                }
              }}
            >
              Erase everything
            </button>
          </div>
          {message && <p className="small">{message}</p>}
        </Panel>
      </section>

      <p className="tiny muted">
        {LESSONS.length} lessons · {QUESTIONS.length} questions ({Object.keys(QUESTION_BY_ID).length} unique ids) · {LABS.length} labs ·{' '}
        {Object.keys(LAB_BY_ID).length} registered.
      </p>
    </main>
  )
}
