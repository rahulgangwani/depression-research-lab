/**
 * Neuromodulation models for the Stimulation Laboratory.
 *
 * Two illustrative components:
 *
 * 1. A field model. For TMS the induced electric field falls off steeply with
 *    depth; for tDCS current spreads broadly and weakly; for DBS the activated
 *    volume grows with amplitude and pulse width. These are cartoon versions of
 *    the depth-focality trade-off that real modelling studies quantify. They are
 *    NOT validated field simulations and must not inform any real device setting.
 *
 * 2. A plasticity-direction model for stimulation protocols, based on the
 *    excitability changes Huang et al. (2005) measured in motor cortex: 10 Hz
 *    and intermittent theta burst raise excitability, 1 Hz and continuous theta
 *    burst lower it. Whether those motor-cortex labels transfer to prefrontal
 *    cortex is itself uncertain, and the model says so.
 */

export type Modality = 'rtms' | 'itbs' | 'ctbs' | 'dtms' | 'tdcs' | 'tacs' | 'ect' | 'dbs' | 'vns'

export interface ModalityInfo {
  id: Modality
  name: string
  short: string
  /** Typical clinical status. */
  status: 'approved' | 'approved-select' | 'investigational'
  statusNote: string
  mechanism: string
  depthMm: number
  /** Relative spatial focality, 0..1 (1 = most focal). */
  focality: number
  targets: string[]
  sessionMinutes: string
  evidence: string
  refs: string[]
}

