/**
 * Behavioural activation and rumination: a minimal model of the loops that
 * cognitive and behavioural therapies target.
 *
 * The structure follows Lewinsohn's behavioural account as formalised in
 * behavioural activation (Martell, Dimidjian, Jacobson): low mood reduces
 * activity, reduced activity reduces contact with reinforcement, and reduced
 * reinforcement lowers mood further. Treatment breaks the loop by scheduling
 * activity independently of how the person feels.
 *
 * This is a teaching model of a psychological theory, not a measured dose-response
 * relationship. Nothing here predicts how any person's mood would change.
 */

export interface ActivityDef {
  id: string
  name: string
  /** Pleasure / reinforcement value when done, 0..1. */
  reward: number
  /** Mastery / achievement value, 0..1. */
  mastery: number
  /** Effort required: high-effort activities are the ones avoidance removes first. */
  effort: number
  /** Whether the activity involves other people. */
  social: boolean
}

export const ACTIVITIES: ActivityDef[] = [
  { id: 'walk', name: 'A 20-minute walk outside', reward: 0.4, mastery: 0.3, effort: 0.3, social: false },
  { id: 'friend', name: 'See a friend', reward: 0.7, mastery: 0.3, effort: 0.6, social: true },
  { id: 'cook', name: 'Cook a proper meal', reward: 0.4, mastery: 0.6, effort: 0.5, social: false },
  { id: 'exercise', name: 'Exercise session', reward: 0.35, mastery: 0.75, effort: 0.7, social: false },
  { id: 'tidy', name: 'Tidy one room', reward: 0.15, mastery: 0.7, effort: 0.45, social: false },
  { id: 'music', name: 'Play or listen to music properly', reward: 0.55, mastery: 0.25, effort: 0.2, social: false },
  { id: 'work', name: 'One postponed task', reward: 0.1, mastery: 0.85, effort: 0.8, social: false },
  { id: 'call', name: 'Phone someone you have avoided', reward: 0.45, mastery: 0.7, effort: 0.75, social: true },
  { id: 'scroll', name: 'Scroll on your phone in bed', reward: 0.12, mastery: 0.0, effort: 0.05, social: false },
  { id: 'nap', name: 'Daytime nap', reward: 0.15, mastery: 0.0, effort: 0.05, social: false },
]

export const ACTIVITY_BY_ID: Record<string, ActivityDef> = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]))

export interface ActivationParams {
  /** Starting mood, 0 (worst) .. 10 (best). */
  startMood: number
  /** How strongly low mood suppresses activity: the avoidance gradient. */
  avoidance: number
  /** How much reinforcement from activity feeds back into mood. */
  responsiveness: number
  /** Whether activity is scheduled regardless of mood (the BA intervention). */
  scheduled: boolean
  /** Activities the learner has chosen to schedule. */
  chosen: string[]
  days: number
}

export const DEFAULT_ACTIVATION: ActivationParams = { startMood: 3, avoidance: 0.6, responsiveness: 0.55, scheduled: false, chosen: ['walk', 'music'], days: 21 }

