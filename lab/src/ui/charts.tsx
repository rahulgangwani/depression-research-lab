/**
 * Small SVG chart set. Deliberately dependency-free so the whole site stays fast.
 * Every chart takes an `alt` description and renders a hidden data table so the
 * numbers are available to screen readers and to anyone who cannot see colour.
 */
import { useId, useMemo, useState, type ReactNode } from 'react'

export const SERIES = ['#56b4e9', '#e69f00', '#009e73', '#cc79a7', '#f0e442', '#d55e00', '#8fd3f4', '#0072b2']
export const DASHES = ['', '6 4', '2 3', '8 3 2 3', '4 2', '1 3']

const fmt = (v: number, dp = 2) => (Number.isFinite(v) ? Number(v.toFixed(dp)).toString() : '—')

function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) return [min]
  const span = max - min
  const raw = span / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const norm = raw / mag
  const step = (norm >= 7.5 ? 10 : norm >= 3.5 ? 5 : norm >= 1.5 ? 2 : 1) * mag
  const start = Math.ceil(min / step) * step
  const out: number[] = []
  for (let v = start; v <= max + step * 0.001; v += step) out.push(Number(v.toPrecision(12)))
  return out
}

export function DataTable({ head, rows, caption }: { head: string[]; rows: (string | number)[][]; caption: string }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j}>{typeof c === 'number' ? fmt(c, 3) : c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export interface Series {
  name: string
  points: [number, number][]
  color?: string
  dash?: string
  width?: number
  /** Draw as a filled area under the line. */
  area?: boolean
}

/** Multi-series line chart with optional shaded regions and markers. */
export function LineChart({
  series,
  xLabel,
  yLabel,
  alt,
  height = 230,
  xDomain,
  yDomain,
  bands,
  markers,
  hLines,
  unit = '',
  xUnit = '',
  legend = true,
  dp = 2,
}: {
  series: Series[]
  xLabel: string
  yLabel: string
  alt: string
  height?: number
  xDomain?: [number, number]
  yDomain?: [number, number]
  bands?: { from: number; to: number; label?: string; color?: string }[]
  markers?: { x: number; label: string; color?: string }[]
  hLines?: { y: number; label?: string; color?: string; dash?: string }[]
  unit?: string
  xUnit?: string
  legend?: boolean
  dp?: number
}) {
  const id = useId()
  const W = 760
  const H = height
  const m = { l: 56, r: 16, t: 14, b: 38 }
  const pts = series.flatMap((s) => s.points)
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const x0 = xDomain?.[0] ?? (xs.length ? Math.min(...xs) : 0)
  const x1 = xDomain?.[1] ?? (xs.length ? Math.max(...xs) : 1)
  const yAuto0 = ys.length ? Math.min(...ys) : 0
  const yAuto1 = ys.length ? Math.max(...ys) : 1
  const pad = (yAuto1 - yAuto0) * 0.08 || 0.5
  const y0 = yDomain?.[0] ?? yAuto0 - pad
  const y1 = yDomain?.[1] ?? yAuto1 + pad
  const sx = (v: number) => m.l + ((v - x0) / (x1 - x0 || 1)) * (W - m.l - m.r)
  const sy = (v: number) => H - m.b - ((v - y0) / (y1 - y0 || 1)) * (H - m.t - m.b)
  const xticks = niceTicks(x0, x1, 6)
  const yticks = niceTicks(y0, y1, 5)

  const path = (p: [number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${sx(q[0]).toFixed(1)},${sy(q[1]).toFixed(1)}`).join(' ')

  const tableRows = useMemo(() => {
    const step = Math.max(1, Math.floor((series[0]?.points.length ?? 1) / 24))
    return (series[0]?.points ?? []).filter((_, i) => i % step === 0).map((p, i) => [fmt(p[0], dp), ...series.map((s) => fmt(s.points[i * step]?.[1] ?? NaN, dp))])
  }, [series, dp])

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={id + '-t'} preserveAspectRatio="xMidYMid meet">
        <title id={id + '-t'}>{alt}</title>
        {bands?.map((b, i) => (
          <g key={i}>
            <rect x={sx(b.from)} y={m.t} width={Math.max(0, sx(b.to) - sx(b.from))} height={H - m.t - m.b} fill={b.color ?? 'rgba(165,151,255,0.10)'} />
            {b.label && (
              <text x={sx(b.from) + 5} y={m.t + 13} fill="var(--muted)" fontSize="10.5" fontFamily="var(--mono)">
                {b.label}
              </text>
            )}
          </g>
        ))}
        {yticks.map((t) => (
          <line key={'g' + t} className="gridline" x1={m.l} x2={W - m.r} y1={sy(t)} y2={sy(t)} />
        ))}
        <g className="axis">
          <line x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} />
          <line x1={m.l} x2={m.l} y1={m.t} y2={H - m.b} />
          {xticks.map((t) => (
            <text key={'x' + t} x={sx(t)} y={H - m.b + 15} textAnchor="middle">
              {fmt(t, 2)}
            </text>
          ))}
          {yticks.map((t) => (
            <text key={'y' + t} x={m.l - 8} y={sy(t) + 3.5} textAnchor="end">
              {fmt(t, Math.abs(t) < 1 ? 2 : 1)}
            </text>
          ))}
          <text x={(m.l + W - m.r) / 2} y={H - 4} textAnchor="middle" fontSize="11">
            {xLabel}
            {xUnit && ` (${xUnit})`}
          </text>
          <text x={-(m.t + H - m.b) / 2} y={13} transform="rotate(-90)" textAnchor="middle" fontSize="11">
            {yLabel}
            {unit && ` (${unit})`}
          </text>
        </g>
        {hLines?.map((h, i) => (
          <g key={'h' + i}>
            <line x1={m.l} x2={W - m.r} y1={sy(h.y)} y2={sy(h.y)} stroke={h.color ?? 'var(--muted)'} strokeDasharray={h.dash ?? '4 4'} strokeWidth="1.2" />
            {h.label && (
              <text x={W - m.r - 4} y={sy(h.y) - 4} textAnchor="end" fill={h.color ?? 'var(--muted)'} fontSize="10" fontFamily="var(--mono)">
                {h.label}
              </text>
            )}
          </g>
        ))}
        {series.map((s, i) => {
          const c = s.color ?? SERIES[i % SERIES.length]
          return (
            <g key={s.name}>
              {s.area && s.points.length > 1 && (
                <path d={`${path(s.points)} L${sx(s.points[s.points.length - 1][0])},${sy(y0)} L${sx(s.points[0][0])},${sy(y0)} Z`} fill={c} opacity="0.12" />
              )}
              <path d={path(s.points)} fill="none" stroke={c} strokeWidth={s.width ?? 2} strokeDasharray={s.dash ?? DASHES[0]} strokeLinejoin="round" strokeLinecap="round" />
            </g>
          )
        })}
        {markers?.map((mk, i) => (
          <g key={'m' + i}>
            <line x1={sx(mk.x)} x2={sx(mk.x)} y1={m.t} y2={H - m.b} stroke={mk.color ?? 'var(--rose)'} strokeWidth="1.4" strokeDasharray="3 3" />
            <text x={sx(mk.x) + 4} y={m.t + 11} fill={mk.color ?? 'var(--rose)'} fontSize="10" fontFamily="var(--mono)">
              {mk.label}
            </text>
          </g>
        ))}
      </svg>
      {legend && series.length > 1 && (
        <div className="legend" style={{ marginTop: 8 }}>
          {series.map((s, i) => (
            <span key={s.name} style={{ color: s.color ?? SERIES[i % SERIES.length] }}>
              <i style={{ background: s.color ?? SERIES[i % SERIES.length] }} className={s.dash ? 'dash' : ''} />
              <span style={{ color: 'var(--ink-2)' }}>{s.name}</span>
            </span>
          ))}
        </div>
      )}
      <DataTable caption={alt} head={[xLabel, ...series.map((s) => s.name)]} rows={tableRows} />
    </div>
  )
}

/** Grouped or single bar chart. */
export function BarChart({
  categories,
  groups,
  yLabel,
  alt,
  height = 230,
  yDomain,
  horizontal,
  errorBars,
  refLine,
}: {
  categories: string[]
  groups: { name: string; values: number[]; color?: string }[]
  yLabel: string
  alt: string
  height?: number
  yDomain?: [number, number]
  horizontal?: boolean
  errorBars?: { lo: number; hi: number }[][]
  refLine?: { y: number; label: string }
}) {
  const id = useId()
  const W = 760
  const H = height
  const m = horizontal ? { l: 170, r: 40, t: 12, b: 36 } : { l: 56, r: 16, t: 12, b: 54 }
  const all = groups.flatMap((g) => g.values).concat(errorBars?.flat().flatMap((e) => [e.lo, e.hi]) ?? [])
  const v0 = yDomain?.[0] ?? Math.min(0, ...all)
  const v1 = yDomain?.[1] ?? Math.max(...all) * 1.08
  const ticks = niceTicks(v0, v1, 5)

  if (horizontal) {
    const rowH = (H - m.t - m.b) / Math.max(1, categories.length)
    const sx = (v: number) => m.l + ((v - v0) / (v1 - v0 || 1)) * (W - m.l - m.r)
    return (
      <div className="chart-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={id + '-t'}>
          <title id={id + '-t'}>{alt}</title>
          {ticks.map((t) => (
            <line key={t} className="gridline" x1={sx(t)} x2={sx(t)} y1={m.t} y2={H - m.b} />
          ))}
          <g className="axis">
            <line x1={m.l} x2={m.l} y1={m.t} y2={H - m.b} />
            {ticks.map((t) => (
              <text key={t} x={sx(t)} y={H - m.b + 15} textAnchor="middle">
                {fmt(t, 2)}
              </text>
            ))}
            <text x={(m.l + W - m.r) / 2} y={H - 4} textAnchor="middle" fontSize="11">
              {yLabel}
            </text>
          </g>
          {categories.map((c, i) => {
            const g = groups[0]
            const v = g.values[i]
            const y = m.t + i * rowH + rowH * 0.18
            const h = rowH * 0.64
            const eb = errorBars?.[0]?.[i]
            return (
              <g key={c}>
                <rect x={sx(Math.min(0, v))} y={y} width={Math.abs(sx(v) - sx(0))} height={h} fill={g.color ?? SERIES[0]} opacity="0.85" rx="3" />
                {eb && (
                  <g stroke="var(--ink-2)" strokeWidth="1.2">
                    <line x1={sx(eb.lo)} x2={sx(eb.hi)} y1={y + h / 2} y2={y + h / 2} />
                    <line x1={sx(eb.lo)} x2={sx(eb.lo)} y1={y + h * 0.25} y2={y + h * 0.75} />
                    <line x1={sx(eb.hi)} x2={sx(eb.hi)} y1={y + h * 0.25} y2={y + h * 0.75} />
                  </g>
                )}
                <text x={m.l - 8} y={y + h / 2 + 4} textAnchor="end" fill="var(--ink-2)" fontSize="11.5">
                  {c}
                </text>
                <text x={sx(v) + (v >= 0 ? 6 : -6)} y={y + h / 2 + 4} textAnchor={v >= 0 ? 'start' : 'end'} fill="var(--muted)" fontSize="10.5" fontFamily="var(--mono)">
                  {fmt(v, 2)}
                </text>
              </g>
            )
          })}
          {refLine && <line x1={sx(refLine.y)} x2={sx(refLine.y)} y1={m.t} y2={H - m.b} stroke="var(--rose)" strokeDasharray="4 3" />}
        </svg>
        <DataTable caption={alt} head={['Category', ...groups.map((g) => g.name)]} rows={categories.map((c, i) => [c, ...groups.map((g) => fmt(g.values[i], 3))])} />
      </div>
    )
  }

  const colW = (W - m.l - m.r) / Math.max(1, categories.length)
  const barW = Math.min(46, (colW * 0.72) / groups.length)
  const sy = (v: number) => H - m.b - ((v - v0) / (v1 - v0 || 1)) * (H - m.t - m.b)
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={id + '-t'}>
        <title id={id + '-t'}>{alt}</title>
        {ticks.map((t) => (
          <line key={t} className="gridline" x1={m.l} x2={W - m.r} y1={sy(t)} y2={sy(t)} />
        ))}
        <g className="axis">
          <line x1={m.l} x2={W - m.r} y1={sy(Math.max(0, v0))} y2={sy(Math.max(0, v0))} />
          {ticks.map((t) => (
            <text key={t} x={m.l - 8} y={sy(t) + 3.5} textAnchor="end">
              {fmt(t, Math.abs(t) < 1 ? 2 : 1)}
            </text>
          ))}
          <text x={-(m.t + H - m.b) / 2} y={13} transform="rotate(-90)" textAnchor="middle" fontSize="11">
            {yLabel}
          </text>
        </g>
        {categories.map((c, i) => (
          <g key={c}>
            {groups.map((g, gi) => {
              const v = g.values[i]
              const x = m.l + i * colW + colW / 2 - (groups.length * barW) / 2 + gi * barW
              const eb = errorBars?.[gi]?.[i]
              return (
                <g key={g.name}>
                  <rect x={x} y={sy(Math.max(v, 0))} width={barW - 3} height={Math.abs(sy(v) - sy(0))} fill={g.color ?? SERIES[gi % SERIES.length]} opacity="0.85" rx="3" />
                  {eb && (
                    <g stroke="var(--ink-2)" strokeWidth="1.2">
                      <line x1={x + (barW - 3) / 2} x2={x + (barW - 3) / 2} y1={sy(eb.lo)} y2={sy(eb.hi)} />
                      <line x1={x + 3} x2={x + barW - 6} y1={sy(eb.hi)} y2={sy(eb.hi)} />
                      <line x1={x + 3} x2={x + barW - 6} y1={sy(eb.lo)} y2={sy(eb.lo)} />
                    </g>
                  )}
                </g>
              )
            })}
            <text x={m.l + i * colW + colW / 2} y={H - m.b + 16} textAnchor="middle" fill="var(--ink-2)" fontSize="11">
              {c.length > 16 ? c.slice(0, 15) + '…' : c}
              <title>{c}</title>
            </text>
          </g>
        ))}
        {refLine && (
          <>
            <line x1={m.l} x2={W - m.r} y1={sy(refLine.y)} y2={sy(refLine.y)} stroke="var(--rose)" strokeDasharray="4 3" />
            <text x={W - m.r - 4} y={sy(refLine.y) - 4} textAnchor="end" fill="var(--rose)" fontSize="10" fontFamily="var(--mono)">
              {refLine.label}
            </text>
          </>
        )}
      </svg>
      {groups.length > 1 && (
        <div className="legend" style={{ marginTop: 8 }}>
          {groups.map((g, i) => (
            <span key={g.name}>
              <i style={{ background: g.color ?? SERIES[i % SERIES.length], height: 10, width: 10, borderRadius: 3 }} />
              <span>{g.name}</span>
            </span>
          ))}
        </div>
      )}
      <DataTable caption={alt} head={['Category', ...groups.map((g) => g.name)]} rows={categories.map((c, i) => [c, ...groups.map((g) => fmt(g.values[i], 3))])} />
    </div>
  )
}

/** Scatter plot with optional group colouring and a decision threshold line. */
export function ScatterChart({
  groups,
  xLabel,
  yLabel,
  alt,
  height = 280,
  threshold,
  xDomain,
  yDomain,
  onPick,
  highlight,
}: {
  groups: { name: string; points: { x: number; y: number; id?: string }[]; color?: string; symbol?: 'circle' | 'square' | 'triangle' }[]
  xLabel: string
  yLabel: string
  alt: string
  height?: number
  threshold?: { x?: number; y?: number; label?: string }
  xDomain?: [number, number]
  yDomain?: [number, number]
  onPick?: (id: string) => void
  highlight?: string
}) {
  const id = useId()
  const W = 760
  const H = height
  const m = { l: 58, r: 16, t: 14, b: 40 }
  const all = groups.flatMap((g) => g.points)
  const x0 = xDomain?.[0] ?? Math.min(...all.map((p) => p.x))
  const x1 = xDomain?.[1] ?? Math.max(...all.map((p) => p.x))
  const y0 = yDomain?.[0] ?? Math.min(...all.map((p) => p.y))
  const y1 = yDomain?.[1] ?? Math.max(...all.map((p) => p.y))
  const sx = (v: number) => m.l + ((v - x0) / (x1 - x0 || 1)) * (W - m.l - m.r)
  const sy = (v: number) => H - m.b - ((v - y0) / (y1 - y0 || 1)) * (H - m.t - m.b)
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={id + '-t'}>
        <title id={id + '-t'}>{alt}</title>
        {niceTicks(y0, y1, 5).map((t) => (
          <line key={t} className="gridline" x1={m.l} x2={W - m.r} y1={sy(t)} y2={sy(t)} />
        ))}
        <g className="axis">
          <line x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} />
          <line x1={m.l} x2={m.l} y1={m.t} y2={H - m.b} />
          {niceTicks(x0, x1, 6).map((t) => (
            <text key={t} x={sx(t)} y={H - m.b + 15} textAnchor="middle">
              {fmt(t, 1)}
            </text>
          ))}
          {niceTicks(y0, y1, 5).map((t) => (
            <text key={t} x={m.l - 8} y={sy(t) + 3.5} textAnchor="end">
              {fmt(t, 1)}
            </text>
          ))}
          <text x={(m.l + W - m.r) / 2} y={H - 6} textAnchor="middle" fontSize="11">
            {xLabel}
          </text>
          <text x={-(m.t + H - m.b) / 2} y={13} transform="rotate(-90)" textAnchor="middle" fontSize="11">
            {yLabel}
          </text>
        </g>
        {threshold?.x !== undefined && (
          <>
            <line x1={sx(threshold.x)} x2={sx(threshold.x)} y1={m.t} y2={H - m.b} stroke="var(--rose)" strokeWidth="1.6" strokeDasharray="5 4" />
            <text x={sx(threshold.x) + 5} y={m.t + 12} fill="var(--rose)" fontSize="10.5" fontFamily="var(--mono)">
              {threshold.label ?? 'threshold'}
            </text>
          </>
        )}
        {threshold?.y !== undefined && <line x1={m.l} x2={W - m.r} y1={sy(threshold.y)} y2={sy(threshold.y)} stroke="var(--rose)" strokeWidth="1.6" strokeDasharray="5 4" />}
        {groups.map((g, gi) => {
          const c = g.color ?? SERIES[gi % SERIES.length]
          return (
            <g key={g.name} fill={c}>
              {g.points.map((p, i) => {
                const cx = sx(p.x)
                const cy = sy(p.y)
                const on = highlight && p.id === highlight
                const r = on ? 7 : 4.2
                const common = {
                  opacity: on ? 1 : 0.78,
                  stroke: on ? 'var(--ink)' : 'none',
                  strokeWidth: on ? 1.6 : 0,
                  style: onPick ? { cursor: 'pointer' } : undefined,
                  onClick: onPick && p.id ? () => onPick(p.id!) : undefined,
                }
                if (g.symbol === 'square') return <rect key={i} x={cx - r} y={cy - r} width={r * 2} height={r * 2} rx="1.5" {...common} />
                if (g.symbol === 'triangle') return <polygon key={i} points={`${cx},${cy - r * 1.2} ${cx + r},${cy + r * 0.8} ${cx - r},${cy + r * 0.8}`} {...common} />
                return <circle key={i} cx={cx} cy={cy} r={r} {...common} />
              })}
            </g>
          )
        })}
      </svg>
      <div className="legend" style={{ marginTop: 8 }}>
        {groups.map((g, i) => (
          <span key={g.name}>
            <i style={{ background: g.color ?? SERIES[i % SERIES.length], width: 10, height: 10, borderRadius: g.symbol === 'square' ? 2 : 10 }} />
            <span>
              {g.name} ({g.points.length})
            </span>
          </span>
        ))}
      </div>
      <DataTable caption={alt} head={['Group', xLabel, yLabel]} rows={groups.flatMap((g) => g.points.map((p) => [g.name, fmt(p.x, 2), fmt(p.y, 2)]))} />
    </div>
  )
}

/** A 2x2 confusion matrix with derived performance statistics. */
export function Confusion({ tp, fp, fn, tn }: { tp: number; fp: number; fn: number; tn: number }) {
  const sens = tp + fn ? tp / (tp + fn) : NaN
  const spec = tn + fp ? tn / (tn + fp) : NaN
  const ppv = tp + fp ? tp / (tp + fp) : NaN
  const npv = tn + fn ? tn / (tn + fn) : NaN
  const acc = (tp + tn) / (tp + tn + fp + fn || 1)
  const pct = (v: number) => (Number.isFinite(v) ? (v * 100).toFixed(1) + '%' : '—')
  return (
    <div className="grid g2" style={{ gap: 18, alignItems: 'start' }}>
      <div>
        <div className="confusion" role="img" aria-label={`Confusion matrix: ${tp} true positives, ${fp} false positives, ${fn} false negatives, ${tn} true negatives.`}>
          <div className="h" />
          <div className="h">Has depression</div>
          <div className="h">Does not</div>
          <div className="h" style={{ alignSelf: 'center' }}>
            Test positive
          </div>
          <div style={{ borderColor: 'rgba(121,214,143,0.5)' }}>
            <b>{tp}</b>
            <span className="tiny muted">true positive</span>
          </div>
          <div style={{ borderColor: 'rgba(255,138,122,0.5)' }}>
            <b>{fp}</b>
            <span className="tiny muted">false positive</span>
          </div>
          <div className="h" style={{ alignSelf: 'center' }}>
            Test negative
          </div>
          <div style={{ borderColor: 'rgba(255,138,122,0.5)' }}>
            <b>{fn}</b>
            <span className="tiny muted">false negative</span>
          </div>
          <div style={{ borderColor: 'rgba(121,214,143,0.5)' }}>
            <b>{tn}</b>
            <span className="tiny muted">true negative</span>
          </div>
        </div>
      </div>
      <div className="table-scroll">
        <table className="data">
          <tbody>
            <tr>
              <th scope="row">Sensitivity</th>
              <td className="num">{pct(sens)}</td>
              <td className="tiny muted">of people with depression, correctly flagged</td>
            </tr>
            <tr>
              <th scope="row">Specificity</th>
              <td className="num">{pct(spec)}</td>
              <td className="tiny muted">of people without, correctly cleared</td>
            </tr>
            <tr>
              <th scope="row">Positive predictive value</th>
              <td className="num">{pct(ppv)}</td>
              <td className="tiny muted">of positive tests that are right</td>
            </tr>
            <tr>
              <th scope="row">Negative predictive value</th>
              <td className="num">{pct(npv)}</td>
              <td className="tiny muted">of negative tests that are right</td>
            </tr>
            <tr>
              <th scope="row">Accuracy</th>
              <td className="num">{pct(acc)}</td>
              <td className="tiny muted">all correct / all tested</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** ROC curve from a list of (fpr, tpr) points. */
export function RocCurve({ points, auc, alt, operating }: { points: [number, number][]; auc: number; alt: string; operating?: [number, number] }) {
  const id = useId()
  const S = 260
  const m = 38
  const sx = (v: number) => m + v * (S - m - 10)
  const sy = (v: number) => S - m - v * (S - m - 14)
  return (
    <div className="chart-wrap" style={{ maxWidth: 300 }}>
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-labelledby={id + '-t'}>
        <title id={id + '-t'}>{alt}</title>
        <g className="axis">
          <line x1={m} x2={S - 10} y1={S - m} y2={S - m} />
          <line x1={m} x2={m} y1={14} y2={S - m} />
          {[0, 0.5, 1].map((t) => (
            <text key={'x' + t} x={sx(t)} y={S - m + 14} textAnchor="middle">
              {t}
            </text>
          ))}
          {[0, 0.5, 1].map((t) => (
            <text key={'y' + t} x={m - 6} y={sy(t) + 3.5} textAnchor="end">
              {t}
            </text>
          ))}
          <text x={(m + S) / 2 - 5} y={S - 4} textAnchor="middle" fontSize="10.5">
            False positive rate
          </text>
          <text x={-S / 2} y={11} transform="rotate(-90)" textAnchor="middle" fontSize="10.5">
            True positive rate
          </text>
        </g>
        <line x1={sx(0)} x2={sx(1)} y1={sy(0)} y2={sy(1)} stroke="var(--muted)" strokeDasharray="4 4" strokeWidth="1" />
        <path d={points.map((p, i) => `${i ? 'L' : 'M'}${sx(p[0])},${sy(p[1])}`).join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.2" />
        {operating && <circle cx={sx(operating[0])} cy={sy(operating[1])} r="5" fill="var(--rose)" stroke="var(--ink)" strokeWidth="1.2" />}
        <text x={S - 14} y={S - m - 10} textAnchor="end" fill="var(--accent)" fontSize="11.5" fontFamily="var(--mono)">
          AUC {auc.toFixed(2)}
        </text>
      </svg>
      <DataTable caption={alt} head={['False positive rate', 'True positive rate']} rows={points.map((p) => [fmt(p[0], 3), fmt(p[1], 3)])} />
    </div>
  )
}

/** Overlapping distributions, used to show why group differences do not separate individuals. */
export function DistributionChart({
  dists,
  xLabel,
  alt,
  threshold,
  onThreshold,
  height = 220,
}: {
  dists: { name: string; mean: number; sd: number; color?: string }[]
  xLabel: string
  alt: string
  threshold?: number
  onThreshold?: (v: number) => void
  height?: number
}) {
  const W = 760
  const H = height
  const m = { l: 44, r: 16, t: 12, b: 36 }
  const x0 = Math.min(...dists.map((d) => d.mean - 3.6 * d.sd))
  const x1 = Math.max(...dists.map((d) => d.mean + 3.6 * d.sd))
  const n = 180
  const curves = dists.map((d) => {
    const pts: [number, number][] = []
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n
      pts.push([x, Math.exp(-0.5 * ((x - d.mean) / d.sd) ** 2)])
    }
    return pts
  })
  const sx = (v: number) => m.l + ((v - x0) / (x1 - x0 || 1)) * (W - m.l - m.r)
  const sy = (v: number) => H - m.b - v * (H - m.t - m.b)
  const id = useId()
  return (
    <div className="chart-wrap">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-labelledby={id + '-t'}
        style={onThreshold ? { cursor: 'ew-resize' } : undefined}
        onClick={
          onThreshold
            ? (e) => {
                const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
                const px = ((e.clientX - r.left) / r.width) * W
                onThreshold(x0 + ((px - m.l) / (W - m.l - m.r)) * (x1 - x0))
              }
            : undefined
        }
      >
        <title id={id + '-t'}>{alt}</title>
        <g className="axis">
          <line x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} />
          {niceTicks(x0, x1, 7).map((t) => (
            <text key={t} x={sx(t)} y={H - m.b + 15} textAnchor="middle">
              {fmt(t, 1)}
            </text>
          ))}
          <text x={(m.l + W - m.r) / 2} y={H - 4} textAnchor="middle" fontSize="11">
            {xLabel}
          </text>
        </g>
        {curves.map((pts, i) => {
          const c = dists[i].color ?? SERIES[i % SERIES.length]
          return (
            <g key={dists[i].name}>
              <path d={`${pts.map((p, j) => `${j ? 'L' : 'M'}${sx(p[0])},${sy(p[1])}`).join(' ')} L${sx(x1)},${sy(0)} L${sx(x0)},${sy(0)} Z`} fill={c} opacity="0.18" />
              <path d={pts.map((p, j) => `${j ? 'L' : 'M'}${sx(p[0])},${sy(p[1])}`).join(' ')} fill="none" stroke={c} strokeWidth="2" strokeDasharray={i ? '6 4' : ''} />
            </g>
          )
        })}
        {threshold !== undefined && (
          <>
            <line x1={sx(threshold)} x2={sx(threshold)} y1={m.t} y2={H - m.b} stroke="var(--rose)" strokeWidth="2" />
            <text x={sx(threshold) + 5} y={m.t + 11} fill="var(--rose)" fontSize="10.5" fontFamily="var(--mono)">
              cut-off {fmt(threshold, 2)}
            </text>
          </>
        )}
      </svg>
      <div className="legend" style={{ marginTop: 6 }}>
        {dists.map((d, i) => (
          <span key={d.name}>
            <i style={{ background: d.color ?? SERIES[i % SERIES.length] }} className={i ? 'dash' : ''} />
            <span>
              {d.name}: mean {fmt(d.mean, 2)}, SD {fmt(d.sd, 2)}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

/** Small inline sparkline-style strip, e.g. for a 24 h rhythm. */
export function Strip({ values, color = 'var(--accent)', height = 44, alt }: { values: number[]; color?: string; height?: number; alt: string }) {
  const W = 400
  const min = Math.min(...values)
  const max = Math.max(...values)
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * W},${height - 4 - ((v - min) / (max - min || 1)) * (height - 8)}`)
  return (
    <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={alt} style={{ width: '100%', height: 'auto', display: 'block' }}>
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  )
}

export function ChartFrame({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
  const [open, setOpen] = useState(true)
  return (
    <div>
      <div className="spread" style={{ marginBottom: 6 }}>
        <h4 style={{ margin: 0, fontSize: 14 }}>{title}</h4>
        <button className="btn small ghost" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'Hide' : 'Show'}
        </button>
      </div>
      {open && children}
      {note && open && (
        <p className="tiny muted" style={{ marginTop: 6 }}>
          {note}
        </p>
      )}
    </div>
  )
}
