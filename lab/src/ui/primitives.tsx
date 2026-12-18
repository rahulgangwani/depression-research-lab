import { useEffect, useState, type ReactNode } from 'react'
import type { EvidenceLevel, EvidenceSource } from '../data/types'
import { PAPER_BY_ID } from '../data/papers'
import { navigate } from '../app/router'

/* ---------- Evidence ---------- */
export const EVIDENCE_META: Record<EvidenceLevel, { label: string; glyph: string; blurb: string }> = {
  established: { label: 'Established', glyph: '●●●●', blurb: 'Strong, replicated evidence from multiple independent studies or large pooled samples.' },
  strong: { label: 'Strong', glyph: '●●●○', blurb: 'Substantial supporting research, with remaining limitations or unresolved questions.' },
  emerging: { label: 'Emerging', glyph: '●●○○', blurb: 'Promising findings that still require independent validation.' },
  preliminary: { label: 'Preliminary', glyph: '●○○○', blurb: 'Early-stage or limited evidence: small samples, single studies, or indirect measures.' },
  controversial: { label: 'Controversial', glyph: '◐◐◐◐', blurb: 'Conflicting evidence or competing interpretations among researchers.' },
  hypothesis: { label: 'Hypothesis', glyph: '○○○○', blurb: 'A proposed mechanism without sufficient direct confirmation.' },
}

export const SOURCE_META: Record<EvidenceSource, string> = {
  'human-interventional': 'Human interventional',
  'human-observational': 'Human observational',
  animal: 'Animal research',
  computational: 'Computational model',
  mixed: 'Mixed evidence',
}

export function Evidence({ level, compact }: { level: EvidenceLevel; compact?: boolean }) {
  const m = EVIDENCE_META[level]
  return (
    <span className={`ev ev-${level}`} title={`${m.label}: ${m.blurb}`}>
      <i aria-hidden="true">{m.glyph}</i>
      {!compact && m.label}
      <span className="sr-only">{`Evidence level: ${m.label}. ${m.blurb}`}</span>
    </span>
  )
}

export function SourceTag({ source }: { source: EvidenceSource }) {
  return (
    <span className="src-tag" title="Type of study this claim rests on">
      {SOURCE_META[source]}
    </span>
  )
}

/* ---------- Citations ---------- */
export function Cite({ ids }: { ids: string[] }) {
  return (
    <>
      {ids.map((id) => {
        const p = PAPER_BY_ID[id]
        if (!p) return null
        return (
          <button key={id} className="cite" onClick={() => navigate(`/research/${id}`)} title={`${p.authors} (${p.year}) ${p.title}. ${p.journal}`}>
            [{p.authors.split(/[ ,]/)[0]} {p.year}]
          </button>
        )
      })}
    </>
  )
}