export interface DayState {
  day: number
  mood: number
  /** Proportion of chosen activities actually done that day. */
  completed: number
  reinforcement: number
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
 * Run the loop day by day.
 *
 * Without scheduling, the probability of doing an activity depends on current
 * mood and the activity's effort, so low mood removes the high-effort,
 * high-reinforcement activities first and keeps the low-effort, low-reinforcement
 * ones — the pattern behavioural activation calls avoidance.
 *
 * With scheduling, activities happen at a high fixed rate regardless of mood,
 * which is the therapeutic manoeuvre: act first, let mood follow.
 */
export function runActivation(p: ActivationParams, seed = 9): DayState[] {
  const rand = rng(seed)
  const out: DayState[] = []
  let mood = p.startMood
  const acts = p.chosen.map((id) => ACTIVITY_BY_ID[id]).filter(Boolean)
  for (let day = 1; day <= p.days; day++) {
    let done = 0
    let reinforcement = 0
    for (const a of acts) {
      // Willingness falls with effort and rises with mood, unless scheduled.
      const pDo = p.scheduled ? 0.85 : Math.max(0.04, Math.min(0.95, (mood / 10) * (1 - p.avoidance * a.effort) + 0.05))
      if (rand() < pDo) {
        done++
        reinforcement += a.reward * 0.9 + a.mastery * 0.8 + (a.social ? 0.25 : 0)
      }
    }
    const perAct = acts.length ? reinforcement / acts.length : 0
    // Mood drifts toward a set point determined by how much reinforcement arrived.
    const setPoint = 2.2 + perAct * 5.2 * p.responsiveness
    mood += (setPoint - mood) * 0.22
    mood = Math.max(0, Math.min(10, mood))
    out.push({ day, mood: Number(mood.toFixed(2)), completed: acts.length ? done / acts.length : 0, reinforcement: Number(perAct.toFixed(3)) })
  }
  return out
}

/* ---------- Appraisal / thought record ---------- */

export interface Distortion {
  id: string
  name: string
  definition: string
  example: string
}

export const DISTORTIONS: Distortion[] = [
  { id: 'allornothing', name: 'All-or-nothing thinking', definition: 'Seeing things in two categories when they lie on a continuum.', example: '"The presentation had a flat section, so it was a disaster."' },
  { id: 'overgeneral', name: 'Overgeneralisation', definition: 'Treating one event as a never-ending pattern.', example: '"She did not reply. Nobody ever wants to hear from me."' },
  { id: 'mindreading', name: 'Mind reading', definition: 'Assuming you know what someone thinks, without evidence and without checking.', example: '"He was quiet in the meeting; he thinks I am incompetent."' },
  { id: 'fortunetelling', name: 'Fortune telling', definition: 'Predicting a bad outcome as though it were established fact.', example: '"There is no point applying. I will not get it."' },
  { id: 'catastrophising', name: 'Catastrophising', definition: 'Treating the worst imaginable outcome as the likely one.', example: '"If I take sick leave I will lose my job and then my flat."' },
  { id: 'personalising', name: 'Personalisation', definition: 'Taking responsibility for something you did not control.', example: '"The team missed the deadline because of me."' },
  { id: 'shoulds', name: '"Should" statements', definition: 'Judging yourself against a rule whose only function is to produce guilt.', example: '"I should be able to handle this on my own."' },
  { id: 'filtering', name: 'Mental filtering', definition: 'Attending to one negative detail and discounting everything else.', example: 'Nine pieces of positive feedback and one criticism; only the criticism is remembered.' },
  { id: 'labelling', name: 'Labelling', definition: 'Converting a behaviour into a fixed identity.', example: '"I forgot the appointment. I am useless."' },
]

export const DISTORTION_BY_ID: Record<string, Distortion> = Object.fromEntries(DISTORTIONS.map((d) => [d.id, d]))

export interface Scenario {
  id: string
  situation: string
  thought: string
  /** The distortions a clinician would most likely identify. */
  distortions: string[]
  /** Facts available in the scenario that argue against the thought. */
  evidenceAgainst: string[]
  evidenceFor: string[]
  alternative: string
  /** What the loop does to behaviour if the thought is believed. */
  behaviouralConsequence: string
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'message',
    situation: 'You sent a friend a long message three days ago. No reply.',
    thought: 'They have finally realised I am not worth the effort. Everyone eventually does.',
    distortions: ['mindreading', 'overgeneral', 'fortunetelling'],
    evidenceAgainst: ['They replied warmly to the previous three messages.', 'They mentioned starting a new job the week before.', 'No one has actually said anything critical.'],
    evidenceFor: ['Three days is longer than they usually take.'],
    alternative: 'Three days is unusual for them, and they are in their first weeks of a new job. The most likely explanation is that they have not got to it yet. If I want to know, I can ask.',
    behaviouralConsequence: 'Withdraw first to avoid being rejected, which removes the contact that would have corrected the belief.',
  },
  {
    id: 'presentation',
    situation: 'You gave a presentation. Most of it went well; you lost your thread for about twenty seconds in the middle.',
    thought: 'It was a disaster and everyone saw me fall apart.',
    distortions: ['allornothing', 'filtering', 'catastrophising'],
    evidenceAgainst: ['Two colleagues said afterwards that it was useful.', 'The questions afterwards were about the content, not the pause.', 'You recovered and finished the remaining nine minutes.'],
    evidenceFor: ['You did lose your place and it was visible.'],
    alternative: 'There was a twenty-second stumble in a ten-minute talk that otherwise did what it needed to. That is a normal presentation, not a disaster.',
    behaviouralConsequence: 'Decline the next presentation, which prevents any experience that would contradict the prediction.',
  },
  {
    id: 'morning',
    situation: 'It is 11am on Saturday. You are still in bed and have cancelled plans.',
    thought: 'I should be able to just get up like everyone else. I am pathetic.',
    distortions: ['shoulds', 'labelling'],
    evidenceAgainst: ['You got up for work every day this week.', 'Sleep has been broken for a fortnight, which has a known effect on morning energy.', '"Everyone else" is an assumption about people whose mornings you cannot see.'],
    evidenceFor: ['You did cancel, and you did want to go.'],
    alternative: 'I am exhausted, I have been running on broken sleep, and I cancelled one thing. That is a tired person making a trade-off, not a character defect.',
    behaviouralConsequence: 'Stay in bed, lose the activity that might have lifted the day, and acquire more evidence for the label.',
  },
]

