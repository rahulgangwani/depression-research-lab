/**
 * Hand-built SVG figures. Each one is drawn from the mechanism it depicts
 * rather than traced from a published figure, and each can be rendered with or
 * without its text labels — the unlabelled form is what diagram-labelling quiz
 * questions put pins on.
 */

import { AdversityKindling, ConnectivityFigure, CoursePatterns, DsmCriteria, KetamineMechanism, NeurogenesisDispute, RegionsEvidence, StressSpines } from './figures/foundations'
import { CrpDistribution, EpigeneticMarks, GwasGrowth, Immunometabolic, TwoProcess } from './figures/systems'
import { AnhedoniaRpe, BiomarkerEffects, CognitiveLoop, DesignVsEffect, OptimismGap, PpvIcons, PreventionTiers } from './figures/mind'
import { DrugPlacebo, EctDbs, InteractingMechanisms, OccupancyCurve, PsilocybinTrial, StimulationDepth, TherapyMap, ThresholdAndSex, TrdPathway } from './figures/treatment'

const C = {
  stroke: 'var(--line)',
  text: 'var(--ink)',
  dim: 'var(--ink-dim)',
  accent: 'var(--accent)',
  warn: 'var(--warn)',
  violet: 'var(--violet)',
  panel: 'var(--surface-2)',
}

function Arrow({ id, color }: { id: string; color: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill={color} />
    </marker>
  )
}

/* ---------------- HPA axis ---------------- */

function HpaAxis({ labels }: { labels: boolean }) {
  const boxes = [
    { y: 24, h: 52, title: 'Hypothalamus', note: 'releases CRH' },
    { y: 134, h: 52, title: 'Anterior pituitary', note: 'releases ACTH' },
    { y: 251, h: 52, title: 'Adrenal cortex', note: 'releases cortisol' },
  ]
  return (
    <svg viewBox="0 0 400 420" role="img" aria-label="The hypothalamic–pituitary–adrenal axis: hypothalamus releases CRH to the pituitary, which releases ACTH to the adrenal cortex, which releases cortisol; cortisol feeds back negatively on both the pituitary and the hypothalamus.">
      <defs>
        <Arrow id="hpa-a" color="var(--accent)" />
        <Arrow id="hpa-f" color="var(--warn)" />
      </defs>
      {boxes.map((b, i) => (
        <g key={i}>
          <rect x={120} y={b.y} width={160} height={b.h} rx={10} fill={C.panel} stroke={C.stroke} />
          {labels && (
            <>
              <text x={200} y={b.y + 22} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="600">
                {b.title}
              </text>
              <text x={200} y={b.y + 39} textAnchor="middle" fill={C.dim} fontSize="11">
                {b.note}
              </text>
            </>
          )}
        </g>
      ))}

      {/* descending arrows */}
      <line x1={200} y1={76} x2={200} y2={130} stroke={C.accent} strokeWidth="2" markerEnd="url(#hpa-a)" />
      <line x1={200} y1={186} x2={200} y2={247} stroke={C.accent} strokeWidth="2" markerEnd="url(#hpa-a)" />

      {/* cortisol output */}
      <line x1={280} y1={277} x2={344} y2={277} stroke={C.accent} strokeWidth="2" markerEnd="url(#hpa-a)" />
      {labels && (
        <text x={312} y={266} textAnchor="middle" fill={C.dim} fontSize="10">
          to body
        </text>
      )}

      {/* negative feedback */}
      <path d="M 120 277 L 64 277 L 64 160 L 116 160" fill="none" stroke={C.warn} strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#hpa-f)" />
      <path d="M 64 200 L 64 50 L 116 50" fill="none" stroke={C.warn} strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#hpa-f)" />
      {labels && (
        <text x={56} y={360} fill={C.warn} fontSize="11">
          negative feedback
        </text>
      )}

      <rect x={24} y={378} width={352} height={30} rx={6} fill="none" stroke={C.stroke} strokeDasharray="3 3" />
      <text x={200} y={397} textAnchor="middle" fill={C.dim} fontSize="10.5">
        Schematic. Timing, pulsatility and tissue-level regulation are omitted.
      </text>
    </svg>
  )
}

/* ---------------- Serotonin synapse ---------------- */