/** A reference list for a lesson or panel. */
export function RefList({ ids, title = 'Research connections' }: { ids: string[]; title?: string }) {
  const papers = ids.map((id) => PAPER_BY_ID[id]).filter(Boolean)
  if (!papers.length) return null
  return (
    <div className="stack">
      <h4>{title}</h4>
      <div className="grid" style={{ gap: 8 }}>
        {papers.map((p) => (
          <button key={p.id} className="card tight card-link" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => navigate(`/research/${p.id}`)}>
            <div className="row" style={{ gap: 8, marginBottom: 4 }}>
              <Evidence level={p.evidence} compact />
              <span className="tiny muted">
                {p.journal} · {p.year}
              </span>
              {p.landmark && <span className="chip amber tiny">Landmark</span>}
              {p.preprint && <span className="chip rose tiny">Preprint, not peer reviewed</span>}
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.4 }}>{p.title}</div>
            <div className="tiny muted" style={{ marginTop: 4 }}>
              {p.authors}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---------- Layout atoms ---------- */
export function Panel({ title, right, children, bodyStyle }: { title?: ReactNode; right?: ReactNode; children: ReactNode; bodyStyle?: React.CSSProperties }) {
  return (
    <section className="panel">
      {(title || right) && (
        <header className="panel-head">
          {typeof title === 'string' ? <h3>{title}</h3> : title}
          {right}
        </header>
      )}
      <div className="panel-body" style={bodyStyle}>
        {children}
      </div>
    </section>
  )
}

export function Callout({ tone = 'info', title, children }: { tone?: 'info' | 'warn' | 'violet' | 'rose'; title?: string; children: ReactNode }) {
  return (
    <div className={tone === 'info' ? 'callout' : `callout ${tone}`}>
      {title && <h4>{title}</h4>}
      {children}
    </div>
  )
}

/** A labelled slider with a live value readout. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  format,
  hint,
  disabled,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (v: number) => void
  format?: (v: number) => string
  hint?: string
  disabled?: boolean
}) {
  const id = 'sl-' + label.replace(/\W+/g, '-').toLowerCase()
  return (
    <div className="field">
      <label htmlFor={id}>
        <span>{label}</span>
        <output htmlFor={id}>{format ? format(value) : `${value}${unit}`}</output>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.currentTarget.value))} aria-describedby={hint ? id + '-hint' : undefined} />
      {hint && (
        <span id={id + '-hint'} className="tiny muted">
          {hint}
        </span>
      )}
    </div>
  )
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.currentTarget.checked)} />
      <span>
        {label}
        {hint && (
          <span className="tiny muted" style={{ display: 'block' }}>
            {hint}
          </span>
        )}
      </span>
    </label>
  )
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string; title?: string }[]; onChange: (v: T) => void; label?: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} aria-pressed={value === o.value} onClick={() => onChange(o.value)} title={o.title}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Readout({ items }: { items: { label: string; value: string; tone?: 'ok' | 'warn' | 'bad' }[] }) {
  return (
    <div className="readout">
      {items.map((i) => (
        <div key={i.label}>
          <span>{i.label}</span>
          <b style={{ color: i.tone === 'ok' ? 'var(--ok)' : i.tone === 'bad' ? 'var(--bad)' : i.tone === 'warn' ? 'var(--amber)' : undefined }}>{i.value}</b>
        </div>
      ))}
    </div>
  )
}

/** The model card every simulation must carry. */
export function ModelCard({
  variables,
  assumptions,
  modelled,
  notInferable,
  refs,
  open,
}: {
  variables: string[]
  assumptions: string[]
  modelled: string[]
  notInferable: string[]
  refs: string[]
  open?: boolean
}) {
  return (
    <details className="model-card" open={open}>
      <summary>What this simulation is, and is not</summary>
      <h5>Variables you control</h5>
      <ul>
        {variables.map((v) => (
          <li key={v}>{v}</li>
        ))}
      </ul>
      <h5>Assumptions built into the model</h5>
      <ul>
        {assumptions.map((v) => (
          <li key={v}>{v}</li>
        ))}
      </ul>
      <h5>Relationships that are modelled, not measured physiology</h5>
      <ul>
        {modelled.map((v) => (
          <li key={v}>{v}</li>
        ))}
      </ul>
      <h5>What you cannot infer from it</h5>
      <ul>
        {notInferable.map((v) => (
          <li key={v}>{v}</li>
        ))}
      </ul>
      {refs.length > 0 && (
        <>
          <h5>Grounded in</h5>
          <div className="row" style={{ gap: 6 }}>
            {refs.map((r) => {
              const p = PAPER_BY_ID[r]
              return p ? (
                <button key={r} className="chip" style={{ cursor: 'pointer' }} onClick={() => navigate(`/research/${r}`)}>
                  {p.authors.split(/[ ,]/)[0]} {p.year}
                </button>
              ) : null
            })}
          </div>
        </>
      )}
    </details>
  )
}

export function SyntheticFlag({ what = 'Synthetic data' }: { what?: string }) {
  return (
    <span className="synthetic-flag" title="Generated for teaching. Not from a real person or a real measurement.">
      {what}
    </span>
  )
}

/** Task checklist shown beside a lab experiment. */
export function TaskList({ tasks, done }: { tasks: { id: string; text: string }[]; done: string[] }) {
  return (
    <ul className="task-list">
      {tasks.map((t) => {
        const ok = done.includes(t.id)
        return (
          <li key={t.id} className={ok ? 'done' : ''}>
            <span className="tick" aria-hidden="true">
              {ok ? '✓' : ''}
            </span>
            <span>
              {t.text}
              <span className="sr-only">{ok ? ' (completed)' : ' (not yet completed)'}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export function Ring({ percent, label }: { percent: number; label?: string }) {
  return (
    <div className="ring" style={{ ['--p' as string]: String(Math.max(0, Math.min(100, percent))) }} role="img" aria-label={label ?? `${Math.round(percent)} percent complete`}>
      <span>{Math.round(percent)}%</span>
    </div>
  )
}

export function Bar({ percent }: { percent: number }) {
  return (
    <div className="bar" role="presentation">
      <span style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
    </div>
  )
}

/** Simple modal dialog with Escape handling. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div>
        <div className="spread" style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button className="btn small ghost" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/** Inline technical term with a plain-language definition. */
export function Term({ children, def }: { children: ReactNode; def: string }) {
  return (
    <span className="term" title={def} tabIndex={0}>
      {children}
    </span>
  )
}

export function useLocalToggle(key: string, initial = false): [boolean, (v: boolean) => void] {
  const [v, setV] = useState(() => {
    try {
      const raw = localStorage.getItem('depression-lab.ui.' + key)
      return raw == null ? initial : raw === '1'
    } catch {
      return initial
    }
  })
  return [
    v,
    (nv: boolean) => {
      setV(nv)
      try {
        localStorage.setItem('depression-lab.ui.' + key, nv ? '1' : '0')
      } catch {
        /* ignore */
      }
    },
  ]
}
