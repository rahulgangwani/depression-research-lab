/**
 * Synthetic cohort for the Biomarker Laboratory.
 *
 * EVERY VALUE HERE IS GENERATED. No real person's data is used anywhere in this
 * site. The generator draws each marker from distributions whose group means and
 * overlaps are set to resemble the *effect sizes* reported in the literature,
 * which is the pedagogical point: effects that are highly significant in a large
 * study still overlap almost completely between individuals.
 *
 * Effect-size anchors (group means, not individual predictions):
 *  - hippocampal volume: Cohen's d ≈ −0.14 in ENIGMA (Schmaal 2016)
 *  - CRP: about a quarter of patients above 3 mg/L (Osimo 2019); IL-6 and TNF
 *    elevated with small-to-moderate effects (Dowlati 2010)
 *  - cortisol: elevated on average, heterogeneous (Stetler & Miller 2011)
 *  - HRV: lower in depression (Kemp 2010)
 *  - serum BDNF: lower, with shrinking effect sizes and publication bias (Molendijk 2014)
 */

export interface MarkerDef {
  id: string
  name: string
  unit: string
  /** Control mean and SD. */
  mean: number
  sd: number
  /** Standardised mean difference in the depressed group (positive = higher). */
  d: number
  kind: 'inflammatory' | 'hormonal' | 'metabolic' | 'neuroimaging' | 'electrophysiological' | 'autonomic' | 'digital' | 'molecular' | 'clinical'
  /** What is physically being measured. */
  measures: string
  mechanism: string
  evidence: string
  limitation: string
  refs: string[]
  /** Log-normal markers (skewed, like CRP) are generated differently. */
  logNormal?: boolean
  dp: number
}

