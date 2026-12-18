/**
 * Circadian and sleep model for the Chronobiology Laboratory.
 *
 * Implements the two-process structure described by Borbély (1982): a
 * homeostatic sleep pressure (process S) that rises while awake and falls while
 * asleep, interacting with a circadian process (process C) that sets the
 * thresholds for falling asleep and waking. Light shifts the circadian phase
 * through a simplified phase–response curve: light in the late night/early
 * morning advances the clock, light in the evening delays it.
 *
 * Qualitatively this reproduces jet lag, shift-work misalignment, delayed sleep
 * phase, and the transient antidepressant effect of sleep deprivation (modelled
 * here as high sleep pressure, after Wu & Bunney 1990). It does not predict any
 * individual's sleep, and the mood readout is a teaching device, not a
 * validated relationship.
 */

export interface CircadianParams {
  /** Intrinsic period of the clock, hours (human average is slightly over 24). */
  tau: number
  /** Target bedtime, clock hours. */
  bedtime: number
  /** Target wake time, clock hours. */
  waketime: number
  /** Daytime light exposure, lux-equivalent on a 0..3 scale. */
  dayLight: number
  /** Evening screen/indoor light, 0..3. */
  eveningLight: number
  /** Morning bright-light therapy, 0..3, given at wake time for 30 min. */
  morningTherapy: number
  /** Melatonin-like intervention taken before bed, 0..1. */
  melatonin: number
  /** Nights of total sleep deprivation at the start of the run. */
  sleepDeprivationNights: number
  /** Homeostatic build-up rate multiplier, 0.5..1.5. */
  sRate: number
}

export const DEFAULT_CIRCADIAN: CircadianParams = {
  tau: 24.2,
  bedtime: 23,
  waketime: 7,
  dayLight: 1.2,
  eveningLight: 1.0,
  morningTherapy: 0,
  melatonin: 0,
  sleepDeprivationNights: 0,
  sRate: 1,
}

export interface CircadianSample {
  /** Hours since the start of the run. */
  t: number
  clockHour: number
  /** Process S: homeostatic sleep pressure, 0..1. */
  s: number
  /** Process C: circadian alertness component, -1..1. */
  c: number
  asleep: boolean
  /** Circadian phase in hours relative to clock time; negative = advanced. */
  phaseShift: number
  melatoninLevel: number
  coreTemp: number
  /** Illustrative mood index, 0..1. */
  mood: number
  /** Sleep stage when asleep: 0 wake, 1 light, 2 slow-wave, 3 REM. */
  stage: 0 | 1 | 2 | 3
}

const mod24 = (h: number) => ((h % 24) + 24) % 24

/**
 * Simplified phase–response curve to light. Returns hours of phase shift per
 * hour of exposure at unit intensity. Negative values advance the clock.
 */
export function prc(circadianTime: number): number {
  // Circadian time 0 = core temperature minimum (roughly 2 h before habitual wake).
  const ct = mod24(circadianTime)
  // Advance zone just after the temperature minimum, delay zone before it.
  return -0.09 * Math.sin((ct / 24) * 2 * Math.PI)
}