function SerotoninPathway({ labels }: { labels: boolean }) {
  const vesicles = [
    [92, 86],
    [118, 70],
    [140, 92],
    [108, 108],
  ]
  const cleftDots = [
    [150, 150],
    [182, 158],
    [214, 148],
    [246, 160],
    [120, 160],
  ]
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="A serotonergic synapse: vesicles release serotonin into the cleft, where it binds postsynaptic receptors, is taken back up by the serotonin transporter, and is degraded by monoamine oxidase; presynaptic autoreceptors inhibit further release.">
      <defs>
        <Arrow id="ser-a" color="var(--accent)" />
        <Arrow id="ser-i" color="var(--warn)" />
      </defs>

      {/* presynaptic terminal */}
      <path d="M 40 30 Q 40 20 54 20 L 250 20 Q 268 20 268 42 L 268 120 Q 268 136 248 136 L 60 136 Q 40 136 40 118 Z" fill={C.panel} stroke={C.stroke} />
      {vesicles.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={11} fill="none" stroke={C.accent} strokeWidth="1.5" />
      ))}
      {vesicles.map(([x, y], i) => (
        <circle key={'d' + i} cx={x} cy={y} r={3} fill={C.accent} />
      ))}

      {/* cleft */}
      <rect x={40} y={136} width={320} height={42} fill="none" stroke="none" />
      {cleftDots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4} fill={C.accent} />
      ))}

      {/* postsynaptic cell */}
      <path d="M 40 178 L 360 178 Q 376 178 376 196 L 376 272 Q 376 288 358 288 L 58 288 Q 40 288 40 270 Z" fill={C.panel} stroke={C.stroke} />
      {[170, 215, 260].map((x) => (
        <g key={x}>
          <rect x={x - 16} y={168} width={32} height={20} rx={6} fill="var(--bg)" stroke={C.violet} strokeWidth="1.6" />
        </g>
      ))}

      {/* transporter */}
      <rect x={96} y={126} width={30} height={22} rx={6} fill="var(--bg)" stroke={C.warn} strokeWidth="1.8" />
      <path d="M 120 162 Q 108 152 111 148" fill="none" stroke={C.warn} strokeWidth="2" markerEnd="url(#ser-i)" />

      {/* autoreceptor */}
      <rect x={228} y={126} width={28} height={22} rx={6} fill="var(--bg)" stroke={C.accent} strokeWidth="1.6" />

      {/* MAO */}
      <circle cx={318} cy={96} r={18} fill="none" stroke={C.dim} strokeWidth="1.5" />

      {labels && (
        <>
          <text x={54} y={40} fill={C.text} fontSize="12" fontWeight="600">
            Presynaptic terminal
          </text>
          <text x={160} y={62} fill={C.dim} fontSize="11">
            vesicular 5-HT
          </text>
          <text x={92} y={118} fill={C.warn} fontSize="10.5" textAnchor="middle">
            SERT
          </text>
          <text x={242} y={118} fill={C.accent} fontSize="10.5" textAnchor="middle">
            5-HT1A auto
          </text>
          <text x={318} y={128} fill={C.dim} fontSize="10.5" textAnchor="middle">
            MAO-A
          </text>
          <text x={215} y={213} fill={C.violet} fontSize="11" textAnchor="middle">
            postsynaptic receptors
          </text>
          <text x={58} y={238} fill={C.text} fontSize="12" fontWeight="600">
            Postsynaptic neuron
          </text>
          <text x={58} y={256} fill={C.dim} fontSize="10.5">
            downstream signalling, gene expression, plasticity
          </text>
        </>
      )}
    </svg>
  )
}

/* ---------------- Kynurenine pathway ---------------- */

