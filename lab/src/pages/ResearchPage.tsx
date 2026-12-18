import { useMemo, useState } from 'react'
import type { EvidenceLevel, Paper, StudyDesign } from '../data/types'
import { DESIGN_LABEL, PAPERS, PAPER_BY_ID, TOPIC_LABEL } from '../data/papers'
import { LESSONS } from '../data/curriculum'
import { REGION_BY_ID } from '../data/regions'
import { progress, useProgress } from '../app/progress'
import { navigate, useRoute } from '../app/router'
import { Callout, Evidence, EVIDENCE_META, Panel, SourceTag } from '../ui/primitives'

/** Pairs of papers that disagree, taught side by side. */
const DEBATES: { question: string; a: string; b: string; note: string }[] = [
  {
    question: 'Does adult hippocampal neurogenesis occur in humans?',
    a: 'sorrells2018',
    b: 'boldrini2018',
    note: 'Two papers published weeks apart, using different tissue handling and different markers, reaching opposite conclusions. The disagreement is methodological, and it has not been resolved.',
  },
  {
    question: 'Is depression caused by low serotonin?',
    a: 'moncrieff2022',
    b: 'jauhar2023',
    note: 'An umbrella review concluding there is no consistent evidence for a serotonin deficiency, and the published rebuttal arguing it tested a straw man and misapplied the umbrella-review method. The chemical-imbalance claim is dead either way; what follows for treatment is what is disputed.',
  },
  {
    question: 'Are there biologically distinct depression subtypes in connectivity data?',
    a: 'drysdale2017',
    b: 'dinga2019',
    note: 'A widely cited clustering result and a reanalysis of the same data finding the clusters were not separable from a single continuous distribution. The biotypes have not been independently replicated.',
  },
  {
    question: 'What did STAR*D actually show?',
    a: 'rush2006',
    b: 'pigott2023',
    note: 'The original cumulative remission figure and a protocol-faithful reanalysis reporting a substantially lower one. Neither can estimate drug efficacy: there was no placebo arm.',
  },
  {
    question: 'Does deep brain stimulation work for depression?',
    a: 'mayberg2005',
    b: 'holtzheimer2017',
    note: 'A striking open-label series and the randomised sham-controlled trial that was stopped early for futility at six months. Both findings are real; reconciling them is the live research question.',
  },
]