export function runCircadian(p: CircadianParams, days = 7, dt = 0.1): CircadianSample[] {
  const out: CircadianSample[] = []
  let s = 0.35
  let phase = 0 // hours of shift of the internal clock relative to clock time
  let asleep = false
  let sleepElapsed = 0
  let mood = 0.55
  const tempMinBase = p.waketime - 2

  for (let i = 0; i * dt <= days * 24; i++) {
    const t = i * dt
    const clockHour = mod24(t)
    const day = Math.floor(t / 24)
    const deprived = day < p.sleepDeprivationNights

    // Internal circadian time accounts for the accumulated phase shift and the
    // intrinsic period drifting away from 24 h when light is weak.
    const internalHour = mod24(clockHour - phase)
    const c = Math.cos(((internalHour - (tempMinBase + 4)) / 24) * 2 * Math.PI)

    // Light exposure at this hour.
    const inBedWindow = p.bedtime < p.waketime ? clockHour >= p.bedtime && clockHour < p.waketime : clockHour >= p.bedtime || clockHour < p.waketime
    let light = 0
    if (!asleep) {
      if (clockHour >= p.waketime && clockHour < p.waketime + 0.5) light += p.morningTherapy * 3
      if (clockHour >= p.waketime && clockHour < p.bedtime) light += p.dayLight
      if (clockHour >= p.bedtime - 3 && clockHour < p.bedtime) light += p.eveningLight
    }
    // Free-running drift plus light-driven entrainment.
    const drift = (p.tau - 24) / 24
    phase += dt * (drift + light * prc(internalHour - tempMinBase) * (1 - 0.35 * p.melatonin))
    // Melatonin taken in the evening advances the clock slightly.
    if (p.melatonin > 0 && clockHour >= p.bedtime - 1 && clockHour < p.bedtime) phase -= dt * 0.05 * p.melatonin

    // Sleep gating: fall asleep in the bed window when pressure exceeds the
    // circadian-modulated threshold; wake when pressure drops below the lower threshold.
    const upper = 0.62 - 0.22 * c
    const lower = 0.22 - 0.18 * c
    if (!asleep && inBedWindow && !deprived && s > upper) {
      asleep = true
      sleepElapsed = 0
    } else if (asleep && (s < lower || !inBedWindow)) {
      asleep = false
    }
    if (deprived) asleep = false

    s += dt * (asleep ? -s / 2.6 : ((1 - s) / 14.4) * p.sRate)
    s = Math.max(0, Math.min(1, s))
    if (asleep) sleepElapsed += dt

    // Sleep architecture: slow-wave sleep dominates early (driven by process S),
    // REM later and more strongly when circadian phase favours it. Shortened REM
    // latency is a classic (though non-specific) finding in depression.
    let stage: CircadianSample['stage'] = 0
    if (asleep) {
      const cycle = (sleepElapsed % 1.5) / 1.5
      const early = Math.exp(-sleepElapsed / 2.4)
      if (cycle > 0.74) stage = 3
      else if (cycle > 0.3 && Math.random() < 0.55 + 0.4 * early) stage = 2
      else stage = 1
      if (!(cycle > 0.74) && early < 0.35 && cycle > 0.6) stage = 3
    }

    const melatoninLevel = Math.max(0, Math.cos(((internalHour - (tempMinBase + 1)) / 24) * 2 * Math.PI)) ** 2 * (1 + 0.6 * p.melatonin) * (light > 1.5 ? 0.35 : 1)
    const coreTemp = 36.8 + 0.42 * c

    // Illustrative mood: better with aligned phase, adequate sleep and light;
    // sleep deprivation gives a transient lift that reverses after recovery sleep.
    const misalignment = Math.min(1, Math.abs(phase) / 4)
    const sleepDebt = Math.max(0, s - 0.55)
    const deprivationLift = deprived ? 0.22 * Math.min(1, sleepElapsed === 0 ? (t % 24) / 12 : 0) + 0.18 : 0
    const target = 0.68 - 0.3 * misalignment - 0.45 * sleepDebt + 0.1 * Math.min(1, p.dayLight / 2) + 0.12 * Math.min(1, p.morningTherapy / 2) + deprivationLift
    mood += dt * ((target - mood) / 10)

    if (i % Math.round(0.25 / dt) === 0) out.push({ t, clockHour, s, c, asleep, phaseShift: phase, melatoninLevel, coreTemp, mood: Math.max(0, Math.min(1, mood)), stage })
  }
  return out
}

/** Summarise a run: total sleep per night, mid-sleep time, final phase shift. */
export function summarise(samples: CircadianSample[]): { nights: { night: number; hours: number; midSleep: number; remFraction: number; swsFraction: number }[]; finalPhase: number; meanMood: number } {
  const nights: { night: number; hours: number; midSleep: number; remFraction: number; swsFraction: number }[] = []
  if (!samples.length) return { nights, finalPhase: 0, meanMood: 0 }
  const dt = samples[1].t - samples[0].t
  const byNight = new Map<number, CircadianSample[]>()
  for (const s of samples) {
    if (!s.asleep) continue
    // Attribute sleep before noon to the previous night.
    const night = Math.floor((s.t + 12) / 24)
    const arr = byNight.get(night) ?? []
    arr.push(s)
    byNight.set(night, arr)
  }
  for (const [night, arr] of [...byNight.entries()].sort((a, b) => a[0] - b[0])) {
    const hours = arr.length * dt
    const mid = arr.length ? mod24(arr[Math.floor(arr.length / 2)].t) : 0
    const rem = arr.filter((a) => a.stage === 3).length / Math.max(1, arr.length)
    const sws = arr.filter((a) => a.stage === 2).length / Math.max(1, arr.length)
    nights.push({ night, hours, midSleep: mid, remFraction: rem, swsFraction: sws })
  }
  return {
    nights,
    finalPhase: samples[samples.length - 1].phaseShift,
    meanMood: samples.reduce((a, b) => a + b.mood, 0) / samples.length,
  }
}
