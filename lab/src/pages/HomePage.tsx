import { useEffect, useState } from 'react'
import { navigate } from '../app/router'
import { useProgress } from '../app/progress'
import { Evidence, Panel, Ring } from '../ui/primitives'
import { EVIDENCE_META } from '../ui/primitives'
import type { EvidenceLevel } from '../data/types'
import { BrainExplorerLazy } from '../labs/BrainExplorerLazy'

interface Counts {
  modules: number
  lessons: number
  labs: number
  questions: number
  papers: number
  hours: number
  path: string[]
  titleOf: Record<string, string>
  reviewed: string
}

/**
 * The curriculum, research library and lab registry are the bulk of the
 * application's weight, and the homepage needs only counts from them. Loading
 * them after first paint keeps the landing page quick on a slow connection.
 */
function useCounts(): Counts | null {
  const [counts, setCounts] = useState<Counts | null>(null)
  useEffect(() => {
    let live = true
    Promise.all([import('../data/curriculum'), import('../data/papers'), import('../data/questions'), import('../labs/registry')]).then(([c, p, q, r]) => {
      if (!live) return
      setCounts({
        modules: c.MODULES.length,
        lessons: c.LESSONS.length,
        labs: r.LABS.length,
        questions: q.QUESTIONS.length,
        papers: p.PAPERS.length,
        hours: Math.round(c.TOTAL_MINUTES / 60),
        path: c.PATH,
        titleOf: Object.fromEntries(c.LESSONS.map((l) => [l.id, l.title])),
        reviewed: c.CURRICULUM_REVIEWED,
      })
    })
    return () => {
      live = false
    }
  }, [])
  return counts
}

export function HomePage() {
  const p = useProgress()
  const counts = useCounts()
  const path = counts?.path ?? []
  const doneCount = path.filter((id) => p.done[id]).length
  const resume = p.lastLesson && counts?.titleOf[p.lastLesson] ? p.lastLesson : path[0]
  const resumeTitle = resume ? counts?.titleOf[resume] : undefined
  const levels: EvidenceLevel[] = ['established', 'strong', 'emerging', 'preliminary', 'controversial', 'hypothesis']

  return (
    <main className="page home">
      <section className="hero">
        <div className="hero-copy">
          <p className="kicker">An interactive research laboratory</p>
          <h1>
            The science of depression,
            <br />
            taken apart and rebuilt
          </h1>
          <p className="lede">
            Fifteen modules on what is actually known about depression — mechanisms, detection, prevention and treatment — built around simulations you
            manipulate rather than figures you look at. Every claim carries an evidence grade. Every source is a real, verified publication. Where the field
            disagrees, you get both sides and the reason the question is still open.
          </p>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => navigate(resume ? `/lesson/${resume}` : '/curriculum')}>
              {resumeTitle ? `${p.steps[resume] ? 'Resume' : 'Start'}: ${resumeTitle}` : 'Start the course'}
            </button>
            <button className="btn ghost" onClick={() => navigate('/curriculum')}>
              See the curriculum
            </button>
            <button className="btn ghost" onClick={() => navigate('/labs')}>
              Open the labs
            </button>
          </div>
          <p className="tiny muted">
            Educational only. This site does not diagnose depression and is not a substitute for professional care.{' '}
            <button className="link" onClick={() => navigate('/safety')}>
              Read the full disclaimer and crisis resources
            </button>
            .
          </p>
        </div>
        <div className="hero-visual">
          <BrainExplorerLazy focus={['sgacc', 'amygdala', 'hippocampus', 'dlpfc']} compact />
          <button className="btn small ghost" onClick={() => navigate('/brain')}>
            Open the 3D brain explorer →
          </button>
        </div>
      </section>

      <section className="stats">
        {[
          { n: counts?.modules, label: 'modules' },
          { n: counts?.lessons, label: 'lessons' },
          { n: counts?.labs, label: 'interactive labs' },
          { n: counts?.questions, label: 'quiz questions' },
          { n: counts?.papers, label: 'verified publications' },
          { n: counts?.hours, label: 'hours of material' },
        ].map((s) => (
          <div className="stat" key={s.label}>
            <span className="stat-n">{s.n ?? '—'}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </section>

      <section className="grid-3">
        <Panel title="Learn by manipulating, not reading">
          <p className="small">
            Thirteen labs let you drive the systems directly: block reuptake and watch cleft serotonin rise within seconds while nothing clinical happens for
            weeks; push a cohort's effect size up and watch the maximum achievable accuracy stay useless; taper a drug linearly and see where the receptor
            occupancy actually falls away.
          </p>
          <button className="link" onClick={() => navigate('/labs')}>
            All labs →
          </button>
        </Panel>
        <Panel title="Every claim graded">
          <div className="ev-key">
            {levels.map((l) => (
              <div key={l} className="ev-key-row">
                <Evidence level={l} />
                <span className="tiny muted">{EVIDENCE_META[l].blurb}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Where the field disagrees">
          <p className="small">
            Competing accounts are taught side by side, not resolved for you: adult hippocampal neurogenesis, the serotonin umbrella review and its rebuttal,
            the biotypes paper and its reanalysis, DBS open-label results against the randomised trial, STAR*D as published and as reanalysed.
          </p>
          <button className="link" onClick={() => navigate('/research?view=debates')}>
            See the open questions →
          </button>
        </Panel>
      </section>

      <section className="grid-2">
        <Panel
          title="Your progress"
          right={
            <button className="btn small ghost" onClick={() => navigate('/dashboard')}>
              Dashboard
            </button>
          }
        >
          <div className="row" style={{ gap: 20, alignItems: 'center' }}>
            <Ring percent={path.length ? (doneCount / path.length) * 100 : 0} label={path.length ? `${doneCount}/${path.length}` : '—'} />
            <div>
              <p className="small" style={{ margin: 0 }}>
                {doneCount === 0
                  ? 'Nothing completed yet. Progress is stored in this browser only — nothing is sent anywhere, and you can export it from the dashboard.'
                  : `${doneCount} of ${path.length} lessons passed. Mastery, weak concepts and recommended next steps are on the dashboard.`}
              </p>
            </div>
          </div>
        </Panel>
        <Panel title="How to read this site">
          <ol className="small numbered">
            <li>Work the learning path in order — later modules assume the earlier mechanisms.</li>
            <li>In each lesson, do the experiment before the quiz. The questions assume you ran it.</li>
            <li>Check the evidence badge before believing a sentence, including the ones here.</li>
            <li>When a simulation surprises you, open its model card and find out what it assumes.</li>
          </ol>
          <p className="tiny muted">Curriculum research last reviewed {counts?.reviewed ?? '…'}.</p>
        </Panel>
      </section>
    </main>
  )
}
