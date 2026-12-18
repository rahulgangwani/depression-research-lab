import type { Block, Claim, LevelText } from '../data/types'
import { useProgress } from '../app/progress'
import { Callout, Cite, Evidence, SourceTag } from './primitives'
import { Figure } from './diagrams'

/** Inline markup allowed in lesson prose: <em>, <strong>, <code> and <abbr>. */
function Html({ html, as = 'p' }: { html: string; as?: 'p' | 'li' | 'div' }) {
  const Tag = as
  return <Tag dangerouslySetInnerHTML={{ __html: html }} />
}

function ClaimBlock({ claim }: { claim: Claim }) {
  return (
    <div className="claim">
      <div className="claim-meta">
        <Evidence level={claim.evidence} />
        <SourceTag source={claim.source} />
      </div>
      <Html html={claim.text} />
      <Cite ids={claim.refs} />
    </div>
  )
}

function Levels({ title, levels }: { title?: string; levels: LevelText }) {
  const level = useProgress().settings.level
  const order: (keyof LevelText)[] = ['intuitive', 'scientific', 'advanced']
  const labels: Record<keyof LevelText, string> = { intuitive: 'Plain', scientific: 'Scientific', advanced: 'Advanced' }
  return (
    <div className="levels">
      <div className="levels-head">
        <span className="levels-title">{title ?? 'Three ways to say this'}</span>
        <span className="tiny muted">showing: {labels[level]}</span>
      </div>
      <Html html={levels[level]} />
      <details className="levels-all">
        <summary>See the other two levels</summary>
        {order
          .filter((k) => k !== level)
          .map((k) => (
            <div key={k} className="levels-other">
              <h5>{labels[k]}</h5>
              <Html html={levels[k]} />
            </div>
          ))}
      </details>
    </div>
  )
}

function Hypotheses({ items }: { items: Extract<Block, { kind: 'hypotheses' }>['items'] }) {
  return (
    <div className="hypotheses">
      {items.map((h) => (
        <div className="hypothesis" key={h.name}>
          <div className="spread">
            <h5>{h.name}</h5>
            <Evidence level={h.evidence} compact />
          </div>
          <Html html={h.idea} />
          <dl>
            <dt>Support</dt>
            <dd dangerouslySetInnerHTML={{ __html: h.support }} />
            <dt>Against</dt>
            <dd dangerouslySetInnerHTML={{ __html: h.against }} />
          </dl>
        </div>
      ))}
    </div>
  )
}

function Table({ head, rows, caption }: { head: string[]; rows: string[][]; caption?: string }) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        {caption && <caption>{caption}</caption>}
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
              {r.map((c, j) =>
                j === 0 ? (
                  <th key={j} scope="row" dangerouslySetInnerHTML={{ __html: c }} />
                ) : (
                  <td key={j} dangerouslySetInnerHTML={{ __html: c }} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'p':
            return <Html key={i} html={b.html} />
          case 'levels':
            return <Levels key={i} title={b.title} levels={b.levels} />
          case 'claim':
            return <ClaimBlock key={i} claim={b.claim} />
          case 'callout':
            return (
              <Callout key={i} tone={b.tone} title={b.title}>
                <span dangerouslySetInnerHTML={{ __html: b.html }} />
              </Callout>
            )
          case 'list':
            return b.ordered ? (
              <ol key={i}>
                {b.items.map((it, j) => (
                  <Html key={j} as="li" html={it} />
                ))}
              </ol>
            ) : (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <Html key={j} as="li" html={it} />
                ))}
              </ul>
            )
          case 'figure':
            return <Figure key={i} name={b.figure} caption={b.caption} />
          case 'table':
            return <Table key={i} head={b.head} rows={b.rows} caption={b.caption} />
          case 'hypotheses':
            return <Hypotheses key={i} items={b.items} />
        }
      })}
    </div>
  )
}
