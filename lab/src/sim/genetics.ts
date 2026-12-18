/**
 * Genetics and gene–environment model for the Genetics Laboratory.
 *
 * Two ideas are made tangible:
 *
 * 1. Polygenic risk. Thousands of variants with tiny effects sum to a
 *    normally distributed score. Even when the score is strongly associated
 *    with depression at population level, the distributions of cases and
 *    non-cases overlap heavily, so it predicts little for an individual
 *    (Wray 2018; Howard 2019; Adams 2025).
 *
 * 2. Liability threshold with gene × environment interaction. Genetic and
 *    environmental liability add (and may interact); a case occurs above a
 *    threshold. Heritability of about 37% (Sullivan 2000) sets how much of the
 *    variance the genetic component gets.
 *
 * Variant effect sizes below are illustrative magnitudes typical of GWAS hits,
 * not the actual effects of named variants.
 */

export interface GeneticsParams {
  /** Polygenic score in standard deviations from the population mean. */
  prsZ: number
  /** Childhood adversity load, 0..4 (ACE-like count). */
  adversity: number
  /** Recent stressful life events, 0..3. */
  recentStress: number
  /** Protective factors (social support, activity, sleep), 0..3. */
  protective: number
  /** Heritability used for the liability decomposition, 0..1. */
  heritability: number
  /** Whether genetic and environmental liability interact multiplicatively. */
  interaction: boolean
}

export const DEFAULT_GENETICS: GeneticsParams = { prsZ: 0, adversity: 0, recentStress: 0, protective: 1, heritability: 0.37, interaction: true }

export interface LiabilityResult {
  geneticLiability: number
  environmentalLiability: number
  interactionTerm: number
  totalLiability: number
  /** Lifetime risk implied by the liability-threshold model, as a proportion. */
  risk: number
  /** Population baseline risk for comparison. */
  baselineRisk: number
}

const BASE_PREVALENCE = 0.2 // lifetime, roughly matching large US surveys

/** Inverse normal CDF (Acklam's approximation), used for the liability threshold. */
function probit(p: number): number {
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239]
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1]
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416]
  const pl = 0.02425
  if (p < pl) {
    const q = Math.sqrt(-2 * Math.log(p))
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  }
  if (p > 1 - pl) return -probit(1 - p)
  const q = p - 0.5
  const r = q * q
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
}

/** Normal CDF. */
function phi(z: number): number {
  // Abramowitz & Stegun 7.1.26 via erf.
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2)
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2)
  return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y)
}

export function liability(p: GeneticsParams): LiabilityResult {
  const threshold = probit(1 - BASE_PREVALENCE)
  // Genetic component scaled so its variance equals the heritability.
  const geneticLiability = p.prsZ * Math.sqrt(p.heritability)
  // Environmental component, in the same standardised units.
  const envRaw = 0.42 * p.adversity + 0.38 * p.recentStress - 0.3 * p.protective
  const environmentalLiability = envRaw * Math.sqrt(1 - p.heritability)
  // Interaction: environmental effects weigh more heavily at high genetic liability.
  const interactionTerm = p.interaction ? 0.18 * geneticLiability * Math.max(0, environmentalLiability) : 0
  const totalLiability = geneticLiability + environmentalLiability + interactionTerm
  return {
    geneticLiability,
    environmentalLiability,
    interactionTerm,
    totalLiability,
    risk: 1 - phi(threshold - totalLiability),
    baselineRisk: BASE_PREVALENCE,
  }
}

/** Risk across the polygenic score range, for plotting, at fixed environment. */
export function riskByPrs(p: GeneticsParams, from = -3, to = 3, steps = 61): [number, number][] {
  const out: [number, number][] = []
  for (let i = 0; i < steps; i++) {
    const z = from + ((to - from) * i) / (steps - 1)
    out.push([z, liability({ ...p, prsZ: z }).risk * 100])
  }
  return out
}

