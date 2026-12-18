/**
 * Neuroplasticity model for the Plasticity Laboratory.
 *
 * A population of dendritic spines on a cortical pyramidal neuron, each with a
 * synaptic weight. Chronic stress raises glucocorticoid exposure, which in the
 * model reduces BDNF–TrkB signalling, biases weight change downward and prunes
 * spines. Interventions (antidepressant, rapid-acting agent, exercise,
 * stimulation) push BDNF/mTOR signalling the other way and allow new spines.
 *
 * Grounded qualitatively in: stress-related dendritic atrophy and synapse loss
 * (Duman & Aghajanian 2012; Kang 2012), BDNF regulation by chronic
 * antidepressants (Nibuya 1995), ketamine-induced synaptogenesis and its
 * requirement for sustained effects (Li 2010; Moda-Sava 2019). Spine numbers,
 * weights and time constants are illustrative.
 */

export interface PlasticityParams {
  /** Chronic glucocorticoid exposure, 0..2. */
  stress: number
  /** BDNF/TrkB signalling multiplier, 0..2. */
  bdnf: number
  /** Activity level driving LTP-like strengthening, 0..2. */
  activity: number
  /** mTOR-dependent synaptogenesis drive (ketamine-like), 0..2. */
  mtor: number
  /** Exercise contribution to BDNF, 0..1. */
  exercise: number
  /** BDNF Val66Met-like reduction in activity-dependent release, 0..1. */
  met: number
}

export const DEFAULT_PLASTICITY: PlasticityParams = { stress: 0, bdnf: 1, activity: 1, mtor: 0, exercise: 0, met: 0 }

export interface Spine {
  id: number
  weight: number
  /** Age in simulated days. */
  age: number
  /** True if formed during the current run. */
  isNew: boolean
}

export interface PlasticityState {
  day: number
  spines: Spine[]
  bdnfLevel: number
  creb: number
  /** Mean synaptic weight across surviving spines. */
  meanWeight: number
  /** Sum of weights: the model's "connection strength". */
  totalWeight: number
  /** Illustrative LTP capacity, 0..1: how much a test stimulus can potentiate. */
  ltpCapacity: number
}

let nextId = 1

export function initialSpines(n = 60, seed = 1): Spine[] {
  let r = seed
  const rand = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
  nextId = 1
  return Array.from({ length: n }, () => ({ id: nextId++, weight: 0.45 + rand() * 0.4, age: 30 + rand() * 300, isNew: false }))
}

export function initialState(n = 60): PlasticityState {
  const spines = initialSpines(n)
  return derive({ day: 0, spines, bdnfLevel: 1, creb: 1, meanWeight: 0, totalWeight: 0, ltpCapacity: 0 })
}

function derive(s: PlasticityState): PlasticityState {
  const total = s.spines.reduce((a, b) => a + b.weight, 0)
  const mean = s.spines.length ? total / s.spines.length : 0
  // Capacity to potentiate falls as weights saturate and as BDNF signalling drops.
  const ltpCapacity = Math.max(0, Math.min(1, (1 - mean / 1.35) * (0.35 + 0.65 * Math.min(1.4, s.bdnfLevel))))
  return { ...s, meanWeight: mean, totalWeight: total, ltpCapacity }
}

/** Advance by one simulated day. Deterministic given the same inputs and a seed. */
export function stepPlasticity(s: PlasticityState, p: PlasticityParams, seed = 0): PlasticityState {
  let r = (s.day + 1) * 2654435761 + seed * 40503
  const rand = () => {
    r = (r ^ (r << 13)) >>> 0
    r = (r ^ (r >>> 17)) >>> 0
    r = (r ^ (r << 5)) >>> 0
    return r / 4294967295
  }

  // BDNF level: driven by activity (reduced by a Met-like allele), exercise and
  // treatment; suppressed by sustained glucocorticoid exposure.
  const release = p.activity * (1 - 0.4 * p.met)
  const bdnfTarget = p.bdnf * (0.55 + 0.3 * release + 0.35 * p.exercise + 0.4 * p.mtor) / (1 + 0.55 * p.stress)
  const bdnfLevel = s.bdnfLevel + (bdnfTarget - s.bdnfLevel) / 6
  // CREB is downstream of BDNF/TrkB and takes longer to follow.
  const creb = s.creb + (bdnfLevel - s.creb) / 9

  const spines: Spine[] = []
  for (const sp of s.spines) {
    // Weight change: activity-dependent potentiation scaled by BDNF, minus
    // stress-driven depression, minus a small decay toward baseline.
    const ltp = 0.035 * p.activity * bdnfLevel * (1 - sp.weight / 1.4)
    const ltd = 0.03 * p.stress * (0.4 + sp.weight)
    const decay = 0.004 * (sp.weight - 0.5)
    const weight = Math.max(0.03, Math.min(1.4, sp.weight + ltp - ltd - decay))
    // Weak spines are pruned; pruning is accelerated by stress and slowed by BDNF.
    const pruneRisk = Math.max(0, 0.16 - weight * 0.18) * (0.5 + 0.9 * p.stress) * (1.3 - 0.5 * Math.min(1.2, bdnfLevel))
    if (rand() < pruneRisk) continue
    spines.push({ ...sp, weight, age: sp.age + 1 })
  }

  // New spine formation: requires mTOR-dependent synthesis and BDNF support.
  const formationRate = (0.35 * p.mtor + 0.12 * Math.max(0, bdnfLevel - 0.8) + 0.08 * p.exercise) * Math.max(0.15, 1 - 0.5 * p.stress)
  const nNew = Math.floor(formationRate) + (rand() < formationRate % 1 ? 1 : 0)
  for (let i = 0; i < nNew && spines.length < 110; i++) spines.push({ id: nextId++, weight: 0.18 + rand() * 0.12, age: 0, isNew: true })

  return derive({ day: s.day + 1, spines, bdnfLevel, creb, meanWeight: 0, totalWeight: 0, ltpCapacity: 0 })
}

export function runPlasticity(p: PlasticityParams, days: number, start?: PlasticityState, seed = 0): PlasticityState[] {
  let s = start ?? initialState()
  const out = [s]
  for (let i = 0; i < days; i++) {
    s = stepPlasticity(s, p, seed)
    out.push(s)
  }
  return out
}

/**
 * Long-term potentiation test: apply a tetanus at t = 0 and watch the synaptic
 * response. Reproduces the shape of Bliss & Lømo's result, scaled by the
 * model's current LTP capacity.
 */
export function ltpTest(capacity: number, minutes = 90): { minute: number; response: number }[] {
  const out: { minute: number; response: number }[] = []
  for (let minute = -20; minute <= minutes; minute++) {
    if (minute < 0) {
      out.push({ minute, response: 100 + Math.sin(minute) * 1.2 })
    } else {
      const early = 70 * capacity * Math.exp(-minute / 12)
      const late = 55 * capacity * (1 - Math.exp(-minute / 8))
      out.push({ minute, response: 100 + early + late })
    }
  }
  return out
}
