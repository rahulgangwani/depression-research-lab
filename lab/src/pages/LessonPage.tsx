import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lesson } from '../data/types'
import { LESSON_BY_ID, MODULE_BY_N, nextLesson, prevLesson } from '../data/curriculum'
import { LAB_BY_ID, Lab } from '../labs/registry'
import { bestScore, progress, useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { Blocks } from '../ui/blocks'
import { Checks, Quiz } from '../ui/Quiz'
import { Bar, Callout, Panel, RefList, SyntheticFlag } from '../ui/primitives'

const STEPS = [
  { key: 'intro', label: 'Introduction' },
  { key: 'lecture', label: 'Visual lecture' },
  { key: 'deep', label: 'Deep dive' },
  { key: 'experiment', label: 'Interactive experiment' },
  { key: 'checks', label: 'Knowledge check' },
  { key: 'practical', label: 'Practical exercise' },
  { key: 'summary', label: 'Lesson summary' },
  { key: 'research', label: 'Research connections' },
  { key: 'quiz', label: 'Final quiz' },
] as const

type StepKey = (typeof STEPS)[number]['key']

export function LessonPage({ id }: { id: string }) {
  const lesson = LESSON_BY_ID[id]
  const p = useProgress()
  const [step, setStep] = useState<StepKey>('intro')
  const topRef = useRef<HTMLDivElement>(null)

  const steps = useMemo(() => STEPS.filter((s) => (s.key === 'experiment' ? !!lesson?.experiment : s.key === 'practical' ? !!lesson?.practical : true)), [lesson])
  const index = steps.findIndex((s) => s.key === step)

  useEffect(() => {
    if (lesson) progress.reachStep(lesson.id, index + 1)
  }, [lesson, index])

  if (!lesson) {
    return (
      <main className="page">
        <h1>Lesson not found</h1>
        <p className="muted">
          <button className="link" onClick={() => navigate('/curriculum')}>
            Back to the curriculum
          </button>
        </p>
      </main>
    )
  }

  const mod = MODULE_BY_N[lesson.module]
  const next = nextLesson(lesson.id)
  const prev = prevLesson(lesson.id)
  const score = bestScore(p, lesson.id)
  const go = (k: StepKey) => {
    setStep(k)
    topRef.current?.scrollIntoView({ block: 'start', behavior: p.settings.reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <main className="page lesson">
      <div ref={topRef} />
      <nav className="crumbs" aria-label="Breadcrumb">
        <button className="link" onClick={() => navigate('/curriculum')}>
          Curriculum
        </button>
        <span aria-hidden>›</span>
        <button className="link" onClick={() => navigate(`/module/${mod.id}`)}>
          {mod.n}. {mod.short}
        </button>
      </nav>

      <header className="lesson-head">
        <h1>{lesson.title}</h1>
        <p className="lede">{lesson.summary}</p>
        <div className="lesson-meta">
          <span>{lesson.minutes} min</span>
          <span>Difficulty {lesson.difficulty}/3</span>
          <span>Research reviewed {lesson.reviewed}</span>
          {score !== null && <span className="pill pill-ok">Best quiz score {(score * 100).toFixed(0)}%</span>}
          <button className={'pill' + (p.bookmarks.includes(lesson.id) ? ' pill-ok' : '')} onClick={() => progress.toggleBookmark(lesson.id)}>
            {p.bookmarks.includes(lesson.id) ? '★ Bookmarked' : '☆ Bookmark'}
          </button>
        </div>
      </header>

      <Bar percent={((index + 1) / steps.length) * 100} />
      <nav className="step-nav" aria-label="Lesson steps">
        {steps.map((s, i) => (
          <button key={s.key} className={'step' + (s.key === step ? ' on' : '') + (i < index ? ' seen' : '')} onClick={() => go(s.key)} aria-current={s.key === step ? 'step' : undefined}>
            <span className="step-n">{i + 1}</span>
            <span className="step-label">{s.label}</span>
          </button>
        ))}
      </nav>

      <section className="lesson-body">
        {step === 'intro' && <Intro lesson={lesson} />}
        {step === 'lecture' && <Blocks blocks={lesson.lecture} />}
        {step === 'deep' && <Blocks blocks={lesson.deepDive} />}
        {step === 'experiment' && lesson.experiment && <Experiment lesson={lesson} />}
        {step === 'checks' && (
          <>
            <h2>Knowledge check</h2>
            <p className="muted">
              Answer, then read the explanation — including on the options you did not pick. Nothing here is scored; the final quiz is.
            </p>
            <Checks ids={lesson.checks} />
          </>
        )}
        {step === 'practical' && lesson.practical && <PracticalView lesson={lesson} />}
        {step === 'summary' && <Summary lesson={lesson} />}
        {step === 'research' && (
          <>
            <h2>Research connections</h2>
            <p className="muted">
              Every source behind this lesson. Each opens with the study's question, design, findings, limitations and where it sits in the wider picture.
            </p>
            <RefList ids={lesson.refs} title={`${lesson.refs.length} sources`} />
          </>
        )}
        {step === 'quiz' && (
          <>
            <h2>Final quiz</h2>
            <p className="muted">
              Mixed formats and difficulty. Your best attempt counts, and retaking is encouraged — the explanations are the lesson.
            </p>
            <Quiz quizId={lesson.id} ids={lesson.quiz} title={lesson.title} />
          </>
        )}
      </section>

      <nav className="lesson-foot">
        <div>
          {index > 0 && (
            <button className="btn ghost" onClick={() => go(steps[index - 1].key)}>
              ← {steps[index - 1].label}
            </button>
          )}
        </div>
        <div className="row">
          {index < steps.length - 1 ? (
            <button className="btn" onClick={() => go(steps[index + 1].key)}>
              {steps[index + 1].label} →
            </button>
          ) : prev || next ? (
            <>
              {prev && (
                <button className="btn ghost" onClick={() => navigate(`/lesson/${prev.id}`)}>
                  ← {prev.title}
                </button>
              )}
              {next && (
                <button className="btn" onClick={() => navigate(`/lesson/${next.id}`)}>
                  Next lesson: {next.title} →
                </button>
              )}
            </>
          ) : null}
        </div>
      </nav>
    </main>
  )
}

function Intro({ lesson }: { lesson: Lesson }) {
  const mod = MODULE_BY_N[lesson.module]
  return (
    <>
      <h2>What this lesson does</h2>
      <p className="prose">{lesson.summary}</p>
      <Panel title="By the end you should be able to">
        <ul className="objectives">
          {lesson.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </Panel>
      <div className="grid-2">
        <Panel title="Where this sits">
          <p className="small muted">
            Module {mod.n} of 15 — {mod.title}
          </p>
          <p className="small">{mod.blurb}</p>
        </Panel>
        <Panel title="Concepts introduced">
          <div className="chip-row">
            {lesson.concepts.map((c) => (
              <span className="chip static" key={c}>
                {c.replace(/-/g, ' ')}
              </span>
            ))}
          </div>
        </Panel>
      </div>
    </>
  )
}

function Experiment({ lesson }: { lesson: Lesson }) {
  const e = lesson.experiment!
  const def = LAB_BY_ID[e.lab]
  return (
    <>
      <h2>Interactive experiment</h2>
      <p className="prose">{e.intro}</p>
      {def ? (
        <>
          <Lab id={e.lab} preset={e.preset} tasks={e.tasks} />
          <p className="tiny muted" style={{ marginTop: 10 }}>
            This is the {def.title}, also reachable from{' '}
            <button className="link" onClick={() => navigate(`/labs/${def.id}`)}>
              Interactive Labs
            </button>
            , where it opens with the full set of controls.
          </p>
        </>
      ) : (
        <Callout tone="warn" title="Lab unavailable">
          This lesson references a lab that is not in the registry.
        </Callout>
      )}
    </>
  )
}

function PracticalView({ lesson }: { lesson: Lesson }) {
  const pr = lesson.practical!
  return (
    <>
      <h2>Practical exercise</h2>
      <SyntheticFlag what="Simulated case — written for this course, not a real patient" />
      <div className="scenario prose" dangerouslySetInnerHTML={{ __html: pr.scenario }} />
      <Checks ids={pr.questions} />
    </>
  )
}

function Summary({ lesson }: { lesson: Lesson }) {
  return (
    <>
      <h2>Lesson summary</h2>
      <ol className="key-points">
        {lesson.keyPoints.map((k) => (
          <li key={k} dangerouslySetInnerHTML={{ __html: k }} />
        ))}
      </ol>
      <p className="tiny muted">Research for this lesson was last reviewed on {lesson.reviewed}.</p>
    </>
  )
}
