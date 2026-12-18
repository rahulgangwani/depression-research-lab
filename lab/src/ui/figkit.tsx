/**
 * Small drawing kit shared by the lecture figures. Everything is plain SVG so
 * figures stay sharp at any size, inherit the site's colours and need no
 * runtime libraries.
 */
import type { ReactNode } from 'react'

export const K = {
  ink: 'var(--ink)',
  ink2: 'var(--ink-2)',
  dim: 'var(--muted)',
  faint: 'var(--faint)',
  line: 'var(--line)',
  line2: 'var(--line-2)',
  panel: 'var(--surface-2)',
  panel3: 'var(--surface-3)',
  accent: 'var(--accent)',
  violet: 'var(--violet)',
  amber: 'var(--amber)',
  rose: 'var(--rose)',
  blue: 'var(--blue)',
  green: 'var(--green)',
  orange: 'var(--orange)',
}

export type Tone = 'accent' | 'violet' | 'amber' | 'rose' | 'blue' | 'green' | 'orange' | 'plain'

export const toneColor = (t: Tone) => (t === 'plain' ? K.line2 : K[t])
const toneFill = (t: Tone) => (t === 'plain' ? K.panel : `color-mix(in srgb, ${K[t]} 13%, var(--surface-2))`)

/** Greedy word wrap by an approximate character budget. */
export function wrap(text: string, maxChars: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    if (cur && (cur + ' ' + w).length > maxChars) {
      lines.push(cur)
      cur = w
    } else cur = cur ? cur + ' ' + w : w
  }
  if (cur) lines.push(cur)
  return lines
}

export function Fig({ w = 560, h, label, children }: { w?: number; h: number; label: string; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h + 14}`} role="img" aria-label={label} fontFamily="inherit">
      {children}
    </svg>
  )
}

export function Markers({ id, colors }: { id: string; colors: Partial<Record<Tone | 'dim', string>> }) {
  return (
    <defs>
      {Object.entries(colors).map(([k, c]) => (
        <marker key={k} id={`${id}-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={c} />
        </marker>
      ))}
    </defs>
  )
}

export function Arrow({
  x1,
  y1,
  x2,
  y2,
  m,
  color = K.dim,
  dashed,
  both,
  width = 1.6,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  m: string
  color?: string
  dashed?: boolean
  both?: boolean
  width?: number
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dashed ? '5 4' : undefined}
      markerEnd={`url(#${m})`}
      markerStart={both ? `url(#${m})` : undefined}
    />
  )
}

export function PathArrow({ d, m, color = K.dim, dashed, width = 1.6 }: { d: string; m: string; color?: string; dashed?: boolean; width?: number }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined} markerEnd={`url(#${m})`} />
}

export function Text({
  x,
  y,
  children,
  size = 11,
  color = K.ink,
  anchor = 'start',
  weight,
  italic,
}: {
  x: number
  y: number
  children: ReactNode
  size?: number
  color?: string
  anchor?: 'start' | 'middle' | 'end'
  weight?: number
  italic?: boolean
}) {
  return (
    <text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor} fontWeight={weight} fontStyle={italic ? 'italic' : undefined}>
      {children}
    </text>
  )
}

/** Multi-line text, wrapped to a character budget. Returns nothing extra. */
export function Para({
  x,
  y,
  text,
  chars,
  size = 11,
  color = K.ink2,
  anchor = 'start',
  lh = 1.3,
  weight,
}: {
  x: number
  y: number
  text: string
  chars: number
  size?: number
  color?: string
  anchor?: 'start' | 'middle' | 'end'
  lh?: number
  weight?: number
}) {
  const lines = wrap(text, chars)
  return (
    <text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor} fontWeight={weight}>
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : size * lh}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

/** A rounded box with a bold title and an optional wrapped note, centred. */
export function Box({
  x,
  y,
  w,
  h,
  title,
  note,
  tone = 'plain',
  size = 11.5,
  dashed,
}: {
  x: number
  y: number
  w: number
  h: number
  title: string
  note?: string
  tone?: Tone
  size?: number
  dashed?: boolean
}) {
  const chars = Math.floor(w / (size * 0.54))
  const tLines = wrap(title, chars)
  const nLines = note ? wrap(note, Math.floor(w / (10 * 0.52))) : []
  const lineH = size * 1.25
  const total = tLines.length * lineH + nLines.length * 12.5
  let cy = y + h / 2 - total / 2 + size * 0.9
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={toneFill(tone)} stroke={toneColor(tone)} strokeDasharray={dashed ? '4 3' : undefined} />
      <text x={x + w / 2} textAnchor="middle" fontSize={size} fontWeight={600} fill={K.ink}>
        {tLines.map((l, i) => {
          const el = (
            <tspan key={i} x={x + w / 2} y={cy}>
              {l}
            </tspan>
          )
          cy += lineH
          return el
        })}
      </text>
      {nLines.length > 0 && (
        <text x={x + w / 2} textAnchor="middle" fontSize={10} fill={K.dim}>
          {nLines.map((l, i) => {
            const el = (
              <tspan key={i} x={x + w / 2} y={cy + i * 12.5 - 1}>
                {l}
              </tspan>
            )
            return el
          })}
        </text>
      )}
    </g>
  )
}

/** The dashed footnote strip every figure ends with: what kind of picture this is. */
export function Footnote({ y, text, w = 560 }: { y: number; text: string; w?: number }) {
  const lines = wrap(text, Math.floor((w - 40) / 5.4))
  const h = 12 + lines.length * 13
  return (
    <g>
      <rect x={10} y={y} width={w - 20} height={h} rx={6} fill="none" stroke={K.line} strokeDasharray="3 3" />
      <text fontSize={10} fill={K.dim} textAnchor="middle">
        {lines.map((l, i) => (
          <tspan key={i} x={w / 2} y={y + 16 + i * 13}>
            {l}
          </tspan>
        ))}
      </text>
    </g>
  )
}

/** A small uppercase panel heading. */
export function Heading({ x, y, children, anchor = 'start' }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} fontSize={10} fill={K.dim} textAnchor={anchor} letterSpacing={0.8} fontWeight={600}>
      {children}
    </text>
  )
}

/** Build an SVG path from sampled points. */
export function linePath(pts: [number, number][]) {
  return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
}

/** Standard normal CDF (Abramowitz–Stegun 7.1.26). */
export function phi(z: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2)
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-(z * z) / 2)
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2
}

/** Deterministic pseudo-random numbers, so synthetic figures look the same on every load. */
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