function KynureninePathway({ labels }: { labels: boolean }) {
  const node = (x: number, y: number, w: number, label: string, sub?: string, tone = C.stroke) => (
    <g key={label}>
      <rect x={x} y={y} width={w} height={44} rx={9} fill={C.panel} stroke={tone} strokeWidth="1.4" />
      {labels && (
        <>
          <text x={x + w / 2} y={y + (sub ? 20 : 27)} textAnchor="middle" fill={C.text} fontSize="12" fontWeight="600">
            {label}
          </text>
          {sub && (
            <text x={x + w / 2} y={y + 35} textAnchor="middle" fill={C.dim} fontSize="10">
              {sub}
            </text>
          )}
        </>
      )}
    </g>
  )
  return (
    <svg viewBox="0 0 460 300" role="img" aria-label="The kynurenine pathway: tryptophan is diverted by IDO, induced by inflammatory cytokines, to kynurenine, which branches to neurotoxic quinolinic acid via microglia or to neuroprotective kynurenic acid via astrocytes.">
      <defs>
        <Arrow id="kyn-a" color="var(--accent)" />
        <Arrow id="kyn-w" color="var(--warn)" />
      </defs>

      {node(24, 24, 120, 'Tryptophan', 'dietary amino acid')}
      {node(24, 130, 120, 'Serotonin', 'minor fraction', C.accent)}
      {node(200, 24, 120, 'Kynurenine', 'crosses into brain')}
      {node(320, 118, 120, 'Kynurenic acid', 'astrocytes · NMDA antagonist', C.accent)}
      {node(320, 212, 120, 'Quinolinic acid', 'microglia · NMDA agonist', C.warn)}

      {/* tryptophan to serotonin */}
      <line x1={84} y1={68} x2={84} y2={126} stroke={C.accent} strokeWidth="2" markerEnd="url(#kyn-a)" />
      {/* tryptophan to kynurenine */}
      <line x1={144} y1={46} x2={196} y2={46} stroke={C.warn} strokeWidth="2.4" markerEnd="url(#kyn-w)" />
      {/* kynurenine branches */}
      <path d="M 300 56 Q 350 70 364 114" fill="none" stroke={C.accent} strokeWidth="2" markerEnd="url(#kyn-a)" />
      <path d="M 300 60 Q 330 150 358 208" fill="none" stroke={C.warn} strokeWidth="2" markerEnd="url(#kyn-w)" />

      {/* cytokine input */}
      <circle cx={170} cy={120} r={24} fill="none" stroke={C.warn} strokeWidth="1.5" strokeDasharray="4 3" />
      <path d="M 170 96 L 170 60" fill="none" stroke={C.warn} strokeWidth="2" markerEnd="url(#kyn-w)" />

      {labels && (
        <>
          <text x={170} y={122} textAnchor="middle" fill={C.warn} fontSize="10.5">
            IL-6
          </text>
          <text x={170} y={134} textAnchor="middle" fill={C.warn} fontSize="10.5">
            TNF-α
          </text>
          <text x={170} y={40} textAnchor="middle" fill={C.warn} fontSize="10.5">
            IDO
          </text>
          <text x={240} y={286} fill={C.dim} fontSize="10.5">
            The branch ratio, not the total, is what the hypothesis turns on.
          </text>
        </>
      )}
    </svg>
  )
}

/* ---------------- Public ---------------- */

const DIAGRAMS: Record<string, (p: { labels: boolean }) => React.ReactElement> = {
  'hpa-axis': HpaAxis,
  'serotonin-pathway': SerotoninPathway,
  'kynurenine-pathway': KynureninePathway,
  // Lecture figures: drawn once, with labels always shown.
  'dsm-criteria': DsmCriteria,
  'course-patterns': CoursePatterns,
  'regions-evidence': RegionsEvidence,
  connectivity: ConnectivityFigure,
  'ketamine-mechanism': KetamineMechanism,
  'stress-spines': StressSpines,
  'neurogenesis-dispute': NeurogenesisDispute,
  'adversity-kindling': AdversityKindling,
  'crp-distribution': CrpDistribution,
  'gwas-growth': GwasGrowth,
  'two-process': TwoProcess,
  immunometabolic: Immunometabolic,
  'epigenetic-marks': EpigeneticMarks,
  'cognitive-loop': CognitiveLoop,
  'anhedonia-rpe': AnhedoniaRpe,
  'ppv-icons': PpvIcons,
  'biomarker-effects': BiomarkerEffects,
  'optimism-gap': OptimismGap,
  'prevention-tiers': PreventionTiers,
  'design-vs-effect': DesignVsEffect,
  'drug-placebo': DrugPlacebo,
  'occupancy-curve': OccupancyCurve,
  'stimulation-depth': StimulationDepth,
  'ect-dbs': EctDbs,
  'therapy-map': TherapyMap,
  'psilocybin-trial': PsilocybinTrial,
  'interacting-mechanisms': InteractingMechanisms,
  'threshold-and-sex': ThresholdAndSex,
  'trd-pathway': TrdPathway,
}

export function Figure({ name, caption }: { name: string; caption?: string }) {
  const D = DIAGRAMS[name]
  if (!D) return null
  return (
    <figure className="figure">
      <div className="figure-svg">
        <D labels />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

/** The unlabelled form, for diagram-labelling questions. */
export function QuizDiagram({ name }: { name: string }) {
  const D = DIAGRAMS[name]
  if (!D) return <p className="muted small">Diagram unavailable.</p>
  return <D labels={false} />
}

export const DIAGRAM_NAMES = Object.keys(DIAGRAMS)
