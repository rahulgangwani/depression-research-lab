/**
 * Synapse model for the Neural Circuit Simulator.
 *
 * A deliberately simple compartment model of a monoaminergic (or glutamatergic)
 * synapse. It reproduces qualitative relationships that are well established —
 * blocking reuptake raises cleft concentration; autoreceptors oppose that rise;
 * receptor occupancy saturates; desensitisation takes time — without claiming
 * any quantitative accuracy. Units are arbitrary ("a.u.") throughout, except
 * time, which is in seconds for the fast model and days for the slow one.
 *
 * Reuptake transport and receptor binding both use saturating (Michaelis–Menten
 * / Hill) forms, which is why the response to a dose is not linear.
 */

export interface SynapseParams {
  /** Firing rate of the presynaptic neuron, Hz. */
  firing: number
  /** Vesicular content / synthesis capacity, 0..2 (1 = typical). */
  synthesis: number
  /** Fraction of transporters blocked by a reuptake inhibitor, 0..1. */
  reuptakeBlock: number
  /** Postsynaptic receptor density, 0..2. */
  receptorDensity: number
  /** Autoreceptor sensitivity, 0..1.5. Negative feedback onto firing and release. */
  autoreceptor: number
  /** Enzymatic degradation rate (MAO / COMT analogue), 0..2. */
  degradation: number
  /** Fraction of autoreceptors desensitised, 0..1 (rises over weeks of treatment). */
  autoDesens: number
}

export const DEFAULT_SYNAPSE: SynapseParams = {
  firing: 2,
  synthesis: 1,
  reuptakeBlock: 0,
  receptorDensity: 1,
  autoreceptor: 1,
  degradation: 1,
  autoDesens: 0,
}

export interface SynapseState {
  /** Transmitter in the cleft, a.u. */
  cleft: number
  /** Readily releasable vesicle pool, a.u. */
  pool: number
  /** Effective firing rate after autoreceptor feedback, Hz. */
  effectiveFiring: number
  /** Postsynaptic receptor occupancy, 0..1. */
  occupancy: number
  /** Postsynaptic signal (occupancy scaled by receptor density), a.u. */
  signal: number
  t: number
}

export const INITIAL_SYNAPSE: SynapseState = { cleft: 0.02, pool: 1, effectiveFiring: 2, occupancy: 0, signal: 0, t: 0 }

const VMAX = 3.0 // maximum reuptake velocity, a.u./s
const KM = 0.25 // cleft concentration at half-maximal reuptake
const KD = 0.35 // receptor dissociation constant
const HILL = 1.4 // receptor binding cooperativity
const RELEASE_PER_SPIKE = 0.06
const POOL_REFILL = 0.55

/** Advance the synapse by dt seconds. Pure: returns a new state. */
export function stepSynapse(s: SynapseState, p: SynapseParams, dt: number): SynapseState {
  // Autoreceptors sense cleft transmitter and inhibit firing/release. Chronic
  // treatment desensitises them, which is the model's analogue of the weeks-long
  // adaptation after an SSRI is started.
  const autoGain = p.autoreceptor * (1 - p.autoDesens)
  const autoInhibition = 1 / (1 + autoGain * (s.cleft / 0.22) ** 1.6)
  const effectiveFiring = p.firing * autoInhibition

  // Release: spikes draw on the vesicle pool.
  const release = effectiveFiring * RELEASE_PER_SPIKE * s.pool * p.synthesis
  const refill = POOL_REFILL * p.synthesis * (1 - s.pool)

  // Clearance: saturable transport (reduced by reuptake blockade) plus enzymatic breakdown.
  const transport = (VMAX * (1 - p.reuptakeBlock) * s.cleft) / (KM + s.cleft)
  const enzymatic = 0.35 * p.degradation * s.cleft
  const diffusion = 0.12 * s.cleft

  const cleft = Math.max(0, s.cleft + dt * (release - transport - enzymatic - diffusion))
  const pool = Math.max(0.02, Math.min(1, s.pool + dt * (refill - release)))

  const occupancy = cleft ** HILL / (KD ** HILL + cleft ** HILL)
  const signal = occupancy * p.receptorDensity

  return { cleft, pool, effectiveFiring, occupancy, signal, t: s.t + dt }
}

/** Run to steady state (used for dose–response curves). */
export function steadyState(p: SynapseParams, seconds = 30, dt = 0.01): SynapseState {
  let s = INITIAL_SYNAPSE
  for (let i = 0; i < seconds / dt; i++) s = stepSynapse(s, p, dt)
  return s
}

