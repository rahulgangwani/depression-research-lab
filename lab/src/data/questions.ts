import type { Question } from './types'
import { FOUNDATION_QUESTIONS } from './questions/foundations'
import { SYSTEMS_QUESTIONS } from './questions/systems'
import { MIND_QUESTIONS } from './questions/mind'
import { TREATMENT_QUESTIONS } from './questions/treatment'
import { SUPPLEMENTARY_QUESTIONS } from './questions/supplementary'

export const QUESTIONS: Question[] = [...FOUNDATION_QUESTIONS, ...SYSTEMS_QUESTIONS, ...MIND_QUESTIONS, ...TREATMENT_QUESTIONS, ...SUPPLEMENTARY_QUESTIONS]

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]))

export function questionsFor(ids: string[]): Question[] {
  return ids.map((id) => QUESTION_BY_ID[id]).filter(Boolean)
}

export const SKILL_LABEL: Record<NonNullable<Question['skill']>, string> = {
  recall: 'Recall',
  apply: 'Apply',
  'interpret-data': 'Interpret data',
  predict: 'Predict the outcome',
  'evaluate-evidence': 'Evaluate evidence',
  integrate: 'Integrate across modules',
  scenario: 'Clinical scenario',
}

export const TYPE_LABEL: Record<Question['type'], string> = {
  mcq: 'Multiple choice',
  multi: 'Select all that apply',
  order: 'Put in order',
  match: 'Match the pairs',
  sort: 'Sort into groups',
  label: 'Label the diagram',
  numeric: 'Calculate',
}

/** Questions tagged with a concept, for the mastery view and cross-module assessments. */
export function questionsByConcept(concept: string): Question[] {
  return QUESTIONS.filter((q) => q.concepts.includes(concept))
}
