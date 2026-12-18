/**
 * Pharmacokinetics and receptor occupancy for the Pharmacology Laboratory.
 *
 * A one-compartment model with first-order absorption and elimination, plus a
 * hyperbolic (Hill) relationship between plasma concentration and transporter
 * occupancy. The hyperbola is the important part: because occupancy saturates,
 * the *same* milligram reduction removes far more occupancy at low doses than at
 * high ones. That asymmetry is the argument for hyperbolic tapering
 * (Horowitz & Taylor 2019) and explains the PET occupancy data (Meyer 2004).
 *
 * Half-lives and typical dose ranges are taken from standard pharmacology
 * references and are approximate. Nothing here can be used to plan, adjust or
 * stop anyone's medication: dose changes require a prescribing clinician.
 */

export interface DrugPk {
  id: string
  name: string
  klass: string
  /** Elimination half-life in hours (parent compound). */
  halfLifeH: number
  /** Active metabolite half-life in hours, where relevant. */
  metaboliteHalfLifeH?: number
  /** Absorption half-life in hours. */
  absorptionH: number
  /** Dose (mg) producing 50% transporter occupancy. */
  ec50Mg: number
  /** Hill coefficient for the occupancy curve. */
  hill: number
  doseRange: [number, number]
  usualDose: number
  targets: string
  notes: string
  refs: string[]
}

export const DRUG_PK: DrugPk[] = [
  {
    id: 'citalopram', name: 'Citalopram', klass: 'SSRI', halfLifeH: 35, absorptionH: 2, ec50Mg: 3.5, hill: 1.1, doseRange: [0, 40], usualDose: 20,
    targets: 'Serotonin transporter (SERT)',
    notes: 'PET studies show roughly 80% SERT occupancy at 20 mg; going to 40 mg adds only a few percentage points of occupancy while adding side effects and QT risk.',
    refs: ['meyer2004', 'cipriani2018'],
  },
  {
    id: 'sertraline', name: 'Sertraline', klass: 'SSRI', halfLifeH: 26, absorptionH: 4, ec50Mg: 9, hill: 1.1, doseRange: [0, 200], usualDose: 50,
    targets: 'SERT, weak dopamine transporter activity',
    notes: 'One of the better-tolerated options in the 21-drug network meta-analysis.',
    refs: ['meyer2004', 'cipriani2018'],
  },
  {
    id: 'fluoxetine', name: 'Fluoxetine', klass: 'SSRI', halfLifeH: 96, metaboliteHalfLifeH: 240, absorptionH: 6, ec50Mg: 4, hill: 1.1, doseRange: [0, 60], usualDose: 20,
    targets: 'SERT; active metabolite norfluoxetine',
    notes: 'Its very long half-life means it self-tapers, which is why discontinuation symptoms are much less common with fluoxetine than with short-half-life drugs.',
    refs: ['meyer2004', 'henssler2024'],
  },
  {
    id: 'paroxetine', name: 'Paroxetine', klass: 'SSRI', halfLifeH: 21, absorptionH: 3, ec50Mg: 2.5, hill: 1.2, doseRange: [0, 50], usualDose: 20,
    targets: 'SERT, with anticholinergic activity',
    notes: 'Short half-life and anticholinergic effects make discontinuation symptoms comparatively common.',
    refs: ['meyer2004', 'horowitz2019', 'henssler2024'],
  },
  {
    id: 'venlafaxine', name: 'Venlafaxine', klass: 'SNRI', halfLifeH: 5, metaboliteHalfLifeH: 11, absorptionH: 2, ec50Mg: 12, hill: 1.2, doseRange: [0, 300], usualDose: 150,
    targets: 'SERT at lower doses; norepinephrine transporter added at higher doses',
    notes: 'A genuinely dose-dependent mechanism change: noradrenergic action appears only above roughly 150 mg. Very short half-life; missed doses cause marked discontinuation symptoms.',
    refs: ['cipriani2018', 'henssler2024'],
  },
  {
    id: 'bupropion', name: 'Bupropion', klass: 'NDRI', halfLifeH: 21, absorptionH: 2, ec50Mg: 160, hill: 1.3, doseRange: [0, 450], usualDose: 300,
    targets: 'Norepinephrine and dopamine transporters',
    notes: 'No direct serotonergic action, so sexual side effects and weight gain are less common; lowers seizure threshold at high doses.',
    refs: ['cipriani2018'],
  },
  {
    id: 'mirtazapine', name: 'Mirtazapine', klass: 'Atypical / α2 antagonist', halfLifeH: 26, absorptionH: 2, ec50Mg: 10, hill: 1.2, doseRange: [0, 45], usualDose: 30,
    targets: 'α2 autoreceptors, 5-HT2 and 5-HT3, H1 histamine receptors',
    notes: 'Increases monoamine release by blocking autoreceptors instead of blocking reuptake. Strong H1 blockade causes sedation and appetite increase, which can be useful or unwanted.',
    refs: ['cipriani2018'],
  },
  {
    id: 'amitriptyline', name: 'Amitriptyline', klass: 'Tricyclic', halfLifeH: 20, absorptionH: 3, ec50Mg: 30, hill: 1.2, doseRange: [0, 150], usualDose: 100,
    targets: 'SERT and NET, plus muscarinic, H1 and α1 receptors, and cardiac sodium channels',
    notes: 'Effective but with a narrow safety margin: overdose is dangerous because of sodium-channel blockade in the heart. It also lowers heart rate variability.',
    refs: ['cipriani2018', 'kemp2010'],
  },
  {
    id: 'esketamine', name: 'Esketamine (intranasal)', klass: 'NMDA receptor antagonist', halfLifeH: 7, absorptionH: 0.4, ec50Mg: 40, hill: 1.4, doseRange: [0, 84], usualDose: 56,
    targets: 'NMDA receptor (non-competitive), with downstream AMPA-mediated effects',
    notes: 'Given in a certified setting with monitoring because of dissociation and blood-pressure rises. Occupancy here stands for NMDA receptor blockade, and the antidepressant effect is thought to come from what happens afterwards rather than from the blockade itself.',
    refs: ['popova2019', 'li2010', 'zanos2016'],
  },
]