export interface RuminationParams {
  /** Tendency to dwell on causes and consequences of low mood, 0..1. */
  broodingTendency: number
  /** Whether an interruption strategy is applied, and which. */
  strategy: 'none' | 'distraction' | 'activation' | 'defusion' | 'problem-solving'
  cycles: number
}

export interface RuminationStep {
  cycle: number
  moodDrop: number
  mood: number
  accessibility: number
}

/**
 * The rumination loop: dwelling on low mood makes negative material more
 * accessible, which lowers mood, which invites more dwelling. Nolen-Hoeksema's
 * response-styles theory, rendered as a feedback loop.
 */
export function runRumination(p: RuminationParams): RuminationStep[] {
  const damp = p.strategy === 'none' ? 0 : p.strategy === 'distraction' ? 0.45 : p.strategy === 'activation' ? 0.6 : p.strategy === 'defusion' ? 0.55 : 0.7
  const out: RuminationStep[] = []
  let mood = 5
  let accessibility = 0.3
  for (let cycle = 1; cycle <= p.cycles; cycle++) {
    const brood = p.broodingTendency * (1 - damp)
    accessibility = Math.min(1, accessibility + brood * 0.22 * (1 - accessibility))
    const drop = accessibility * brood * 1.5
    mood = Math.max(0, mood - drop)
    out.push({ cycle, moodDrop: Number(drop.toFixed(3)), mood: Number(mood.toFixed(2)), accessibility: Number(accessibility.toFixed(3)) })
  }
  return out
}

export const STRATEGY_NOTES: Record<RuminationParams['strategy'], { label: string; note: string; evidence: string }> = {
  none: { label: 'No strategy', note: 'The loop runs uninterrupted.', evidence: 'Rumination prospectively predicts onset and duration of depressive episodes in longitudinal studies.' },
  distraction: {
    label: 'Distraction',
    note: 'Deliberately engaging attention elsewhere. Effective in the short term; does nothing about whatever the rumination is circling.',
    evidence: 'Experimental induction studies find distraction reduces the immediate mood effect of rumination compared with continued brooding.',
  },
  activation: {
    label: 'Behavioural activation',
    note: 'Doing something, specifically something that brings contact with reinforcement. Treats the loop by changing the situation rather than the thinking.',
    evidence: 'Behavioural activation performed comparably to cognitive therapy and to antidepressant medication in a randomised trial of more severe depression.',
  },
  defusion: {
    label: 'Mindful observation / defusion',
    note: 'Noticing the thought as a thought rather than arguing with it or following it. The mechanism mindfulness-based cognitive therapy claims.',
    evidence: 'MBCT reduced relapse compared with usual care in an individual-patient-data meta-analysis, with effects on rumination proposed as one mechanism.',
  },
  'problem-solving': {
    label: 'Concrete problem-solving',
    note: 'Converting "why am I like this" into "what is the next action". Changes rumination from abstract to concrete, which is the dimension that appears to matter.',
    evidence: 'Experimental work distinguishes abstract-evaluative from concrete-experiential self-focus, with only the former maintaining low mood.',
  },
}
