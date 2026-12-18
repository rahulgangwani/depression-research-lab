import { useEffect, useState } from 'react'
import { navigate } from '../app/router'
import { useProgress } from '../app/progress'
import { Evidence, Panel, Ring } from '../ui/primitives'
import { EVIDENCE_META } from '../ui/primitives'
import type { EvidenceLevel } from '../data/types'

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
        <BrainPreviewCard />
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

/** Regions marked on the homepage preview. Positions are schematic, not atlas coordinates. */
const PREVIEW_REGIONS = [
  { id: 'dlPFC', x: 96, y: 92, color: 'var(--s1)', dx: -8, anchor: 'end' },
  { id: 'sgACC', x: 128, y: 150, color: 'var(--s5)', dx: -8, anchor: 'end' },
  { id: 'NAcc', x: 150, y: 172, color: 'var(--s3)', dx: -8, anchor: 'end' },
  { id: 'Amygdala', x: 178, y: 196, color: 'var(--s6)', dx: -8, anchor: 'end' },
  { id: 'Hippocampus', x: 222, y: 188, color: 'var(--s2)', dx: 10, anchor: 'start' },
  { id: 'Raphe', x: 262, y: 214, color: 'var(--violet)', dx: 10, anchor: 'start' },
] as const

/**
 * The full explorer needs more room than half the hero can give it, so the
 * homepage shows a lightweight schematic that opens the explorer on its own page.
 */
function BrainPreviewCard() {
  return (
    <button className="brain-preview" onClick={() => navigate('/brain')} aria-label="Open the interactive 3D brain explorer">
      <span className="brain-preview-head">
        <span className="kicker">Interactive 3D brain explorer</span>
        <span className="brain-preview-title">Rotate the brain, isolate structures and trace the circuits implicated in depression</span>
      </span>
      <svg viewBox="0 0 400 270" className="brain-preview-svg" aria-hidden="true">
        <defs>
          <radialGradient id="bp-glow" cx="45%" cy="45%" r="60%">
            <stop offset="0%" stopColor="rgba(95,212,200,0.16)" />
            <stop offset="100%" stopColor="rgba(95,212,200,0.02)" />
          </radialGradient>
        </defs>
        <path
          d="M70 150 C52 108 72 58 122 40 C168 22 226 24 270 42 C318 62 348 100 344 146 C341 176 322 194 296 200 C288 214 272 222 254 220 L262 252 L244 254 L236 222 C214 226 196 222 182 214 C158 212 132 206 112 196 C90 186 76 170 70 150 Z"
          fill="url(#bp-glow)"
          stroke="var(--line-2)"
          strokeWidth="1.5"
        />
        <path d="M300 200 C318 206 334 200 340 186" fill="none" stroke="var(--line-2)" strokeWidth="1.2" />
        {[
          'M110 70 C130 84 128 104 112 118',
          'M160 44 C170 70 160 92 168 112',
          'M214 38 C206 62 222 82 212 104',
          'M262 50 C252 74 270 92 262 116',
          'M308 80 C292 98 310 118 300 138',
          'M118 130 C150 120 200 118 250 130',
        ].map((d) => (
          <path key={d} d={d} fill="none" stroke="var(--line)" strokeWidth="1" />
        ))}
        <path d="M128 150 C150 150 172 172 178 196 M150 172 C190 150 232 168 222 188 M222 188 C240 200 254 208 262 214" fill="none" stroke="var(--accent)" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="4 4" />
        {PREVIEW_REGIONS.map((r) => (
          <g key={r.id}>
            <circle cx={r.x} cy={r.y} r="11" fill={r.color} opacity="0.18" />
            <circle cx={r.x} cy={r.y} r="5" fill={r.color} />
            <text x={r.x + r.dx} y={r.y + 4} textAnchor={r.anchor} className="brain-preview-label">
              {r.id}
            </text>
          </g>
        ))}
      </svg>
      <span className="brain-preview-foot">
        <span className="tiny muted">Schematic preview — positions approximate. 18 structures, 8 circuits, evidence overlays.</span>
        <span className="btn primary small">Open the explorer →</span>
      </span>
    </button>
  )
}