export function ResearchExplorer() {
  const { query } = useRoute()
  const [q, setQ] = useState('')
  const [topic, setTopic] = useState('all')
  const [design, setDesign] = useState<'all' | StudyDesign>('all')
  const [level, setLevel] = useState<'all' | EvidenceLevel>('all')
  const [population, setPopulation] = useState<'all' | 'human' | 'animal'>('all')
  const [sort, setSort] = useState<'year' | 'evidence' | 'title'>('year')
  const view = query.get('view') === 'debates' ? 'debates' : query.get('view') === 'latest' ? 'latest' : 'all'

  const topics = useMemo(() => Array.from(new Set(PAPERS.flatMap((p) => p.topics))).sort(), [])
  const designs = useMemo(() => Array.from(new Set(PAPERS.map((p) => p.design))).sort(), [])
  const levelOrder: EvidenceLevel[] = ['established', 'strong', 'emerging', 'preliminary', 'controversial', 'hypothesis']

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    let out = PAPERS.filter((p) => {
      if (topic !== 'all' && !p.topics.includes(topic)) return false
      if (design !== 'all' && p.design !== design) return false
      if (level !== 'all' && p.evidence !== level) return false
      if (population === 'human' && p.population === 'animal') return false
      if (population === 'animal' && !p.population.includes('animal')) return false
      if (needle) {
        const hay = `${p.title} ${p.authors} ${p.journal} ${p.findings} ${p.question} ${p.topics.join(' ')}`.toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
    if (view === 'latest') out = out.filter((p) => p.year >= 2022)
    out = [...out].sort((a, b) =>
      sort === 'year' ? b.year - a.year : sort === 'title' ? a.title.localeCompare(b.title) : levelOrder.indexOf(a.evidence) - levelOrder.indexOf(b.evidence),
    )
    return out
  }, [q, topic, design, level, population, sort, view])

  return (
    <main className="page">
      <header className="page-head">
        <h1>{view === 'latest' ? 'Latest research' : view === 'debates' ? 'Open questions' : 'Research explorer'}</h1>
        <p className="lede">
          {PAPERS.length} publications behind this course. Each entry gives the research question, design, sample, methods, findings, limitations, implications
          and where it sits in the wider picture — with a DOI or PubMed link to the source.
        </p>
        <nav className="tabs">
          {[
            { v: 'all', label: 'All publications' },
            { v: 'latest', label: 'Since 2022' },
            { v: 'debates', label: 'Where the field disagrees' },
          ].map((t) => (
            <button key={t.v} className={'tab' + (view === t.v ? ' on' : '')} onClick={() => navigate(t.v === 'all' ? '/research' : `/research?view=${t.v}`)}>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <Callout tone="info" title="How this library is kept">
        Every entry was entered by hand and its DOI or PMID checked against Crossref or PubMed, with the authors, year, journal and title verified against the
        record. There is no live literature feed: the data layer and the verification script are built so one could be added, and claiming automatic updates
        without them would be a fiction. Preprints are labelled as not peer reviewed.
      </Callout>

      {view === 'debates' ? (
        <div className="stack">
          {DEBATES.map((d) => (
            <Panel key={d.question} title={d.question}>
              <div className="grid-2">
                {[d.a, d.b].map((id) => {
                  const p = PAPER_BY_ID[id]
                  if (!p) return null
                  return <PaperCard key={id} paper={p} />
                })}
              </div>
              <p className="small" style={{ marginTop: 10 }}>
                {d.note}
              </p>
            </Panel>
          ))}
        </div>
      ) : (
        <>
          <div className="filters">
            <label className="field">
              <span>Search</span>
              <input value={q} onChange={(e) => setQ(e.currentTarget.value)} placeholder="title, author, journal, finding…" />
            </label>
            <label className="field">
              <span>Topic</span>
              <select value={topic} onChange={(e) => setTopic(e.currentTarget.value)}>
                <option value="all">All topics</option>
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {TOPIC_LABEL[t] ?? t}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Design</span>
              <select value={design} onChange={(e) => setDesign(e.currentTarget.value as 'all' | StudyDesign)}>
                <option value="all">Any design</option>
                {designs.map((d) => (
                  <option key={d} value={d}>
                    {DESIGN_LABEL[d] ?? d}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Evidence</span>
              <select value={level} onChange={(e) => setLevel(e.currentTarget.value as 'all' | EvidenceLevel)}>
                <option value="all">Any level</option>
                {levelOrder.map((l) => (
                  <option key={l} value={l}>
                    {EVIDENCE_META[l].label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Population</span>
              <select value={population} onChange={(e) => setPopulation(e.currentTarget.value as 'all' | 'human' | 'animal')}>
                <option value="all">Any</option>
                <option value="human">Human</option>
                <option value="animal">Animal</option>
              </select>
            </label>
            <label className="field">
              <span>Sort</span>
              <select value={sort} onChange={(e) => setSort(e.currentTarget.value as 'year' | 'evidence' | 'title')}>
                <option value="year">Newest first</option>
                <option value="evidence">Strongest evidence first</option>
                <option value="title">Title</option>
              </select>
            </label>
          </div>
          <p className="tiny muted">
            {shown.length} of {PAPERS.length} publications
          </p>
          <div className="grid-2">
            {shown.map((p) => (
              <PaperCard key={p.id} paper={p} />
            ))}
          </div>
          {!shown.length && <p className="muted">No publication in the library matches those filters.</p>}
        </>
      )}
    </main>
  )
}

function PaperCard({ paper }: { paper: Paper }) {
  return (
    <button className="paper-card" onClick={() => navigate(`/research/${paper.id}`)}>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <Evidence level={paper.evidence} compact />
        <span className="chip tiny static">{DESIGN_LABEL[paper.design] ?? paper.design}</span>
        {paper.landmark && <span className="chip tiny amber">Landmark</span>}
        {paper.preprint && <span className="chip tiny rose">Preprint</span>}
      </div>
      <h3>{paper.title}</h3>
      <p className="tiny muted">
        {paper.authors} · {paper.journal} · {paper.year}
        {paper.n ? ` · ${paper.n}` : ''}
      </p>
      <p className="small">{paper.findings}</p>
    </button>
  )
}

export function PaperPage({ id }: { id: string }) {
  const paper = PAPER_BY_ID[id]
  const p = useProgress()
  if (!paper) {
    return (
      <main className="page">
        <h1>Publication not found</h1>
        <button className="link" onClick={() => navigate('/research')}>
          Research explorer
        </button>
      </main>
    )
  }
  if (p.recentPapers[0] !== id) progress.openPaper(id)
  const link = paper.doi ? `https://doi.org/${paper.doi}` : paper.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}/` : paper.url
  const citedBy = LESSONS.filter((l) => l.refs.includes(id))

  return (
    <main className="page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <button className="link" onClick={() => navigate('/research')}>
          Research explorer
        </button>
      </nav>
      <header className="page-head">
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <Evidence level={paper.evidence} />
          <span className="chip tiny static">{DESIGN_LABEL[paper.design] ?? paper.design}</span>
          <span className="chip tiny static">{paper.population === 'none' ? 'No participants' : paper.population}</span>
          {paper.landmark && <span className="chip tiny amber">Landmark</span>}
          {paper.preprint && <span className="chip tiny rose">Preprint — not peer reviewed</span>}
          <button className={'pill' + (p.bookmarks.includes(id) ? ' pill-ok' : '')} onClick={() => progress.toggleBookmark(id)}>
            {p.bookmarks.includes(id) ? '★ Bookmarked' : '☆ Bookmark'}
          </button>
        </div>
        <h1>{paper.title}</h1>
        <p className="lede">
          {paper.authors} ({paper.year}). <em>{paper.journal}</em>
          {paper.n ? ` · ${paper.n}` : ''}
        </p>
        <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
          {link && (
            <a className="btn small" href={link} target="_blank" rel="noopener noreferrer">
              Open the source ↗
            </a>
          )}
          {paper.doi && <span className="tiny muted">DOI: {paper.doi}</span>}
          {paper.pmid && <span className="tiny muted">PMID: {paper.pmid}</span>}
          <span className="tiny muted">Summary checked {paper.reviewed}</span>
        </div>
      </header>

      <div className="grid-2">
        <Panel title="Research question">
          <p className="small">{paper.question}</p>
        </Panel>
        <Panel title="Design and methods">
          <p className="small">{paper.methods}</p>
        </Panel>
        <Panel title="Key findings">
          <p className="small">{paper.findings}</p>
        </Panel>
        <Panel title="Limitations">
          <p className="small">{paper.limitations}</p>
        </Panel>
        <Panel title="Implications">
          <p className="small">{paper.implications}</p>
        </Panel>
        {paper.context && (
          <Panel title="How it fits the bigger picture">
            <p className="small">{paper.context}</p>
          </Panel>
        )}
      </div>

      <div className="grid-2">
        <Panel title="Tagged">
          <div className="chip-row">
            {paper.topics.map((t) => (
              <button key={t} className="chip" onClick={() => navigate('/research')}>
                {TOPIC_LABEL[t] ?? t}
              </button>
            ))}
            {(paper.regions ?? []).map((r) => (
              <button key={r} className="chip" onClick={() => navigate('/brain')}>
                {REGION_BY_ID[r]?.name ?? r}
              </button>
            ))}
            {(paper.treatments ?? []).map((t) => (
              <span key={t} className="chip static">
                {t}
              </span>
            ))}
            {(paper.biomarkers ?? []).map((b) => (
              <span key={b} className="chip static">
                {b}
              </span>
            ))}
          </div>
        </Panel>
        <Panel title="Where this course uses it">
          {citedBy.length ? (
            <div className="stack">
              {citedBy.map((l) => (
                <button key={l.id} className="lesson-row" onClick={() => navigate(`/lesson/${l.id}`)}>
                  <div>
                    <h4>{l.title}</h4>
                    <p className="small muted">{l.summary}</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="small muted">In the library, not yet cited by a written lesson.</p>
          )}
        </Panel>
      </div>

      <p className="tiny muted">
        <SourceTag source={paper.population === 'animal' ? 'animal' : paper.design === 'rct' || paper.design === 'open-label' ? 'human-interventional' : 'human-observational'} />{' '}
        The summary above is this site's own description of the study, written from the source; read the source itself before relying on it.
      </p>
    </main>
  )
}