export const MARKERS: MarkerDef[] = [
  {
    id: 'crp', name: 'C-reactive protein', unit: 'mg/L', mean: 1.6, sd: 1.9, d: 0.35, kind: 'inflammatory', logNormal: true, dp: 2,
    measures: 'An acute-phase protein made by the liver, mostly in response to interleukin-6.',
    mechanism: 'A downstream summary of systemic inflammatory signalling; also raised by adiposity, smoking, infection and injury.',
    evidence: 'Meta-analysis found about a quarter of people with depression above 3 mg/L, versus a smaller share of controls; high CRP predicted benefit from TNF blockade in one trial.',
    limitation: 'Not specific to depression at all. Strongly confounded by BMI, and a single reading fluctuates with any infection.',
    refs: ['osimo2019', 'raison2013', 'milaneschi2019'],
  },
  {
    id: 'il6', name: 'Interleukin-6', unit: 'pg/mL', mean: 1.5, sd: 1.1, d: 0.4, kind: 'inflammatory', logNormal: true, dp: 2,
    measures: 'A circulating cytokine released by immune and fat cells.',
    mechanism: 'Signals to the brain through several routes and drives CRP production; childhood IL-6 predicted later depression in a birth cohort.',
    evidence: 'Elevated in case-control meta-analysis (Dowlati 2010) and prospectively associated with later depression (Khandaker 2014).',
    limitation: 'Short half-life, diurnal variation, and group differences far smaller than between-person variation.',
    refs: ['dowlati2010', 'khandaker2014'],
  },
  {
    id: 'tnf', name: 'Tumour necrosis factor α', unit: 'pg/mL', mean: 1.2, sd: 0.8, d: 0.33, kind: 'inflammatory', logNormal: true, dp: 2,
    measures: 'A pro-inflammatory cytokine.',
    mechanism: 'Affects monoamine metabolism and glutamate handling; the target of infliximab in a depression trial.',
    evidence: 'Elevated at group level in meta-analysis.',
    limitation: 'Assay methods differ widely between laboratories, making absolute values hard to compare.',
    refs: ['dowlati2010', 'raison2013'],
  },
  {
    id: 'cortisolAwakening', name: 'Cortisol awakening response', unit: 'nmol/L increase', mean: 9.0, sd: 5.2, d: 0.3, kind: 'hormonal', dp: 1,
    measures: 'The rise in salivary cortisol over the 30–45 minutes after waking.',
    mechanism: 'Reflects HPA-axis reactivity and glucocorticoid feedback sensitivity.',
    evidence: 'Elevated on average in depression, with larger effects in melancholic presentations; meta-analysis found substantial heterogeneity.',
    limitation: 'Highly sensitive to the exact waking time, adherence to the sampling protocol, smoking and the previous night\'s sleep.',
    refs: ['stetler2011', 'lamers2013', 'pariante2008'],
  },
  {
    id: 'hippocampus', name: 'Hippocampal volume', unit: 'cm³ (both sides)', mean: 8.2, sd: 0.85, d: -0.14, kind: 'neuroimaging', dp: 2,
    measures: 'Volume of the hippocampus segmented from a structural MRI scan.',
    mechanism: 'Chronic glucocorticoid exposure causes dendritic atrophy in animals; recurrent illness is associated with smaller volumes.',
    evidence: 'ENIGMA pooled 1,728 patients and 7,199 controls and found a reliable but very small difference, concentrated in recurrent and early-onset cases.',
    limitation: 'The group difference is about one-seventh of a standard deviation. Distributions overlap almost entirely: it cannot classify an individual.',
    refs: ['schmaal2016', 'videbech2004'],
  },
  {
    id: 'hrv', name: 'Heart rate variability (RMSSD)', unit: 'ms', mean: 38, sd: 15, d: -0.38, kind: 'autonomic', dp: 1,
    measures: 'Beat-to-beat variation in heart rate, a proxy for parasympathetic (vagal) tone.',
    mechanism: 'Prefrontal and cingulate regions influence autonomic outflow; reduced variability reflects shifted autonomic balance.',
    evidence: 'Meta-analysis found lower HRV in depression; tricyclics lower it further.',
    limitation: 'Changes with age, fitness, breathing, posture, caffeine and medication: easy to confound.',
    refs: ['kemp2010'],
  },
  {
    id: 'bdnf', name: 'Serum BDNF', unit: 'ng/mL', mean: 22, sd: 7.5, d: -0.3, kind: 'molecular', dp: 1,
    measures: 'Brain-derived neurotrophic factor in serum, most of which comes from platelets.',
    mechanism: 'Proposed peripheral index of neurotrophic signalling.',
    evidence: 'Meta-analysis of 179 associations found lower levels in depression that rose with treatment.',
    limitation: 'Effect sizes shrank in later and larger studies with evidence of publication bias, and the link between serum and brain BDNF is unclear.',
    refs: ['molendijk2014'],
  },
  {
    id: 'remLatency', name: 'REM sleep latency', unit: 'min', mean: 78, sd: 24, d: -0.45, kind: 'electrophysiological', dp: 0,
    measures: 'Minutes from sleep onset to the first REM period on polysomnography.',
    mechanism: 'Related to the balance of cholinergic and monoaminergic activity during sleep and to circadian phase.',
    evidence: 'Shortened REM latency is a long-standing finding in depression, especially melancholic depression.',
    limitation: 'Not specific: also seen in narcolepsy, after alcohol withdrawal, and with some medications. Antidepressants suppress REM.',
    refs: ['wu1990', 'baglioni2011'],
  },
  {
    id: 'frontalAlpha', name: 'Frontal alpha asymmetry', unit: 'ln(µV²) R−L', mean: 0.02, sd: 0.3, d: -0.2, kind: 'electrophysiological', dp: 3,
    measures: 'Difference in resting EEG alpha power between right and left frontal electrodes.',
    mechanism: 'Proposed to index relative left-frontal hypoactivity and reduced approach motivation.',
    evidence: 'Widely studied; meta-analysis of EEG predictors of treatment response found modest pooled accuracy and strong publication bias.',
    limitation: 'Poor test–retest reliability and dependence on the reference electrode; not clinically validated.',
    refs: ['widge2019', 'wu2020'],
  },
  {
    id: 'insulinResistance', name: 'Triglyceride : HDL ratio', unit: 'ratio', mean: 2.1, sd: 1.1, d: 0.3, kind: 'metabolic', logNormal: true, dp: 2,
    measures: 'A blood-lipid proxy for insulin resistance.',
    mechanism: 'Metabolic and inflammatory pathways overlap with those implicated in atypical depression.',
    evidence: 'Higher values predicted incident MDD over nine years in a Dutch cohort.',
    limitation: 'Observational; heavily influenced by diet, activity and medication.',
    refs: ['watson2021', 'milaneschi2019'],
  },
  {
    id: 'activity', name: 'Daily step count (wearable)', unit: 'steps/day', mean: 7400, sd: 2600, d: -0.5, kind: 'digital', dp: 0,
    measures: 'Steps recorded by an accelerometer, averaged over two weeks.',
    mechanism: 'Captures psychomotor activity and behavioural withdrawal.',
    evidence: 'Low and irregular movement correlates with symptom severity in digital-phenotyping studies; activity also prospectively predicts depression risk.',
    limitation: 'Confounded by occupation, disability and season; devices differ. Cannot distinguish depression from any other cause of inactivity.',
    refs: ['saeb2015', 'schuch2018'],
  },
  {
    id: 'sleepRegularity', name: 'Sleep timing irregularity', unit: 'h SD of mid-sleep', mean: 0.7, sd: 0.4, d: 0.45, kind: 'digital', logNormal: true, dp: 2,
    measures: 'Standard deviation of mid-sleep time across two weeks.',
    mechanism: 'Reflects circadian misalignment and disrupted routine.',
    evidence: 'Irregular sleep timing is associated with depressive symptoms in cohort studies.',
    limitation: 'Shift work and caring responsibilities produce the same pattern without depression.',
    refs: ['baglioni2011', 'saeb2015'],
  },
]

