/**
 * HPA-axis model for the Stress Laboratory.
 *
 * Four coupled compartments — CRH, ACTH, cortisol and glucocorticoid receptor
 * (GR) availability — with negative feedback from cortisol onto CRH and ACTH
 * through GR. Chronic load degrades GR function, which weakens feedback: the
 * "glucocorticoid resistance" idea from Holsboer (2000) and Pariante & Lightman
 * (2008). The equation structure (including GR in the loop) follows the kind of
 * model described by Gupta et al. (2007); the parameters here are chosen so the
 * curves are legible on screen, NOT fitted to human data.
 *
 * Time is in hours. Concentrations are arbitrary units scaled so that a healthy
 * morning cortisol peak is about 1.0.
 */

export interface HpaParams {
  /** Strength of circadian drive onto CRH, 0..2. */
  circadianDrive: number
  /** Tonic limbic (amygdala) drive onto the PVN, 0..2. */
  limbicDrive: number
  /** Hippocampal / prefrontal feedback strength, 0..2. */
  feedbackStrength: number
  /** Baseline GR function, 0..1.2 (lower = glucocorticoid resistance). */
  grFunction: number
  /** How fast chronic exposure degrades GR function, 0..1. */
  grDegradation: number
  /** Adrenal output gain, 0..2. */
  adrenalGain: number
  /** Hour of the circadian cortisol peak (clock hours). */
  peakHour: number
}

export const DEFAULT_HPA: HpaParams = {
  circadianDrive: 1,
  limbicDrive: 1,
  feedbackStrength: 1,
  grFunction: 1,
  grDegradation: 0.25,
  adrenalGain: 1,
  peakHour: 8,
}

export interface HpaState {
  t: number
  crh: number
  acth: number
  cortisol: number
  gr: number
  /** Cumulative exposure above baseline: the model's allostatic-load index. */
  load: number
}

export const INITIAL_HPA: HpaState = { t: 0, crh: 0.3, acth: 0.3, cortisol: 0.3, gr: 1, load: 0 }

export interface Stressor {
  /** Start time in hours. */
  at: number
  /** Duration in hours. */
  duration: number
  /** Magnitude, 0..3. */
  magnitude: number
  label?: string
}

/** Circadian component of CRH drive: a smooth peak near waking with an evening trough. */
export function circadian(hour: number, peakHour: number): number {
  const phase = (((hour - peakHour + 24) % 24) / 24) * Math.PI * 2
  // Asymmetric: steep morning rise, slow evening decline.
  return 0.5 + 0.5 * Math.cos(phase) ** 3
}

function stressAt(t: number, stressors: Stressor[]): number {
  let s = 0
  for (const st of stressors) {
    if (t >= st.at && t <= st.at + st.duration) {
      // Smooth onset and offset over ~6 minutes so the cascade is visible.
      const ramp = Math.min(1, (t - st.at) / 0.1) * Math.min(1, (st.at + st.duration - t) / 0.1 + 0.0001)
      s += st.magnitude * Math.max(0, Math.min(1, ramp))
    }
  }
  return s
}

const TAU = { crh: 0.25, acth: 0.4, cortisol: 1.1, gr: 72 } // hours

/** One Euler step of dt hours. */
export function stepHpa(s: HpaState, p: HpaParams, stressors: Stressor[], dt: number): HpaState {
  const drive = p.circadianDrive * circadian(s.t % 24, p.peakHour) + 0.35 * p.limbicDrive + stressAt(s.t, stressors)

  // Negative feedback acts through GR occupancy, so poor GR function weakens it.
  const grOccupancy = s.cortisol / (0.5 + s.cortisol)
  const feedback = p.feedbackStrength * s.gr * grOccupancy

  const dCrh = (drive / (1 + 1.8 * feedback) - s.crh) / TAU.crh
  const dActh = (s.crh / (1 + 1.1 * feedback) - s.acth) / TAU.acth
  const dCort = (p.adrenalGain * s.acth - s.cortisol) / TAU.cortisol

  // Sustained high cortisol reduces GR function; it recovers slowly when cortisol normalises.
  const excess = Math.max(0, s.cortisol - 0.75)
  const dGr = (-p.grDegradation * excess * s.gr + (p.grFunction - s.gr) * 0.55) / TAU.gr

  const cortisol = Math.max(0, s.cortisol + dt * dCort)
  return {
    t: s.t + dt,
    crh: Math.max(0, s.crh + dt * dCrh),
    acth: Math.max(0, s.acth + dt * dActh),
    cortisol,
    gr: Math.max(0.1, Math.min(1.3, s.gr + dt * dGr)),
    load: s.load + dt * Math.max(0, cortisol - 0.45),
  }
}

export interface HpaRun {
  series: HpaState[]
  /** Peak cortisol reached. */
  peak: number
  /** Hours for cortisol to return within 15% of pre-stress baseline after the last stressor. */
  recoveryHours: number | null
  meanCortisol: number
  finalGr: number
}

/** Run the model over `hours`, sampling every `sample` hours. */
export function runHpa(p: HpaParams, stressors: Stressor[], hours = 48, dt = 0.01, sample = 0.1, start?: HpaState): HpaRun {
  let s = start ?? { ...INITIAL_HPA, gr: p.grFunction }
  const series: HpaState[] = []
  let acc = 0
  let peak = 0
  let total = 0
  let n = 0
  const lastStressEnd = stressors.length ? Math.max(...stressors.map((x) => x.at + x.duration)) : 0
  let baseline = 0
  let recoveryHours: number | null = null
  for (let i = 0; i * dt < hours; i++) {
    const before = s
    s = stepHpa(s, p, stressors, dt)
    if (stressors.length && before.t < stressors[0].at && s.t >= stressors[0].at) baseline = before.cortisol
    peak = Math.max(peak, s.cortisol)
    total += s.cortisol
    n++
    if (recoveryHours === null && s.t > lastStressEnd && baseline > 0 && s.cortisol <= baseline * 1.15) recoveryHours = s.t - lastStressEnd
    acc += dt
    if (acc >= sample - 1e-9) {
      series.push(s)
      acc = 0
    }
  }
  return { series, peak, recoveryHours, meanCortisol: total / Math.max(1, n), finalGr: s.gr }
}

/** Repeated daily stressors, for the chronic-stress experiment. */
export function dailyStressors(days: number, magnitude: number, hourOfDay = 10, duration = 1): Stressor[] {
  return Array.from({ length: days }, (_, d) => ({ at: d * 24 + hourOfDay, duration, magnitude, label: `day ${d + 1}` }))
}

/** A dexamethasone suppression test: a synthetic glucocorticoid given at 23:00. */
export function dstResponse(p: HpaParams, dose = 1): { hour: number; cortisol: number }[] {
  const out: { hour: number; cortisol: number }[] = []
  let s: HpaState = { ...INITIAL_HPA, gr: p.grFunction }
  const dt = 0.01
  for (let i = 0; i * dt < 40; i++) {
    const t = s.t
    // Dexamethasone acts at the pituitary: model it as extra feedback from 23:00 for ~24 h.
    const dexActive = t >= 23 && t < 47 ? dose * Math.exp(-(t - 23) / 16) : 0
    const effective: HpaParams = { ...p, feedbackStrength: p.feedbackStrength + dexActive * 2.6 * p.grFunction }
    s = stepHpa(s, effective, [], dt)
    if (i % 25 === 0 && t >= 20) out.push({ hour: t, cortisol: s.cortisol })
  }
  return out
}
