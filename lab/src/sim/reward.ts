/**
 * Reward learning model for the Reward & Motivation Laboratory.
 *
 * A temporal-difference / Rescorla-Wagner learner with three separable
 * parameters, each mapping onto a mechanism that the computational psychiatry
 * literature treats as distinct:
 *   - reward sensitivity (how much a delivered reward is worth)
 *   - learning rate (how fast value estimates update)
 *   - effort cost (how much the action's cost is subtracted from its value)
 *
 * Huys et al. (2013) fitted such models to pooled probabilistic-reward-task data
 * and found anhedonia tracked reward sensitivity rather than learning rate,
 * which is the point this lab lets learners rediscover. Schultz et al. (1997)
 * is the origin of the prediction-error signal that the simulated dopamine
 * trace represents.
 */

export interface RewardParams {
  /** Subjective value of a delivered reward, 0..1.5. */
  rewardSensitivity: number
  /** Learning rate alpha, 0..1. */
  learningRate: number
  /** Cost subtracted when choosing the effortful option, 0..1. */
  effortCost: number
  /** Softmax inverse temperature: higher = more deterministic choice. */
  beta: number
  /** Probability the rich option pays out. */
  pRich: number
  /** Probability the lean option pays out. */
  pLean: number
}

export const DEFAULT_REWARD: RewardParams = { rewardSensitivity: 1, learningRate: 0.3, effortCost: 0.15, beta: 5, pRich: 0.8, pLean: 0.3 }

export interface Trial {
  n: number
  /** 0 = lean/easy option, 1 = rich/effortful option. */
  choice: 0 | 1
  rewarded: boolean
  /** Reward prediction error on this trial. */
  rpe: number
  /** Value estimates after the update. */
  values: [number, number]
  /** Simulated phasic dopamine response, arbitrary units. */
  dopamine: number
}

/** Deterministic pseudo-random generator so runs are reproducible. */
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

export function runTask(p: RewardParams, trials = 120, seed = 7): Trial[] {
  const rand = rng(seed)
  const values: [number, number] = [0, 0]
  const out: Trial[] = []
  for (let n = 1; n <= trials; n++) {
    // Softmax over net values (the effortful option carries its cost).
    const net = [values[0], values[1] - p.effortCost]
    const e0 = Math.exp(p.beta * net[0])
    const e1 = Math.exp(p.beta * net[1])
    const pChooseRich = e1 / (e0 + e1)
    const choice: 0 | 1 = rand() < pChooseRich ? 1 : 0
    const pay = choice === 1 ? p.pRich : p.pLean
    const rewarded = rand() < pay
    const received = rewarded ? p.rewardSensitivity : 0
    const rpe = received - values[choice]
    values[choice] += p.learningRate * rpe
    // Phasic dopamine is modelled as scaled RPE with a small tonic floor.
    out.push({ n, choice, rewarded, rpe, values: [values[0], values[1]], dopamine: 0.2 + Math.max(-0.2, rpe) * 0.9 })
  }
  return out
}

export interface TaskSummary {
  /** Fraction of trials on which the rich option was chosen. */
  richChoiceRate: number
  /** Rich-choice rate in the last quarter: has the learner acquired the bias? */
  lateRichRate: number
  /** Mean absolute prediction error in the last quarter: has learning converged? */
  lateRpe: number
  totalReward: number
  /** Trials needed before the rich option was chosen on 8 of 10 consecutive trials. */
  trialsToCriterion: number | null
}

export function summarise(trials: Trial[], p: RewardParams): TaskSummary {
  const n = trials.length
  const late = trials.slice(Math.floor(n * 0.75))
  let criterion: number | null = null
  for (let i = 9; i < n; i++) {
    const window = trials.slice(i - 9, i + 1)
    if (window.filter((t) => t.choice === 1).length >= 8) {
      criterion = i + 1
      break
    }
  }
  return {
    richChoiceRate: trials.filter((t) => t.choice === 1).length / n,
    lateRichRate: late.filter((t) => t.choice === 1).length / Math.max(1, late.length),
    lateRpe: late.reduce((a, b) => a + Math.abs(b.rpe), 0) / Math.max(1, late.length),
    totalReward: trials.filter((t) => t.rewarded).length * p.rewardSensitivity,
    trialsToCriterion: criterion,
  }
}

/** Learning curve in blocks, for plotting. */
export function learningCurve(trials: Trial[], blockSize = 10): [number, number][] {
  const out: [number, number][] = []
  for (let i = 0; i + blockSize <= trials.length; i += blockSize) {
    const block = trials.slice(i, i + blockSize)
    out.push([i + blockSize, block.filter((t) => t.choice === 1).length / blockSize])
  }
  return out
}

/** Preset profiles used in the lab's comparison view. */
export const PROFILES: { id: string; name: string; params: Partial<RewardParams>; note: string }[] = [
  { id: 'typical', name: 'Typical', params: {}, note: 'Baseline parameters.' },
  { id: 'low-sensitivity', name: 'Low reward sensitivity', params: { rewardSensitivity: 0.4 }, note: 'Rewards feel smaller. Learning still works, but the learned preference is weaker. This is the profile most associated with anhedonia in model-fitting studies.' },
  { id: 'low-rate', name: 'Low learning rate', params: { learningRate: 0.06 }, note: 'Values update slowly, so the preference takes many more trials to appear, but eventually reaches a similar level.' },
  { id: 'high-effort', name: 'High effort cost', params: { effortCost: 0.45 }, note: 'The reward is valued normally, but the work needed to get it is weighted heavily: reduced motivation rather than reduced pleasure.' },
  { id: 'noisy', name: 'Noisy choice', params: { beta: 1.2 }, note: 'Values are learned normally but choices follow them inconsistently, which can look like a learning deficit.' },
]
