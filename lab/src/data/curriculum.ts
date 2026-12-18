import type { Lesson, Module } from './types'
import { MODULES, MODULE_BY_ID, MODULE_BY_N, PHASES } from './modules'
import { FOUNDATION_LESSONS } from './lessons/foundations'
import { SYSTEMS_LESSONS } from './lessons/systems'
import { MIND_LESSONS } from './lessons/mind'
import { TREATMENT_LESSONS } from './lessons/treatment'
import { SUPPLEMENTARY_LESSONS } from './lessons/supplementary'

export { MODULES, MODULE_BY_ID, MODULE_BY_N, PHASES }

/** Every lesson, in curriculum order. */
export const LESSONS: Lesson[] = [...FOUNDATION_LESSONS, ...SYSTEMS_LESSONS, ...MIND_LESSONS, ...TREATMENT_LESSONS, ...SUPPLEMENTARY_LESSONS].sort((a, b) => a.module - b.module)

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]))

export function lessonsOf(moduleN: number): Lesson[] {
  return LESSONS.filter((l) => l.module === moduleN)
}

export function moduleOf(lesson: Lesson): Module {
  return MODULE_BY_N[lesson.module]
}

/** Flat ordered list of lesson ids: the learning path. */
export const PATH: string[] = LESSONS.map((l) => l.id)

export function nextLesson(id: string): Lesson | undefined {
  const i = PATH.indexOf(id)
  return i >= 0 && i < PATH.length - 1 ? LESSON_BY_ID[PATH[i + 1]] : undefined
}

export function prevLesson(id: string): Lesson | undefined {
  const i = PATH.indexOf(id)
  return i > 0 ? LESSON_BY_ID[PATH[i - 1]] : undefined
}

/** Total reading/working time, for the homepage. */
export const TOTAL_MINUTES = LESSONS.reduce((a, l) => a + l.minutes, 0)

/** Every concept tag used across the curriculum, for the mastery view. */
export const CONCEPTS: string[] = Array.from(new Set(LESSONS.flatMap((l) => l.concepts))).sort()

/** The date the curriculum's research was last reviewed. */
export const CURRICULUM_REVIEWED = LESSONS.map((l) => l.reviewed).sort().slice(-1)[0] ?? ''