export const PK_BY_ID: Record<string, DrugPk> = Object.fromEntries(DRUG_PK.map((d) => [d.id, d]))

export interface PkSample {
  hour: number
  /** Plasma concentration in dose-equivalent mg (so it can be fed to the occupancy curve). */
  plasma: number
  occupancy: number
}

/**
 * Simulate repeated dosing. `doses` is a list of {hour, mg}; the model sums
 * one-compartment responses, which is valid because the model is linear in dose.
 */
export function simulatePk(drug: DrugPk, doses: { hour: number; mg: number }[], hours = 336, step = 0.5): PkSample[] {
  const ke = Math.LN2 / drug.halfLifeH
  const ka = Math.LN2 / drug.absorptionH
  const keM = drug.metaboliteHalfLifeH ? Math.LN2 / drug.metaboliteHalfLifeH : 0
  const out: PkSample[] = []
  for (let hour = 0; hour <= hours; hour += step) {
    let plasma = 0
    for (const d of doses) {
      const t = hour - d.hour
      if (t < 0) continue
      // Bateman function for first-order absorption and elimination.
      const parent = ka !== ke ? (d.mg * ka * (Math.exp(-ke * t) - Math.exp(-ka * t))) / (ka - ke) : d.mg * ke * t * Math.exp(-ke * t)
      plasma += parent
      if (keM) plasma += (d.mg * 0.55 * ke * (Math.exp(-keM * t) - Math.exp(-ke * t))) / (ke - keM || 1e-6)
    }
    out.push({ hour, plasma: Math.max(0, plasma), occupancy: occupancyFromDose(drug, Math.max(0, plasma)) })
  }
  return out
}

/** Hill occupancy curve: the hyperbolic relationship between dose and target engagement. */
export function occupancyFromDose(drug: DrugPk, doseEq: number): number {
  if (doseEq <= 0) return 0
  return doseEq ** drug.hill / (drug.ec50Mg ** drug.hill + doseEq ** drug.hill)
}

/** Steady-state occupancy for a once-daily dose, approximated from the average concentration. */
export function steadyStateOccupancy(drug: DrugPk, mgPerDay: number): number {
  // Average concentration at steady state scales with dose / (clearance × interval);
  // expressed in dose-equivalent units it is proportional to the daily dose.
  const accumulation = 1 / (1 - Math.exp(-Math.LN2 * (24 / drug.halfLifeH)))
  return occupancyFromDose(drug, mgPerDay * Math.min(2.5, accumulation) * 0.33)
}

export function occupancyCurve(drug: DrugPk, points = 60): [number, number][] {
  const out: [number, number][] = []
  const max = drug.doseRange[1]
  for (let i = 0; i <= points; i++) {
    const mg = (max * i) / points
    out.push([mg, steadyStateOccupancy(drug, mg) * 100])
  }
  return out
}

export type TaperKind = 'linear' | 'hyperbolic' | 'halving'

/**
 * Build a taper schedule and report the occupancy drop at each step, which is
 * what the learner is meant to compare between linear and hyperbolic tapers.
 */