/** Cleft concentration and postsynaptic signal against reuptake blockade. */
export function doseResponse(base: SynapseParams, steps = 21): { block: number; cleft: number; signal: number; occupancy: number }[] {
  const out = []
  for (let i = 0; i < steps; i++) {
    const block = i / (steps - 1)
    const s = steadyState({ ...base, reuptakeBlock: block })
    out.push({ block, cleft: s.cleft, signal: s.signal, occupancy: s.occupancy })
  }
  return out
}

/**
 * Slow adaptation over weeks of continuous treatment.
 *
 * Two processes with different time constants: autoreceptor desensitisation
 * (about a fortnight) and a downstream plasticity/"relearning" process that
 * follows it. The point of the figure is the dissociation between an immediate
 * pharmacological change and a delayed functional one, which is what the
 * clinical and experimental-medicine literature describes.
 */
export interface SlowCourse {
  day: number
  transporterBlock: number
  cleft: number
  autoDesens: number
  firing: number
  plasticity: number
  /** Illustrative "emotional processing bias" shift, arbitrary units. */
  bias: number
  mood: number
}

export function slowTimeCourse(opts: { dose: number; days?: number; rapidActing?: boolean }): SlowCourse[] {
  const days = opts.days ?? 42
  const out: SlowCourse[] = []
  const tauAuto = 12 // days
  const tauPlast = 18
  let plasticity = 0
  let mood = 0
  for (let day = 0; day <= days; day++) {
    // Transporter occupancy is reached within a day of the first dose.
    const transporterBlock = opts.dose * (1 - Math.exp(-day / 0.4))
    const autoDesens = opts.rapidActing ? 0 : 1 - Math.exp(-day / tauAuto)
    const p: SynapseParams = { ...DEFAULT_SYNAPSE, reuptakeBlock: transporterBlock, autoDesens }
    const s = steadyState(p, 20)
    // Rapid-acting agents are modelled as driving plasticity directly rather than
    // through monoamine availability (Li 2010; Duman 2012).
    const drive = opts.rapidActing ? opts.dose * Math.exp(-day / 9) + 0.25 * opts.dose : s.signal * (0.4 + 0.6 * autoDesens)
    plasticity += (drive - plasticity) / (opts.rapidActing ? 1.5 : tauPlast)
    const bias = opts.rapidActing ? 0.9 * plasticity : Math.min(1, transporterBlock * 0.85)
    mood += (plasticity * 1.25 - mood) / (opts.rapidActing ? 1.2 : 7)
    out.push({ day, transporterBlock, cleft: s.cleft, autoDesens, firing: s.effectiveFiring, plasticity, bias, mood: Math.max(0, mood) })
  }
  return out
}

/* ---------- Drug presets ---------- */
export interface DrugPreset {
  id: string
  name: string
  klass: string
  changes: Partial<SynapseParams>
  note: string
  refs: string[]
}

export const DRUGS: DrugPreset[] = [
  { id: 'none', name: 'No drug', klass: '—', changes: {}, note: 'Baseline synapse.', refs: [] },
  { id: 'ssri', name: 'SSRI (e.g. sertraline)', klass: 'Reuptake inhibitor', changes: { reuptakeBlock: 0.8 }, note: 'PET shows roughly 80% serotonin transporter occupancy at minimum clinical doses.', refs: ['meyer2004'] },
  { id: 'snri', name: 'SNRI (e.g. venlafaxine)', klass: 'Dual reuptake inhibitor', changes: { reuptakeBlock: 0.75, degradation: 0.9 }, note: 'Blocks serotonin and, at higher doses, norepinephrine transporters.', refs: ['cipriani2018'] },
  { id: 'maoi', name: 'MAOI (e.g. tranylcypromine)', klass: 'Enzyme inhibitor', changes: { degradation: 0.15 }, note: 'Inhibits monoamine oxidase instead of the transporter, so transmitter accumulates inside and outside the terminal.', refs: ['cipriani2018'] },
  { id: 'tca', name: 'Tricyclic (e.g. amitriptyline)', klass: 'Reuptake inhibitor + receptor blocker', changes: { reuptakeBlock: 0.7, receptorDensity: 0.85 }, note: 'Also blocks histamine, muscarinic and alpha-1 receptors, which is where most side effects come from.', refs: ['cipriani2018', 'kemp2010'] },
  { id: 'reserpine', name: 'Reserpine (historical)', klass: 'Vesicle depleter', changes: { synthesis: 0.2 }, note: 'Depletes vesicular stores. Its association with depressed mood helped inspire the monoamine hypotheses.', refs: ['schildkraut1965'] },
  { id: 'ampt', name: 'Monoamine depletion (research)', klass: 'Synthesis blocker', changes: { synthesis: 0.25 }, note: 'Depletion studies lower mood mainly in people with a family history or in remitted patients, not in healthy volunteers.', refs: ['ruhe2007'] },
]