/** Risk across adversity levels at two genetic liabilities: the classic G×E figure. */
export function gxeGrid(p: GeneticsParams): { adversity: number; lowPrs: number; highPrs: number }[] {
  const out = []
  for (let a = 0; a <= 4; a += 0.5) {
    out.push({
      adversity: a,
      lowPrs: liability({ ...p, prsZ: -1.5, adversity: a }).risk * 100,
      highPrs: liability({ ...p, prsZ: 1.5, adversity: a }).risk * 100,
    })
  }
  return out
}

/* ---------- Simulated GWAS ---------- */

export interface Variant {
  /** Illustrative label; not a real rsID. */
  label: string
  chromosome: number
  position: number
  /** -log10(p) */
  logP: number
  /** Odds ratio. */
  or: number
  nearestGene?: string
  real?: boolean
}

/**
 * Generate a Manhattan-plot-style dataset: mostly null variants with a handful of
 * genome-wide significant hits whose odds ratios are small, which is what real
 * depression GWAS results look like.
 */
export function simulateGwas(opts: { nVariants: number; sampleSize: number; seed?: number }): Variant[] {
  let r = (opts.seed ?? 5) >>> 0 || 1
  const rand = () => {
    r ^= r << 13
    r >>>= 0
    r ^= r >>> 17
    r ^= r << 5
    r >>>= 0
    return r / 4294967295
  }
  const out: Variant[] = []
  // Power to detect a given effect grows with sample size, so the number of
  // significant hits grows too: that is the GWAS story of the last decade.
  const detectable = Math.max(0, Math.round(Math.log10(opts.sampleSize / 8000) * 34))
  for (let i = 0; i < opts.nVariants; i++) {
    const chromosome = 1 + Math.floor(rand() * 22)
    const position = rand()
    // Null variants: -log10(p) from a uniform p-value.
    const logP = -Math.log10(Math.max(1e-12, rand()))
    out.push({ label: `v${i}`, chromosome, position, logP, or: 1 + (rand() - 0.5) * 0.02 })
  }
  for (let i = 0; i < detectable; i++) {
    const chromosome = 1 + Math.floor(rand() * 22)
    const or = 1.02 + rand() * 0.05
    const logP = 8 + rand() * (2 + Math.log10(opts.sampleSize / 50000 + 1) * 6)
    out.push({ label: `hit${i}`, chromosome, position: rand(), logP, or, real: true })
  }
  return out
}

export const GWAS_MILESTONES = [
  { year: 2013, n: 18759, hits: 0, note: 'Early PGC analyses found no genome-wide significant loci: the sample was too small for effects this size.' },
  { year: 2018, n: 480359, hits: 44, note: 'Wray et al.: 44 loci.', ref: 'wray2018' },
  { year: 2019, n: 807553, hits: 102, note: 'Howard et al.: 102 variants, with prefrontal expression enrichment.', ref: 'howard2019' },
  { year: 2025, n: 1600000, hits: 697, note: 'Adams et al.: 697 associations in a trans-ancestry analysis.', ref: 'adams2025' },
]

/* ---------- Epigenetics ---------- */

export interface MethylationParams {
  /** Quality of early caregiving, 0 (low) .. 2 (high). */
  caregiving: number
  /** Postnatal days elapsed. */
  days: number
  /** HDAC-inhibitor-like reversal applied in adulthood, 0..1. */
  reversal: number
}

/**
 * Methylation at a glucocorticoid-receptor promoter, following the pattern
 * Weaver et al. (2004) described in rats and McGowan et al. (2009) reported in
 * human post-mortem tissue: low maternal care is associated with more
 * methylation, less GR expression and larger stress responses, and a histone
 * deacetylase inhibitor reversed it in adult rats.
 */
export function methylation(p: MethylationParams): { methylation: number; grExpression: number; stressResponse: number } {
  const established = Math.min(1, p.days / 8)
  const base = 0.62 - 0.26 * p.caregiving
  const meth = Math.max(0.05, Math.min(0.95, base * established * (1 - 0.7 * p.reversal) + 0.1))
  const grExpression = Math.max(0.15, 1.25 - 1.15 * meth)
  const stressResponse = Math.max(0.4, 2.1 - grExpression)
  return { methylation: meth, grExpression, stressResponse }
}