export function taperSchedule(drug: DrugPk, startMg: number, steps: number, kind: TaperKind): { step: number; mg: number; occupancy: number; dropPoints: number }[] {
  const out: { step: number; mg: number; occupancy: number; dropPoints: number }[] = []
  const startOcc = steadyStateOccupancy(drug, startMg)
  let prevOcc = startOcc
  for (let i = 0; i <= steps; i++) {
    let mg: number
    if (kind === 'linear') {
      mg = startMg * (1 - i / steps)
    } else if (kind === 'halving') {
      mg = i === steps ? 0 : startMg / 2 ** i
    } else {
      // Hyperbolic: equal steps in occupancy, then solve back for the dose.
      const targetOcc = startOcc * (1 - i / steps)
      mg = targetOcc <= 0 ? 0 : inverseOccupancy(drug, targetOcc)
    }
    const occupancy = steadyStateOccupancy(drug, Math.max(0, mg))
    out.push({ step: i, mg: Math.max(0, Number(mg.toFixed(2))), occupancy, dropPoints: (prevOcc - occupancy) * 100 })
    prevOcc = occupancy
  }
  return out
}

/** Invert the steady-state occupancy curve numerically. */
export function inverseOccupancy(drug: DrugPk, occupancy: number): number {
  let lo = 0
  let hi = drug.doseRange[1] * 4
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (steadyStateOccupancy(drug, mid) < occupancy) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/* ---------- Trial outcome comparison ---------- */

export interface TrialOutcome {
  id: string
  label: string
  arm: string
  comparator: string
  /** Response or remission rate, as a proportion. */
  rate: number
  comparatorRate: number
  n: number
  measure: string
  refs: string[]
  caveat: string
}

/**
 * Headline results from trials in the research database, for side-by-side
 * comparison. Rates come from the listed publications; they are NOT directly
 * comparable with one another because the populations, comparators, durations
 * and outcome definitions differ. That incomparability is the teaching point.
 */
export const TRIAL_OUTCOMES: TrialOutcome[] = [
  { id: 'threeD', label: 'iTBS vs 10 Hz rTMS (THREE-D)', arm: 'iTBS', comparator: '10 Hz rTMS', rate: 0.49, comparatorRate: 0.47, n: 414, measure: 'Response (≥50% HRSD-17 reduction), 4–6 weeks', refs: ['blumberger2018'], caveat: 'No sham arm: both groups received active stimulation, so this shows equivalence, not effect over placebo.' },
  { id: 'ketvsect', label: 'Ketamine vs ECT (ELEKT-D)', arm: 'Ketamine', comparator: 'ECT', rate: 0.55, comparatorRate: 0.41, n: 403, measure: 'Response (≥50% QIDS-SR-16 reduction), 3 weeks', refs: ['anand2023'], caveat: 'Open-label, and psychotic depression was excluded, where ECT performs particularly well. More ECT patients withdrew early.' },
  { id: 'esketamine', label: 'Esketamine + oral AD (TRANSFORM-2)', arm: 'Esketamine spray', comparator: 'Placebo spray', rate: 0.69, comparatorRate: 0.52, n: 223, measure: 'Response at day 28; both arms also started a new oral antidepressant', refs: ['popova2019'], caveat: 'Both arms got an active oral drug, so the comparison is add-on benefit. Dissociation makes blinding imperfect.' },
  { id: 'psilo', label: 'Psilocybin 25 mg vs 1 mg (TRD)', arm: '25 mg', comparator: '1 mg', rate: 0.37, comparatorRate: 0.18, n: 233, measure: 'Response at week 3', refs: ['goodwin2022'], caveat: 'No inactive placebo and clear functional unblinding; effects were not clearly sustained to week 12.' },
  { id: 'startd1', label: 'STAR*D step 1 (citalopram)', arm: 'Citalopram', comparator: '—', rate: 0.37, comparatorRate: 0, n: 2876, measure: 'Remission (HRSD-17 ≤ 7)', refs: ['rush2006', 'pigott2023'], caveat: 'No placebo arm. A protocol-faithful reanalysis reported substantially lower cumulative remission across all four steps than the original report.' },
  { id: 'tdcs', label: 'tDCS vs escitalopram (ELECT-TDCS)', arm: 'tDCS', comparator: 'Escitalopram', rate: 0.41, comparatorRate: 0.47, n: 245, measure: 'Response at 10 weeks', refs: ['brunoni2017'], caveat: 'tDCS beat placebo but failed the non-inferiority test against escitalopram.' },
  { id: 'broaden', label: 'Subcallosal cingulate DBS (BROADEN)', arm: 'Active DBS', comparator: 'Sham DBS', rate: 0.2, comparatorRate: 0.17, n: 90, measure: 'Response at 6 months', refs: ['holtzheimer2017'], caveat: 'Stopped early for futility. Many participants improved later during open-label stimulation, which an uncontrolled design cannot attribute to the device.' },
  { id: 'exercise', label: 'Exercise for depression (network MA)', arm: 'Walking/jogging, yoga or strength training', comparator: 'Usual care', rate: 0.45, comparatorRate: 0.3, n: 14170, measure: 'Illustrative response equivalent of a moderate effect size', refs: ['noetel2024'], caveat: 'Pooled across 218 trials of mostly low-quality evidence; blinding is impossible, so expectancy contributes.' },
]
