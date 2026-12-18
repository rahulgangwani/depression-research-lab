import { QUESTIONS } from '../data/questions'
import { LESSON_BY_ID } from '../data/curriculum'
import { bestScore, useProgress } from '../app/progress'
import { navigate, useRoute } from '../app/router'
import { Quiz } from '../ui/Quiz'
import { Callout, Panel } from '../ui/primitives'

export interface Assessment {
  id: string
  title: string
  blurb: string
  modules: number[]
  /** Only questions whose lesson is in these modules and which test these skills. */
  skills?: string[]
  size: number
}

export const ASSESSMENTS: Assessment[] = [
  {
    id: 'exam-foundations',
    title: 'Cumulative assessment 1 — Foundations',
    blurb:
      'Modules 1–3: what the diagnosis is, what the regions and networks do, and what the monoamine and glutamate accounts can and cannot explain. Mostly mechanism and interpretation rather than recall.',
    modules: [1, 2, 3],
    size: 12,
  },
  {
    id: 'exam-systems',
    title: 'Cumulative assessment 2 — Systems biology',
    blurb:
      'Modules 4–8: plasticity, the stress axis, inflammation, genetics, sleep and metabolism. Heavy on distinguishing causes from consequences and on reading effect sizes.',
    modules: [4, 5, 6, 7, 8],
    size: 14,
  },
  {
    id: 'exam-detection',
    title: 'Cumulative assessment 3 — Mind, detection and prevention',
    blurb:
      'Modules 9–11: cognitive and behavioural mechanisms, biomarker logic, prediction models and prevention. The arithmetic questions matter most here.',
    modules: [9, 10, 11],
    size: 14,
  },
  {
    id: 'exam-treatment',
    title: 'Cumulative assessment 4 — Treatment and the frontier',
    blurb: 'Modules 12–15: pharmacology, stimulation, psychotherapy, emerging treatments, and integrating all of it on a case.',
    modules: [12, 13, 14, 15],
    size: 14,
  },
  {
    id: 'exam-final',
    title: 'Final assessment — critical appraisal across the whole course',
    blurb:
      'Drawn from every module, restricted to the questions that ask you to evaluate evidence, interpret data, integrate mechanisms or reason about a case. No question here can be answered by recall alone.',
    modules: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    skills: ['evaluate-evidence', 'interpret-data', 'integrate', 'scenario', 'predict'],
    size: 20,
  },
]

/** Deterministic, evenly spread selection so an assessment is the same each visit. */
function pick(a: Assessment): string[] {
  const pool = QUESTIONS.filter((q) => {
    const lesson = LESSON_BY_ID[q.lesson]
    if (!lesson || !a.modules.includes(lesson.module)) return false
    if (a.skills && !(q.skill && a.skills.includes(q.skill))) return false
    return true
  })
  if (pool.length <= a.size) return pool.map((q) => q.id)
  const step = pool.length / a.size
  const out: string[] = []
  for (let i = 0; i < a.size; i++) out.push(pool[Math.floor(i * step)].id)
  return out
}

export function AssessmentsPage() {
  const { segments } = useRoute()
  const current = segments[1]
  const p = useProgress()

  if (current) {
    const a = ASSESSMENTS.find((x) => x.id === current)
    if (!a) {
      return (
        <main className="page">
          <h1>Assessment not found</h1>
          <button className="link" onClick={() => navigate('/assessments')}>
            All assessments
          </button>
        </main>
      )
    }
    const ids = pick(a)
    return (
      <main className="page">
        <nav className="crumbs" aria-label="Breadcrumb">
          <button className="link" onClick={() => navigate('/assessments')}>
            Assessments
          </button>
        </nav>
        <header className="page-head">
          <h1>{a.title}</h1>
          <p className="lede">{a.blurb}</p>
          <p className="tiny muted">
            {ids.length} questions · pass mark 70% · your best attempt counts · every question links back to the lesson and the research it came from
          </p>
        </header>
        <Quiz quizId={a.id} ids={ids} title={a.title} passMark={0.7} />
      </main>
    )
  }

  return (
    <main className="page">
      <header className="page-head">
        <h1>Knowledge assessments</h1>
        <p className="lede">
          Five cumulative assessments that cross module boundaries. They are deliberately harder than the per-lesson quizzes: most questions ask you to
          interpret a number, weigh conflicting evidence, or reason about a simulated case rather than recall a fact.
        </p>
      </header>
      <Callout tone="info" title="What a score here means">
        It means you can apply the reasoning the course teaches to questions written for this course. It is not a qualification, and it says nothing about
        anybody's clinical competence.
      </Callout>
      <div className="grid-2">
        {ASSESSMENTS.map((a) => {
          const ids = pick(a)
          const score = bestScore(p, a.id)
          const attempts = p.quizzes[a.id]?.length ?? 0
          return (
            <Panel
              key={a.id}
              title={a.title}
              right={score !== null ? <span className={'pill ' + (score >= 0.7 ? 'pill-ok' : 'pill-warn')}>{(score * 100).toFixed(0)}%</span> : undefined}
            >
              <p className="small">{a.blurb}</p>
              <p className="tiny muted">
                {ids.length} questions · modules {a.modules[0]}–{a.modules[a.modules.length - 1]}
                {attempts ? ` · ${attempts} attempt${attempts === 1 ? '' : 's'}` : ''}
              </p>
              <button className="btn small" onClick={() => navigate(`/assessments/${a.id}`)}>
                {attempts ? 'Retake' : 'Start'}
              </button>
            </Panel>
          )
        })}
      </div>
    </main>
  )
}