export const MARKER_BY_ID: Record<string, MarkerDef> = Object.fromEntries(MARKERS.map((m) => [m.id, m]))

export interface Participant {
  id: string
  /** Generated label: this is a simulated participant, not a patient. */
  group: 'depressed' | 'control'
  /** Severity score (PHQ-9-like, 0–27), generated. */
  severity: number
  age: number
  bmi: number
  values: Record<string, number>
  /** Hidden subtype used by the generator, revealed in the lab's "reveal" mode. */
  subtype: 'inflammatory-metabolic' | 'melancholic-hpa' | 'neither' | 'control'
}

function gaussian(rand: () => number): number {
  let u = 0
  let v = 0
  while (u === 0) u = rand()
  while (v === 0) v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function rng(seed: number) {
  let r = seed >>> 0 || 1
  return () => {
    r ^= r << 13
    r >>>= 0
    r ^= r >>> 17
    r ^= r << 5
    r >>>= 0
    return r / 4294967295
  }
}

/**
 * Generate a synthetic cohort.
 *
 * Subtypes matter: in the generator, inflammatory markers are elevated only in
 * the inflammatory-metabolic subgroup and cortisol only in the melancholic
 * subgroup, so the whole-group average difference is diluted. That dilution is
 * the lesson of Lamers et al. (2013) and the infliximab trial.
 */
export function generateCohort(opts: { nDepressed: number; nControl: number; seed?: number }): Participant[] {
  const rand = rng(opts.seed ?? 42)
  const out: Participant[] = []
  const make = (group: 'depressed' | 'control', i: number): Participant => {
    const subtype: Participant['subtype'] =
      group === 'control' ? 'control' : rand() < 0.3 ? 'inflammatory-metabolic' : rand() < 0.45 ? 'melancholic-hpa' : 'neither'
    const age = Math.round(Math.max(18, Math.min(80, 42 + gaussian(rand) * 14)))
    const bmi = Math.max(17, Math.min(45, (subtype === 'inflammatory-metabolic' ? 30 : 26) + gaussian(rand) * 4.5))
    const severity = group === 'depressed' ? Math.round(Math.max(10, Math.min(27, 17 + gaussian(rand) * 4))) : Math.round(Math.max(0, Math.min(9, 3 + gaussian(rand) * 2.4)))
    const values: Record<string, number> = {}
    for (const m of MARKERS) {
      // Subtype-specific effects, plus a small whole-group effect for markers
      // (like activity) that track severity regardless of biology.
      let d = 0
      if (group === 'depressed') {
        if (m.kind === 'inflammatory' || m.id === 'insulinResistance') d = subtype === 'inflammatory-metabolic' ? m.d * 2.6 : m.d * 0.12
        else if (m.id === 'cortisolAwakening' || m.id === 'remLatency') d = subtype === 'melancholic-hpa' ? m.d * 2.4 : m.d * 0.15
        else d = m.d
      }
      // Adiposity raises inflammatory markers in everyone, which is the confound.
      const bmiEffect = m.kind === 'inflammatory' || m.id === 'insulinResistance' ? ((bmi - 26) / 4.5) * 0.45 : 0
      const z = gaussian(rand) + d + bmiEffect
      let v: number
      if (m.logNormal) {
        const sigma = Math.sqrt(Math.log(1 + (m.sd / m.mean) ** 2))
        const mu = Math.log(m.mean) - sigma ** 2 / 2
        v = Math.exp(mu + sigma * z)
      } else {
        v = m.mean + m.sd * z
      }
      values[m.id] = Math.max(0, Number(v.toFixed(m.dp)))
    }
    return { id: `${group === 'depressed' ? 'D' : 'C'}${String(i + 1).padStart(3, '0')}`, group, severity, age, bmi: Number(bmi.toFixed(1)), values, subtype }
  }
  for (let i = 0; i < opts.nDepressed; i++) out.push(make('depressed', i))
  for (let i = 0; i < opts.nControl; i++) out.push(make('control', i))
  return out
}

/* ---------- Classification ---------- */

export interface ModelResult {
  /** Score per participant. */
  scores: { id: string; score: number; group: 'depressed' | 'control' }[]
  roc: [number, number][]
  auc: number
  /** Confusion matrix at the chosen threshold. */
  tp: number
  fp: number
  fn: number
  tn: number
  threshold: number
}

/** Standardise each marker within the cohort and sum the chosen ones (signed by their expected direction). */
export function scoreCohort(cohort: Participant[], markerIds: string[], threshold: number): ModelResult {
  const stats = new Map<string, { mean: number; sd: number }>()
  for (const id of markerIds) {
    const vals = cohort.map((c) => c.values[id])
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length
    const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, vals.length - 1)) || 1
    stats.set(id, { mean, sd })
  }
  const scores = cohort.map((c) => {
    let s = 0
    for (const id of markerIds) {
      const st = stats.get(id)!
      const dir = Math.sign(MARKER_BY_ID[id].d) || 1
      s += ((c.values[id] - st.mean) / st.sd) * dir
    }
    return { id: c.id, score: markerIds.length ? s / Math.sqrt(markerIds.length) : 0, group: c.group }
  })

  const sorted = [...scores].sort((a, b) => b.score - a.score)
  const nPos = scores.filter((s) => s.group === 'depressed').length
  const nNeg = scores.length - nPos
  const roc: [number, number][] = [[0, 0]]
  let tpc = 0
  let fpc = 0
  for (const s of sorted) {
    if (s.group === 'depressed') tpc++
    else fpc++
    roc.push([nNeg ? fpc / nNeg : 0, nPos ? tpc / nPos : 0])
  }
  let auc = 0
  for (let i = 1; i < roc.length; i++) auc += ((roc[i][0] - roc[i - 1][0]) * (roc[i][1] + roc[i - 1][1])) / 2

  const tp = scores.filter((s) => s.group === 'depressed' && s.score >= threshold).length
  const fn = nPos - tp
  const fp = scores.filter((s) => s.group === 'control' && s.score >= threshold).length
  const tn = nNeg - fp
  return { scores, roc, auc, tp, fp, fn, tn, threshold }
}

