import { useMemo, useState } from 'react'
import type { LabelQ, MatchQ, MCQ, MultiQ, NumericQ, OrderQ, Question, SortQ } from '../data/types'
import { QUESTION_BY_ID, SKILL_LABEL, TYPE_LABEL } from '../data/questions'
import { progress } from '../app/progress'
import { DataTable } from './charts'
import { Bar, RefList, SyntheticFlag } from './primitives'
import { QuizDiagram } from './diagrams'

/** Deterministic shuffle so the same question always presents in the same order. */
function shuffled<T>(items: T[], seedStr: string): T[] {
  let r = 0
  for (let i = 0; i < seedStr.length; i++) r = (r * 31 + seedStr.charCodeAt(i)) >>> 0
  const rand = () => {
    r ^= r << 13
    r >>>= 0
    r ^= r >>> 17
    r ^= r << 5
    r >>>= 0
    return r / 4294967295
  }
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

interface Answered {
  correct: boolean
}

function Shell({ q, children, state, onCheck, onRetry, canCheck }: { q: Question; children: React.ReactNode; state: Answered | null; onCheck: () => void; onRetry: () => void; canCheck: boolean }) {
  return (
    <div className={'q' + (state ? (state.correct ? ' q-right' : ' q-wrong') : '')}>
      <div className="q-head">
        <span className="q-type">{TYPE_LABEL[q.type]}</span>
        {q.skill && <span className="q-skill">{SKILL_LABEL[q.skill]}</span>}
        <span className="q-diff" title={`Difficulty ${q.difficulty} of 3`}>
          {'●'.repeat(q.difficulty)}
          <span className="muted">{'○'.repeat(3 - q.difficulty)}</span>
        </span>
      </div>
      <p className="q-prompt">{q.prompt}</p>
      {q.synthetic && <SyntheticFlag what="Simulated scenario — not a real patient or study" />}
      {children}
      <div className="q-actions">
        {!state ? (
          <button className="btn small" onClick={onCheck} disabled={!canCheck}>
            Check answer
          </button>
        ) : (
          <button className="btn small ghost" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
      {state && (
        <div className="feedback">
          <p className="verdict">{state.correct ? 'Correct.' : 'Not quite.'}</p>
          <p>{q.explanation}</p>
          {q.refs?.length ? <RefList ids={q.refs} title="Sources" /> : null}
        </div>
      )}
    </div>
  )
}

/* ---------- Individual types ---------- */

function McqView({ q, onResult }: { q: MCQ; onResult: (c: boolean) => void }) {
  const order = useMemo(() => shuffled(q.options.map((_, i) => i), q.id), [q])
  const [picked, setPicked] = useState<number | null>(null)
  const [state, setState] = useState<Answered | null>(null)
  return (
    <Shell
      q={q}
      state={state}
      canCheck={picked !== null}
      onCheck={() => {
        const correct = picked === q.answer
        setState({ correct })
        onResult(correct)
      }}
      onRetry={() => {
        setState(null)
        setPicked(null)
      }}
    >
      <div className="opts">
        {order.map((i) => {
          const o = q.options[i]
          const isPicked = picked === i
          const cls = ['opt', isPicked ? 'picked' : '', state ? (i === q.answer ? 'right' : isPicked ? 'wrong' : '') : ''].filter(Boolean).join(' ')
          return (
            <button key={i} className={cls} onClick={() => !state && setPicked(i)} aria-pressed={isPicked} disabled={!!state}>
              <span className="opt-text">{o.text}</span>
              {state && (isPicked || i === q.answer) && <span className="opt-why">{o.why}</span>}
            </button>
          )
        })}
      </div>
    </Shell>
  )
}

function MultiView({ q, onResult }: { q: MultiQ; onResult: (c: boolean) => void }) {
  const order = useMemo(() => shuffled(q.options.map((_, i) => i), q.id), [q])
  const [picked, setPicked] = useState<number[]>([])
  const [state, setState] = useState<Answered | null>(null)
  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))
  return (
    <Shell
      q={q}
      state={state}
      canCheck={picked.length > 0}
      onCheck={() => {
        const correct = picked.length === q.answers.length && picked.every((p) => q.answers.includes(p))
        setState({ correct })
        onResult(correct)
      }}
      onRetry={() => {
        setState(null)
        setPicked([])
      }}
    >
      <p className="tiny muted" style={{ marginTop: 0 }}>
        Select every option that applies.
      </p>
      <div className="opts">
        {order.map((i) => {
          const o = q.options[i]
          const isPicked = picked.includes(i)
          const shouldBe = q.answers.includes(i)
          const cls = ['opt', isPicked ? 'picked' : '', state ? (shouldBe ? 'right' : isPicked ? 'wrong' : '') : ''].filter(Boolean).join(' ')
          return (
            <button key={i} className={cls} onClick={() => !state && toggle(i)} aria-pressed={isPicked} disabled={!!state}>
              <span className="opt-mark">{isPicked ? '✓' : ''}</span>
              <span className="opt-text">{o.text}</span>
              {state && <span className="opt-why">{o.why}</span>}
            </button>
          )
        })}
      </div>
    </Shell>
  )
}

function OrderView({ q, onResult }: { q: OrderQ; onResult: (c: boolean) => void }) {
  const [items, setItems] = useState<string[]>(() => shuffled(q.items, q.id + 'o'))
  const [state, setState] = useState<Answered | null>(null)
  const move = (i: number, d: -1 | 1) => {
    const j = i + d
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    setItems(next)
  }
  return (
    <Shell
      q={q}
      state={state}
      canCheck
      onCheck={() => {
        const correct = items.every((it, i) => it === q.items[i])
        setState({ correct })
        onResult(correct)
      }}
      onRetry={() => {
        setState(null)
        setItems(shuffled(q.items, q.id + Math.random()))
      }}
    >
      <ol className="order-list">
        {items.map((it, i) => {
          const ok = state ? it === q.items[i] : null
          return (
            <li key={it} className={ok === null ? '' : ok ? 'right' : 'wrong'}>
              <span className="order-n">{i + 1}</span>
              <span className="order-text">{it}</span>
              <span className="order-btns">
                <button className="icon-btn" onClick={() => move(i, -1)} disabled={!!state || i === 0} aria-label={`Move "${it}" up`}>
                  ↑
                </button>
                <button className="icon-btn" onClick={() => move(i, 1)} disabled={!!state || i === items.length - 1} aria-label={`Move "${it}" down`}>
                  ↓
                </button>
              </span>
            </li>
          )
        })}
      </ol>
      {state && !state.correct && (
        <div className="correct-order">
          <h5>Correct order</h5>
          <ol>
            {q.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ol>
        </div>
      )}
    </Shell>
  )
}

function MatchView({ q, onResult }: { q: MatchQ; onResult: (c: boolean) => void }) {
  const rights = useMemo(() => shuffled(q.pairs.map((p) => p.right), q.id + 'm'), [q])
  const [picks, setPicks] = useState<Record<string, string>>({})
  const [state, setState] = useState<Answered | null>(null)
  const used = new Set(Object.values(picks))
  return (
    <Shell
      q={q}
      state={state}
      canCheck={Object.keys(picks).length === q.pairs.length}
      onCheck={() => {
        const correct = q.pairs.every((p) => picks[p.left] === p.right)
        setState({ correct })
        onResult(correct)
      }}
      onRetry={() => {
        setState(null)
        setPicks({})
      }}
    >
      <div className="match">
        {q.pairs.map((p) => {
          const picked = picks[p.left]
          const ok = state ? picked === p.right : null
          return (
            <div className={'match-row' + (ok === null ? '' : ok ? ' right' : ' wrong')} key={p.left}>
              <span className="match-left">{p.left}</span>
              <select
                value={picked ?? ''}
                disabled={!!state}
                onChange={(e) => setPicks({ ...picks, [p.left]: e.currentTarget.value })}
                aria-label={`Match for ${p.left}`}
              >
                <option value="">Choose…</option>
                {rights.map((r) => (
                  <option key={r} value={r} disabled={used.has(r) && picked !== r}>
                    {r}
                  </option>
                ))}
              </select>
              {state && !ok && <span className="match-answer">→ {p.right}</span>}
            </div>
          )
        })}
      </div>
    </Shell>
  )
}

function SortView({ q, onResult }: { q: SortQ; onResult: (c: boolean) => void }) {
  const items = useMemo(() => shuffled(q.items, q.id + 's'), [q])
  const [placed, setPlaced] = useState<Record<string, number>>({})
  const [state, setState] = useState<Answered | null>(null)
  const pool = items.filter((i) => placed[i.text] === undefined)
  const [held, setHeld] = useState<string | null>(null)

  const place = (text: string, bin: number) => {
    setPlaced({ ...placed, [text]: bin })
    setHeld(null)
  }

  return (
    <Shell
      q={q}
      state={state}
      canCheck={pool.length === 0}
      onCheck={() => {
        const correct = items.every((i) => placed[i.text] === i.bin)
        setState({ correct })
        onResult(correct)
      }}
      onRetry={() => {
        setState(null)
        setPlaced({})
        setHeld(null)
      }}
    >
      <div className="dnd-pool" aria-label="Items to sort">
        {pool.length === 0 ? <span className="tiny muted">All items placed.</span> : null}
        {pool.map((i) => (
          <button key={i.text} className={'token' + (held === i.text ? ' held' : '')} onClick={() => setHeld(held === i.text ? null : i.text)} aria-pressed={held === i.text}>
            {i.text}
          </button>
        ))}
      </div>
      <p className="tiny muted">Select an item, then the group it belongs in.</p>
      <div className="dnd-zones">
        {q.bins.map((b, bi) => (
          <div className="dnd-zone" key={b}>
            <h5>{b}</h5>
            <button className="zone-target" onClick={() => held && place(held, bi)} disabled={!held || !!state}>
              {held ? `Put "${held.slice(0, 28)}${held.length > 28 ? '…' : ''}" here` : 'Select an item first'}
            </button>
            <div className="zone-items">
              {items
                .filter((i) => placed[i.text] === bi)
                .map((i) => {
                  const ok = state ? i.bin === bi : null
                  return (
                    <button
                      key={i.text}
                      className={'token placed' + (ok === null ? '' : ok ? ' right' : ' wrong')}
                      onClick={() => !state && setPlaced(Object.fromEntries(Object.entries(placed).filter(([k]) => k !== i.text)))}
                      title={state ? '' : 'Click to take it back'}
                      disabled={!!state}
                    >
                      {i.text}
                      {state && ok === false && <span className="tiny"> → {q.bins[i.bin]}</span>}
                    </button>
                  )
                })}
            </div>
          </div>
        ))}
      </div>
    </Shell>
  )
}

function LabelView({ q, onResult }: { q: LabelQ; onResult: (c: boolean) => void }) {
  const choices = useMemo(() => shuffled([...q.pins.map((p) => p.label), ...(q.distractors ?? [])], q.id + 'l'), [q])
  const [picks, setPicks] = useState<Record<number, string>>({})
  const [state, setState] = useState<Answered | null>(null)
  const [active, setActive] = useState<number | null>(0)

  return (
    <Shell
      q={q}
      state={state}
      canCheck={Object.keys(picks).length === q.pins.length}
      onCheck={() => {
        const correct = q.pins.every((p, i) => picks[i] === p.label)
        setState({ correct })
        onResult(correct)
      }}
      onRetry={() => {
        setState(null)
        setPicks({})
        setActive(0)
      }}
    >
      <div className="label-diagram">
        <QuizDiagram name={q.diagram} />
        {q.pins.map((p, i) => {
          const ok = state ? picks[i] === p.label : null
          return (
            <button
              key={i}
              className={'pin' + (active === i ? ' active' : '') + (ok === null ? '' : ok ? ' right' : ' wrong')}
              style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
              onClick={() => !state && setActive(i)}
              aria-label={`Pin ${i + 1}${picks[i] ? `: ${picks[i]}` : ''}`}
            >
              <span className="pin-dot">{i + 1}</span>
              {picks[i] && <span className="pin-label">{picks[i]}</span>}
            </button>
          )
        })}
      </div>
      <div className="chip-row">
        {choices.map((c) => (
          <button
            key={c}
            className={'chip' + (Object.values(picks).includes(c) ? ' on' : '')}
            disabled={!!state || active === null}
            onClick={() => active !== null && setPicks({ ...picks, [active]: c })}
          >
            {c}
          </button>
        ))}
      </div>
      {state && !state.correct && (
        <div className="correct-order">
          <h5>Correct labels</h5>
          <ol>
            {q.pins.map((p, i) => (
              <li key={i}>
                Pin {i + 1}: {p.label}
              </li>
            ))}
          </ol>
        </div>
      )}
    </Shell>
  )
}

function NumericView({ q, onResult }: { q: NumericQ; onResult: (c: boolean) => void }) {
  const [value, setValue] = useState('')
  const [state, setState] = useState<Answered | null>(null)
  const n = Number(value)
  return (
    <Shell
      q={q}
      state={state}
      canCheck={value.trim() !== '' && Number.isFinite(n)}
      onCheck={() => {
        const correct = Math.abs(n - q.answer) <= q.tolerance
        setState({ correct })
        onResult(correct)
      }}
      onRetry={() => {
        setState(null)
        setValue('')
      }}
    >
      {q.data && <DataTable head={q.data.head} rows={q.data.rows} caption="Data for this question" />}
      <div className="numeric-row">
        <input
          type="number"
          step="any"
          value={value}
          disabled={!!state}
          onChange={(e) => setValue(e.currentTarget.value)}
          aria-label="Your answer"
          placeholder="Your answer"
        />
        {q.unit && <span className="unit">{q.unit}</span>}
      </div>
      {state && (
        <p className="tiny">
          Accepted answer: {q.answer}
          {q.unit ? ` ${q.unit}` : ''} (± {q.tolerance})
        </p>
      )}
    </Shell>
  )
}

/* ---------- Public components ---------- */

export function QuestionView({ q, onResult }: { q: Question; onResult?: (correct: boolean) => void }) {
  const handle = (correct: boolean) => {
    progress.recordQuestion(q.id, correct)
    onResult?.(correct)
  }
  switch (q.type) {
    case 'mcq':
      return <McqView q={q} onResult={handle} />
    case 'multi':
      return <MultiView q={q} onResult={handle} />
    case 'order':
      return <OrderView q={q} onResult={handle} />
    case 'match':
      return <MatchView q={q} onResult={handle} />
    case 'sort':
      return <SortView q={q} onResult={handle} />
    case 'label':
      return <LabelView q={q} onResult={handle} />
    case 'numeric':
      return <NumericView q={q} onResult={handle} />
  }
}

/** A set of inline knowledge checks: answered one at a time, no score recorded. */
export function Checks({ ids }: { ids: string[] }) {
  const qs = ids.map((id) => QUESTION_BY_ID[id]).filter(Boolean)
  if (!qs.length) return null
  return (
    <div className="stack">
      {qs.map((q) => (
        <QuestionView key={q.id} q={q} />
      ))}
    </div>
  )
}

/**
 * A scored quiz. Records the attempt against `quizId` when every question has
 * been answered, with the concepts missed, so the dashboard can show gaps.
 */
export function Quiz({ quizId, ids, title = 'Quiz', passMark = 0.7, onPass }: { quizId: string; ids: string[]; title?: string; passMark?: number; onPass?: () => void }) {
  const qs = useMemo(() => ids.map((id) => QUESTION_BY_ID[id]).filter(Boolean), [ids])
  const [results, setResults] = useState<Record<string, boolean>>({})
  const [recorded, setRecorded] = useState(false)
  const answered = Object.keys(results).length
  const right = Object.values(results).filter(Boolean).length
  const score = qs.length ? right / qs.length : 0
  const finished = answered === qs.length && qs.length > 0

  if (finished && !recorded) {
    const missed = qs.filter((q) => results[q.id] === false).flatMap((q) => q.concepts)
    progress.recordQuiz(quizId, score, Array.from(new Set(missed)), score >= passMark)
    setRecorded(true)
    if (score >= passMark) onPass?.()
  }

  if (!qs.length) return <p className="muted small">No questions are attached to this quiz yet.</p>

  return (
    <div className="quiz">
      <div className="quiz-head">
        <h4>{title}</h4>
        <span className="tiny muted">
          {answered} of {qs.length} answered
        </span>
      </div>
      <Bar percent={(answered / qs.length) * 100} />
      <div className="stack" style={{ marginTop: 14 }}>
        {qs.map((q) => (
          <QuestionView key={q.id} q={q} onResult={(c) => setResults((r) => ({ ...r, [q.id]: c }))} />
        ))}
      </div>
      {finished && (
        <div className={'quiz-result ' + (score >= passMark ? 'pass' : 'fail')}>
          <h4>
            {right} of {qs.length} correct — {(score * 100).toFixed(0)}%
          </h4>
          {score >= passMark ? (
            <p>Passed. The point was never the score: if any explanation surprised you, that is the part worth rereading.</p>
          ) : (
            <p>
              Below the {Math.round(passMark * 100)}% pass mark. Work back through the questions you missed — each explanation links to the research it came from — then try again. Retaking is encouraged and the best score is the one that counts.
            </p>
          )}
          <button
            className="btn small ghost"
            onClick={() => {
              setResults({})
              setRecorded(false)
            }}
          >
            Retake
          </button>
        </div>
      )}
    </div>
  )
}
