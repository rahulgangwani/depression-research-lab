/**
 * Inflammation model for the Neuroimmune Laboratory.
 *
 * Follows a peripheral immune challenge through cytokines, CRP, blood–brain
 * communication, microglial activation and tryptophan metabolism, to two
 * downstream readouts: serotonin precursor availability and an NMDA-modulating
 * balance between quinolinic and kynurenic acid.
 *
 * The chain of steps is drawn from reviews (Miller & Raison 2016; Felger &
 * Lotrich 2013; Savitz 2020). The numbers are illustrative: real cytokine
 * concentrations, CRP kinetics and brain metabolite levels are not reproduced,
 * and the mapping from metabolites to "symptoms" is a teaching device only.
 */

export interface ImmuneParams {
  /** Peripheral immune challenge, 0..3 (0 = none, 1 ≈ mild chronic, 3 ≈ cytokine therapy). */
  challenge: number
  /** Adiposity / metabolic contribution to baseline inflammation, 0..2. */
  adiposity: number
  /** Chronic psychological stress contribution, 0..2. */
  stress: number
  /** Blood–brain barrier permeability, 0.5..2. */
  bbb: number
  /** Microglial reactivity ("primed" microglia respond more), 0..2. */
  microgliaPriming: number
  /** IDO enzyme activity multiplier, 0..2. */
  ido: number
  /** Fraction of kynurenine routed down the neuroprotective (kynurenic acid) branch, 0..1. */
  kynurenicShunt: number
  /** Anti-inflammatory treatment effect, 0..1 (e.g. TNF blockade). */
  antiInflammatory: number
}

export const DEFAULT_IMMUNE: ImmuneParams = {
  challenge: 0,
  adiposity: 0.6,
  stress: 0.5,
  bbb: 1,
  microgliaPriming: 1,
  ido: 1,
  kynurenicShunt: 0.55,
  antiInflammatory: 0,
}

export interface ImmuneState {
  il6: number
  tnf: number
  il1b: number
  /** C-reactive protein, mg/L (CRP is produced by the liver in response to IL-6). */
  crp: number
  centralSignal: number
  microglia: number
  /** Fraction of tryptophan diverted down the kynurenine pathway. */
  tryptophanDiversion: number
  kynurenine: number
  quinolinic: number
  kynurenic: number
  /** Serotonin precursor availability relative to baseline. */
  serotoninPrecursor: number
  /** Net NMDA-modulating balance; positive = more excitotoxic-leaning. */
  nmdaBalance: number
  /** Illustrative symptom indices, 0..1. */
  symptoms: { fatigue: number; anhedonia: number; slowing: number; mood: number }
}

/** Steady-state solution; the model is algebraic rather than dynamic. */
export function solveImmune(p: ImmuneParams): ImmuneState {
  const suppress = 1 - 0.75 * p.antiInflammatory
  const drive = (p.challenge + 0.45 * p.adiposity + 0.4 * p.stress) * suppress

  // Cytokines rise with the drive and saturate.
  const il6 = 1.1 + 4.2 * (drive / (0.9 + drive))
  const tnf = 1.4 + 3.0 * (drive / (1.1 + drive))
  const il1b = 0.5 + 2.1 * (drive / (1.3 + drive))

  // CRP follows IL-6 with a steep, roughly exponential relationship, and is
  // strongly influenced by adiposity, which is why BMI confounds CRP studies.
  const crp = Math.max(0.2, 0.35 * Math.exp(0.52 * (il6 - 1.1)) + 0.9 * p.adiposity)

  // Several routes carry the signal inwards: leaky regions, vagal afferents,
  // active transport, and immune-cell trafficking.
  const centralSignal = (0.35 * il6 + 0.3 * tnf + 0.35 * il1b) * 0.22 * p.bbb
  const microglia = Math.min(2.5, centralSignal * p.microgliaPriming * 1.25)

  // IDO/TDO induction diverts tryptophan from serotonin toward kynurenine.
  const tryptophanDiversion = Math.min(0.85, 0.06 + 0.2 * p.ido * centralSignal)
  const kynurenine = tryptophanDiversion * 10
  const kynurenic = kynurenine * p.kynurenicShunt
  const quinolinic = kynurenine * (1 - p.kynurenicShunt) * (0.6 + 0.4 * microglia)
  const serotoninPrecursor = 1 - tryptophanDiversion
  const nmdaBalance = (quinolinic - kynurenic) / 10

  // Illustrative symptom mapping. Inflammation is most consistently linked to
  // fatigue, anhedonia and psychomotor slowing rather than to sadness itself.
  const sat = (x: number) => Math.max(0, Math.min(1, x))
  const symptoms = {
    fatigue: sat(0.08 + 0.42 * centralSignal + 0.2 * microglia * 0.4),
    anhedonia: sat(0.06 + 0.34 * centralSignal + 0.5 * Math.max(0, nmdaBalance) + 0.18 * (1 - serotoninPrecursor)),
    slowing: sat(0.05 + 0.3 * centralSignal + 0.35 * Math.max(0, nmdaBalance)),
    mood: sat(0.05 + 0.18 * centralSignal + 0.3 * (1 - serotoninPrecursor)),
  }

  return { il6, tnf, il1b, crp, centralSignal, microglia, tryptophanDiversion, kynurenine, quinolinic, kynurenic, serotoninPrecursor, nmdaBalance, symptoms }
}

/** Time course after a single large immune challenge, e.g. interferon-α therapy. */
export function challengeTimeCourse(p: ImmuneParams, days = 28): { day: number; il6: number; crp: number; fatigue: number; mood: number }[] {
  const out = []
  for (let day = 0; day <= days; day++) {
    // Acute cytokine spike in hours-to-days, CRP lags, symptoms lag further still:
    // sickness behaviour appears early, depressed mood typically later.
    const acute = p.challenge * Math.exp(-day / 9) * (1 - Math.exp(-day / 0.5))
    const s = solveImmune({ ...p, challenge: acute })
    const moodLag = p.challenge * (1 - Math.exp(-day / 12)) * 0.22
    out.push({ day, il6: s.il6, crp: s.crp, fatigue: s.symptoms.fatigue, mood: Math.min(1, s.symptoms.mood + moodLag) })
  }
  return out
}

/** CRP categories used in the clinical literature. */
export function crpCategory(crp: number): { label: string; tone: 'ok' | 'warn' | 'bad' } {
  if (crp < 1) return { label: 'low (<1 mg/L)', tone: 'ok' }
  if (crp < 3) return { label: 'average (1–3 mg/L)', tone: 'warn' }
  return { label: 'low-grade inflammation (>3 mg/L)', tone: 'bad' }
}