export const MODALITIES: ModalityInfo[] = [
  {
    id: 'rtms', name: 'Repetitive TMS, 10 Hz', short: '10 Hz rTMS', status: 'approved',
    statusNote: 'Cleared in the US in 2008 for patients who have not responded to one antidepressant trial; widely available.',
    mechanism: 'A rapidly changing magnetic field induces an electric field in the cortex beneath the coil, depolarising interneurons and, indirectly, pyramidal cells. Repeated trains over weeks are thought to induce lasting changes in excitability and network connectivity.',
    depthMm: 25, focality: 0.8, targets: ['dlpfc'], sessionMinutes: '≈ 37 min per session, 5 days a week for 4–6 weeks',
    evidence: 'The pivotal multisite sham-controlled trial narrowly missed its primary endpoint but supported clearance; many later trials and meta-analyses support efficacy with moderate response rates.',
    refs: ['oreardon2007', 'blumberger2018'],
  },
  {
    id: 'itbs', name: 'Intermittent theta burst stimulation', short: 'iTBS', status: 'approved',
    statusNote: 'Cleared in 2018 after a non-inferiority trial against 10 Hz rTMS.',
    mechanism: 'Bursts of three pulses at 50 Hz repeated at 5 Hz (theta rhythm), applied intermittently. In motor cortex this pattern raises excitability for tens of minutes; it is assumed, not proven, to act similarly in prefrontal cortex.',
    depthMm: 25, focality: 0.8, targets: ['dlpfc'], sessionMinutes: '≈ 3 min per session',
    evidence: 'THREE-D (n = 414) found iTBS non-inferior to 10 Hz rTMS, with similar response (about 49% vs 47%) and remission rates.',
    refs: ['huang2005', 'blumberger2018'],
  },
  {
    id: 'ctbs', name: 'Continuous theta burst stimulation', short: 'cTBS', status: 'investigational',
    statusNote: 'Used mainly in research, sometimes applied to the right dlPFC on the assumption of an inhibitory effect.',
    mechanism: 'The same bursts delivered continuously for about 40 s. In motor cortex this lowers excitability.',
    depthMm: 25, focality: 0.8, targets: ['dlpfc'], sessionMinutes: '≈ 40 s per session',
    evidence: 'Motor-cortex physiology is well described; antidepressant evidence is limited and the inhibitory label may not transfer to prefrontal cortex.',
    refs: ['huang2005'],
  },
  {
    id: 'dtms', name: 'Deep TMS (H-coil)', short: 'Deep TMS', status: 'approved',
    statusNote: 'Cleared for depression; uses a coil designed to reach deeper at the cost of focality.',
    mechanism: 'A coil geometry that produces a field decaying more slowly with depth, stimulating a larger and deeper volume than a figure-of-eight coil.',
    depthMm: 40, focality: 0.35, targets: ['dlpfc', 'vmpfc'], sessionMinutes: '≈ 20 min per session',
    evidence: 'Clinical trials support efficacy; whether greater depth produces better outcomes than focal stimulation is unresolved.',
    refs: ['blumberger2018'],
  },
  {
    id: 'tdcs', name: 'Transcranial direct current stimulation', short: 'tDCS', status: 'investigational',
    statusNote: 'Not approved in the US for depression; approved in some other countries. Home-use devices are sold without that evidence base.',
    mechanism: 'A weak constant current (1–2 mA) shifts resting membrane potential, making neurons under the anode slightly more likely and under the cathode slightly less likely to fire. It does not itself trigger action potentials.',
    depthMm: 15, focality: 0.15, targets: ['dlpfc'], sessionMinutes: '20–30 min per session',
    evidence: 'ELECT-TDCS found tDCS superior to placebo but it did not meet non-inferiority to escitalopram.',
    refs: ['brunoni2017'],
  },
  {
    id: 'tacs', name: 'Transcranial alternating current stimulation', short: 'tACS', status: 'investigational',
    statusNote: 'Research only.',
    mechanism: 'An oscillating current intended to entrain endogenous rhythms at a chosen frequency.',
    depthMm: 15, focality: 0.15, targets: ['dlpfc'], sessionMinutes: '20–40 min per session',
    evidence: 'Early-stage; depression trials are small and results preliminary.',
    refs: ['brunoni2017'],
  },
  {
    id: 'ect', name: 'Electroconvulsive therapy', short: 'ECT', status: 'approved',
    statusNote: 'An established treatment for severe, psychotic or treatment-resistant depression, given under general anaesthesia with a muscle relaxant.',
    mechanism: 'A brief electrical stimulus induces a generalised seizure. Proposed mechanisms include large increases in neurotrophic signalling, anticonvulsant adaptations that raise seizure threshold across the course, and widespread changes in connectivity. Which of these matters is not settled.',
    depthMm: 80, focality: 0.05, targets: ['dlpfc', 'hippocampus', 'sgacc'], sessionMinutes: 'Seizure of 20–60 s, 2–3 times weekly for 6–12 treatments',
    evidence: 'Meta-analysis found real ECT more effective than sham and than pharmacotherapy; a 2023 randomised trial found ketamine non-inferior for nonpsychotic TRD, with ECT causing more memory side effects.',
    refs: ['ectreview2003', 'anand2023', 'nibuya1995'],
  },
  {
    id: 'dbs', name: 'Deep brain stimulation', short: 'DBS', status: 'investigational',
    statusNote: 'Investigational for depression. Approved for Parkinson\'s disease, essential tremor, dystonia and (under humanitarian exemption in the US) OCD.',
    mechanism: 'Chronic high-frequency stimulation through implanted electrodes modulates activity in a targeted circuit. It does not simply "switch off" the target: effects on cell bodies and passing axons differ.',
    depthMm: 120, focality: 0.95, targets: ['sgacc', 'nacc', 'habenula'], sessionMinutes: 'Continuous, from an implanted pulse generator',
    evidence: 'Open-label series were promising, but the multisite sham-controlled BROADEN trial found no difference from sham at 6 months. Newer work uses tractography-guided targeting and recorded biomarkers.',
    refs: ['mayberg2005', 'holtzheimer2017', 'alagapan2023', 'scangos2021'],
  },
  {
    id: 'vns', name: 'Vagus nerve stimulation', short: 'VNS', status: 'approved-select',
    statusNote: 'Approved in the US in 2005 for chronic or recurrent treatment-resistant depression, but reimbursement and use have been limited and the evidence is debated.',
    mechanism: 'An implanted device stimulates the left vagus nerve; afferent fibres reach the nucleus tractus solitarius and from there the locus coeruleus, raphe and limbic regions.',
    depthMm: 0, focality: 0.6, targets: ['lc', 'raphe'], sessionMinutes: 'Intermittent, e.g. 30 s on / 5 min off, continuously',
    evidence: 'The 10-week sham-controlled trial was negative; a 5-year non-randomised registry reported better long-term outcomes with VNS added to usual care.',
    refs: ['rush2005', 'aaronson2017'],
  },
]

export const MODALITY_BY_ID: Record<string, ModalityInfo> = Object.fromEntries(MODALITIES.map((m) => [m.id, m]))

/**
 * Illustrative field strength as a function of depth below the scalp.
 * Returns normalised field (1 = at the cortical surface under the coil).
 */