/** Positive predictive value at a given population prevalence, from sensitivity and specificity. */
export function ppvAtPrevalence(sensitivity: number, specificity: number, prevalence: number): number {
  const tp = sensitivity * prevalence
  const fp = (1 - specificity) * (1 - prevalence)
  return tp + fp ? tp / (tp + fp) : NaN
}

/** Cohen's d between groups for a marker, computed from the generated cohort. */
export function observedD(cohort: Participant[], markerId: string): number {
  const a = cohort.filter((c) => c.group === 'depressed').map((c) => c.values[markerId])
  const b = cohort.filter((c) => c.group === 'control').map((c) => c.values[markerId])
  const mean = (x: number[]) => x.reduce((p, q) => p + q, 0) / Math.max(1, x.length)
  const varr = (x: number[], m: number) => x.reduce((p, q) => p + (q - m) ** 2, 0) / Math.max(1, x.length - 1)
  const ma = mean(a)
  const mb = mean(b)
  const pooled = Math.sqrt((varr(a, ma) * (a.length - 1) + varr(b, mb) * (b.length - 1)) / Math.max(1, a.length + b.length - 2))
  return pooled ? (ma - mb) / pooled : 0
}

/**
 * Split-sample validation: fit the marker weights on one half and apply them to
 * the other, to show how much apparent accuracy is optimism. Simplified Fisher
 * linear discriminant on standardised markers.
 */
