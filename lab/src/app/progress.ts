/**
 * Learner progress, kept in this browser only (localStorage). Nothing is sent
 * anywhere. The store is a small observable so any component can subscribe.
 */
import { useSyncExternalStore } from 'react'

export interface QuizAttempt {
  /** Fraction correct, 0..1 */
  score: number
  at: number
  /** Concepts the learner got wrong in this attempt. */
  missed: string[]
}

export interface Progress {
  v: 2
  /** lesson id -> highest-numbered step reached (1..9) */
  steps: Record<string, number>
  /** lesson id -> true once the final quiz has been passed */
  done: Record<string, boolean>
  /** quiz id (lesson id or assessment id) -> attempts */
  quizzes: Record<string, QuizAttempt[]>
  /** question id -> number of times answered correctly / total */
  questions: Record<string, { right: number; total: number }>
  /** lab id -> completed task ids */
  labTasks: Record<string, string[]>
  bookmarks: string[]
  /** recently opened paper ids, most recent first */
  recentPapers: string[]
  lastLesson?: string
  settings: { reduceMotion: boolean; largeText: boolean; level: 'intuitive' | 'scientific' | 'advanced' }
}

const KEY = 'depression-lab.progress.v2'

const empty = (): Progress => ({
  v: 2,
  steps: {},
  done: {},
  quizzes: {},
  questions: {},
  labTasks: {},
  bookmarks: [],
  recentPapers: [],
  settings: { reduceMotion: false, largeText: false, level: 'scientific' },
})

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw) as Partial<Progress>
    return { ...empty(), ...parsed, settings: { ...empty().settings, ...(parsed.settings ?? {}) } }
  } catch {
    return empty()
  }
}

let state: Progress = typeof localStorage === 'undefined' ? empty() : load()
const listeners = new Set<() => void>()

function commit(next: Progress) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage may be unavailable (private mode): progress then lasts for the session only */
  }
  listeners.forEach((l) => l())
}

export const progress = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  /** Mark that the learner reached a lesson step (1-based). */
  reachStep(lesson: string, step: number) {
    const cur = state.steps[lesson] ?? 0
    if (step <= cur && state.lastLesson === lesson) return
    commit({ ...state, steps: { ...state.steps, [lesson]: Math.max(cur, step) }, lastLesson: lesson })
  },
  recordQuestion(id: string, correct: boolean) {
    const cur = state.questions[id] ?? { right: 0, total: 0 }
    commit({ ...state, questions: { ...state.questions, [id]: { right: cur.right + (correct ? 1 : 0), total: cur.total + 1 } } })
  },
  recordQuiz(id: string, score: number, missed: string[], passes?: boolean) {
    const attempts = [...(state.quizzes[id] ?? []), { score, at: Date.now(), missed }]
    const done = passes ? { ...state.done, [id]: true } : state.done
    commit({ ...state, quizzes: { ...state.quizzes, [id]: attempts }, done })
  },
  completeLabTask(lab: string, task: string) {
    const cur = state.labTasks[lab] ?? []
    if (cur.includes(task)) return
    commit({ ...state, labTasks: { ...state.labTasks, [lab]: [...cur, task] } })
  },
  toggleBookmark(id: string) {
    const has = state.bookmarks.includes(id)
    commit({ ...state, bookmarks: has ? state.bookmarks.filter((b) => b !== id) : [...state.bookmarks, id] })
  },
  openPaper(id: string) {
    if (state.recentPapers[0] === id) return
    commit({ ...state, recentPapers: [id, ...state.recentPapers.filter((p) => p !== id)].slice(0, 24) })
  },
  setSetting<K extends keyof Progress['settings']>(k: K, v: Progress['settings'][K]) {
    commit({ ...state, settings: { ...state.settings, [k]: v } })
  },
  reset() {
    commit(empty())
  },
  export(): string {
    return JSON.stringify(state, null, 1)
  },
  /** Import a file written by export(). Quiz scores are kept, but marked imported. */
  import(json: string): { ok: boolean; message: string } {
    try {
      const parsed = JSON.parse(json) as Partial<Progress>
      if (!parsed || typeof parsed !== 'object' || !parsed.steps) return { ok: false, message: 'That file does not look like exported progress.' }
      commit({ ...empty(), ...parsed, v: 2, settings: { ...empty().settings, ...(parsed.settings ?? {}) } })
      return { ok: true, message: 'Progress imported.' }
    } catch {
      return { ok: false, message: 'Could not read that file.' }
    }
  },
}

export function useProgress(): Progress {
  return useSyncExternalStore(progress.subscribe, progress.get, progress.get)
}

/** Best score recorded for a quiz, or null. */
export function bestScore(p: Progress, id: string): number | null {
  const a = p.quizzes[id]
  if (!a?.length) return null
  return Math.max(...a.map((x) => x.score))
}

/** Mastery for a lesson: steps reached and quiz score combined. */
export function lessonMastery(p: Progress, lessonId: string, totalSteps: number): number {
  const steps = Math.min(p.steps[lessonId] ?? 0, totalSteps) / totalSteps
  const quiz = bestScore(p, lessonId) ?? 0
  return Math.round((steps * 0.45 + quiz * 0.55) * 100)
}