export function fieldAtDepth(modality: Modality, depthMm: number, intensity: number): number {
  const info = MODALITY_BY_ID[modality]
  if (!info) return 0
  if (modality === 'dbs') {
    // DBS: field radiates from the electrode tip rather than from the scalp.
    const d = Math.abs(depthMm - info.depthMm)
    return intensity * Math.exp(-((d / (1.6 + 2.4 * intensity)) ** 1.6))
  }
  if (modality === 'ect') return intensity * Math.exp(-depthMm / 70)
  const decay = modality === 'dtms' ? 34 : modality === 'tdcs' || modality === 'tacs' ? 22 : 17
  return intensity * Math.exp(-depthMm / decay)
}

/** Profile for plotting: field against depth. */
export function depthProfile(modality: Modality, intensity: number, maxDepth = 140): [number, number][] {
  const out: [number, number][] = []
  for (let d = 0; d <= maxDepth; d += 2) out.push([d, fieldAtDepth(modality, d, intensity)])
  return out
}

/**
 * Radius (mm) at which the field falls below the illustrative activation
 * threshold. For DBS this stands in for the activated volume's extent; it is not
 * a validated volume of tissue activated.
 */
export function activationRadius(modality: Modality, intensity: number, pulseWidthUs: number): number {
  if (modality === 'dbs') return 1.2 + 2.3 * Math.sqrt(intensity * (pulseWidthUs / 60))
  const info = MODALITY_BY_ID[modality]
  return 4 + (1 - info.focality) * 26 * intensity
}

/** Direction and magnitude of the modelled excitability change for a TMS protocol. */
export function excitabilityChange(modality: Modality, intensityPctMt: number, pulses: number): { direction: 'increase' | 'decrease' | 'unclear'; magnitude: number; note: string } {
  const sub = intensityPctMt < 80
  if (modality === 'itbs' || modality === 'rtms' || modality === 'dtms') {
    const mag = Math.min(1, (pulses / 3000) * (intensityPctMt / 110)) * (sub ? 0.7 : 1)
    return { direction: 'increase', magnitude: mag, note: 'Based on motor-cortex excitability after the same patterns. Prefrontal effects are assumed, not measured.' }
  }
  if (modality === 'ctbs') {
    return { direction: 'decrease', magnitude: Math.min(1, (pulses / 600) * 0.8), note: 'Continuous theta burst lowered motor-cortex excitability in the original study; inter-individual variability is large.' }
  }
  if (modality === 'tdcs' || modality === 'tacs') {
    return { direction: intensityPctMt > 0 ? 'increase' : 'decrease', magnitude: 0.25, note: 'Subthreshold modulation of membrane potential rather than induced firing.' }
  }
  return { direction: 'unclear', magnitude: 0.5, note: 'Mechanism is not a simple excitability shift.' }
}

/**
 * Accelerated protocol schedule, as used in Stanford Neuromodulation Therapy:
 * many sessions per day over a few days instead of one a day for weeks.
 */
export function schedule(opts: { sessionsPerDay: number; days: number; pulsesPerSession: number }): { day: number; cumulativePulses: number }[] {
  const out = []
  let cum = 0
  for (let day = 1; day <= opts.days; day++) {
    cum += opts.sessionsPerDay * opts.pulsesPerSession
    out.push({ day, cumulativePulses: cum })
  }
  return out
}

/** Candidate DBS targets with the evidence attached to each. */
export const DBS_TARGETS = [
  { region: 'sgacc', name: 'Subcallosal cingulate (Cg25)', rationale: 'Chosen because activity here falls with successful treatment of several kinds and rises with induced sadness.', evidence: 'Open-label series reported sustained response in some patients; the randomised sham-controlled BROADEN trial was negative at 6 months, though many patients improved during long-term open stimulation.', refs: ['mayberg2005', 'holtzheimer2017'] },
  { region: 'nacc', name: 'Ventral capsule / ventral striatum', rationale: 'Targets the reward circuit directly, aiming at anhedonia and motivation.', evidence: 'Randomised sham-controlled trials have also been negative or inconclusive; it was the stimulation site in the single closed-loop case report.', refs: ['scangos2021'] },
  { region: 'habenula', name: 'Lateral habenula', rationale: 'An "anti-reward" node whose burst firing drives depression-like behaviour in rodents.', evidence: 'A handful of human cases only. Highly experimental.', refs: ['hikosaka2010', 'yang2018'] },
] as const