export function crossValidate(cohort: Participant[], markerIds: string[], seed = 3): { trainAuc: number; testAuc: number } {
  const rand = rng(seed)
  const shuffled = [...cohort].sort(() => rand() - 0.5)
  const half = Math.floor(shuffled.length / 2)
  const train = shuffled.slice(0, half)
  const test = shuffled.slice(half)
  const stats = new Map<string, { mean: number; sd: number; w: number }>()
  for (const id of markerIds) {
    const vals = train.map((c) => c.values[id])
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length
    const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, vals.length - 1)) || 1
    // Weight = standardised group difference in the training half only.
    const w = observedD(train, id)
    stats.set(id, { mean, sd, w })
  }
  const auc = (set: Participant[]) => {
    const scores = set.map((c) => {
      let s = 0
      for (const id of markerIds) {
        const st = stats.get(id)!
        s += ((c.values[id] - st.mean) / st.sd) * st.w
      }
      return { score: s, group: c.group }
    })
    const pos = scores.filter((s) => s.group === 'depressed')
    const neg = scores.filter((s) => s.group === 'control')
    if (!pos.length || !neg.length) return 0.5
    let wins = 0
    for (const p of pos) for (const n of neg) wins += p.score > n.score ? 1 : p.score === n.score ? 0.5 : 0
    return wins / (pos.length * neg.length)
  }
  return { trainAuc: auc(train), testAuc: auc(test) }
}

/* ---------- Synthetic EEG ---------- */

/**
 * Generate a short synthetic EEG epoch: a sum of band-limited oscillations plus
 * pink-ish noise, with optional eye-blink artifacts. Used to teach what EEG
 * looks like and how band power is computed, not to simulate real brain activity.
 */
export function syntheticEeg(opts: { seconds: number; fs: number; alpha: number; theta: number; beta: number; artifacts: boolean; seed?: number }): { t: number[]; v: number[] } {
  const rand = rng(opts.seed ?? 11)
  const n = Math.round(opts.seconds * opts.fs)
  const t: number[] = []
  const v: number[] = []
  let pink = 0
  for (let i = 0; i < n; i++) {
    const time = i / opts.fs
    pink = pink * 0.94 + gaussian(rand) * 0.4
    let sample =
      opts.alpha * 12 * Math.sin(2 * Math.PI * 10.2 * time + 0.7) * (0.75 + 0.25 * Math.sin(2 * Math.PI * 0.2 * time)) +
      opts.theta * 10 * Math.sin(2 * Math.PI * 5.4 * time + 1.9) +
      opts.beta * 4 * Math.sin(2 * Math.PI * 19 * time) +
      pink * 3 +
      gaussian(rand) * 1.5
    if (opts.artifacts && Math.abs(((time * 1000) % 3700) - 0) < 180) sample += 60 * Math.exp(-((((time * 1000) % 3700) / 90) ** 2))
    t.push(time)
    v.push(sample)
  }
  return { t, v }
}

/** Band power by direct summation of a discrete Fourier transform (small epochs only). */
export function bandPower(v: number[], fs: number, lo: number, hi: number): number {
  const n = Math.min(v.length, 1024)
  let power = 0
  for (let k = Math.ceil((lo * n) / fs); k <= Math.floor((hi * n) / fs); k++) {
    let re = 0
    let im = 0
    for (let i = 0; i < n; i++) {
      const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)) // Hann window
      const ang = (-2 * Math.PI * k * i) / n
      re += v[i] * w * Math.cos(ang)
      im += v[i] * w * Math.sin(ang)
    }
    power += (re * re + im * im) / (n * n)
  }
  return power
}

/** Full spectrum for plotting, 1–40 Hz. */
export function spectrum(v: number[], fs: number): [number, number][] {
  const out: [number, number][] = []
  for (let f = 1; f <= 40; f += 0.5) out.push([f, bandPower(v, fs, f - 0.25, f + 0.25)])
  const max = Math.max(...out.map((o) => o[1])) || 1
  return out.map(([f, p]) => [f, p / max])
}
