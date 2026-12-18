/**
 * Data model. Educational content, research publications, simulations,
 * quiz questions, evidence classifications and user progress are kept in
 * separate modules so each can grow without touching the others.
 */

/* ---------- Evidence ---------- */
export type EvidenceLevel = 'established' | 'strong' | 'emerging' | 'preliminary' | 'controversial' | 'hypothesis'

/** Where the evidence for a claim comes from. */
export type EvidenceSource = 'human-interventional' | 'human-observational' | 'animal' | 'computational' | 'mixed'

/* ---------- Research ---------- */
export type StudyDesign =
  | 'meta-analysis'
  | 'systematic-review'
  | 'rct'
  | 'cohort'
  | 'case-control'
  | 'cross-sectional'
  | 'gwas'
  | 'mendelian-randomization'
  | 'neuroimaging'
  | 'animal'
  | 'mechanistic-human'
  | 'case-report'
  | 'narrative-review'
  | 'guideline'
  | 'open-label'
  | 'reanalysis'

export interface Paper {
  id: string
  authors: string
  year: number
  title: string
  journal: string
  doi?: string
  pmid?: string
  url?: string
  design: StudyDesign
  population: 'human' | 'animal' | 'human+animal' | 'none'
  /** Sample size as reported, written as text (e.g. "n = 135,458 cases"); omitted when not a single figure. */
  n?: string
  evidence: EvidenceLevel
  topics: string[]
  regions?: string[]
  treatments?: string[]
  biomarkers?: string[]
  question: string
  methods: string
  findings: string
  limitations: string
  implications: string
  /** How the study fits the larger picture. */
  context?: string
  preprint?: boolean
  landmark?: boolean
  /** Date the summary was last checked against the source. */
  reviewed: string
}

/* ---------- Curriculum ---------- */
export type LevelText = { intuitive: string; scientific: string; advanced: string }

export interface Claim {
  text: string
  evidence: EvidenceLevel
  source: EvidenceSource
  refs: string[]
}

export type Block =
  | { kind: 'p'; html: string }
  | { kind: 'levels'; title?: string; levels: LevelText }
  | { kind: 'claim'; claim: Claim }
  | { kind: 'callout'; tone?: 'info' | 'warn' | 'violet' | 'rose'; title?: string; html: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'figure'; figure: string; caption?: string }
  | { kind: 'table'; head: string[]; rows: string[][]; caption?: string }
  | { kind: 'hypotheses'; items: { name: string; idea: string; support: string; against: string; evidence: EvidenceLevel }[] }

export interface LabTask {
  id: string
  text: string
}

export interface LessonExperiment {
  lab: string
  /** Optional preset passed to the lab. */
  preset?: string
  intro: string
  tasks?: LabTask[]
}

export interface Practical {
  scenario: string
  /** Question ids answered as part of the scenario. */
  questions: string[]
  synthetic: true
}

export interface Lesson {
  id: string
  module: number
  title: string
  summary: string
  minutes: number
  difficulty: 1 | 2 | 3
  reviewed: string
  objectives: string[]
  lecture: Block[]
  deepDive: Block[]
  experiment?: LessonExperiment
  /** Question ids asked inline after the lecture. */
  checks: string[]
  practical?: Practical
  keyPoints: string[]
  refs: string[]
  quiz: string[]
  concepts: string[]
}

export interface Module {
  n: number
  id: string
  title: string
  short: string
  blurb: string
  phase: 'Foundations' | 'Systems biology' | 'Mind and behaviour' | 'Detection and prevention' | 'Treatment' | 'Frontier'
  icon: string
  labs: string[]
  /** Topics in the full module scope (shown on the module page). */
  scope: string[]
}

/* ---------- Questions ---------- */
interface QBase {
  id: string
  prompt: string
  difficulty: 1 | 2 | 3
  concepts: string[]
  lesson: string
  explanation: string
  refs?: string[]
  /** Kind of reasoning tested, shown to the learner. */
  skill?: 'recall' | 'apply' | 'interpret-data' | 'predict' | 'evaluate-evidence' | 'integrate' | 'scenario'
  synthetic?: boolean
}
export interface MCQ extends QBase {
  type: 'mcq'
  options: { text: string; why: string }[]
  answer: number
}
export interface MultiQ extends QBase {
  type: 'multi'
  options: { text: string; why: string }[]
  answers: number[]
}
export interface OrderQ extends QBase {
  type: 'order'
  /** Items in the correct order; shown shuffled. */
  items: string[]
}
export interface MatchQ extends QBase {
  type: 'match'
  pairs: { left: string; right: string }[]
}
export interface SortQ extends QBase {
  type: 'sort'
  bins: string[]
  items: { text: string; bin: number }[]
}
export interface LabelQ extends QBase {
  type: 'label'
  diagram: string
  /** Pin positions (0..1 of the diagram box) with the correct label. */
  pins: { x: number; y: number; label: string }[]
  distractors?: string[]
}
export interface NumericQ extends QBase {
  type: 'numeric'
  answer: number
  tolerance: number
  unit?: string
  /** Data table shown with the prompt. */
  data?: { head: string[]; rows: (string | number)[][] }
}
export type Question = MCQ | MultiQ | OrderQ | MatchQ | SortQ | LabelQ | NumericQ

/* ---------- Brain ---------- */
export interface BrainRegion {
  id: string
  name: string
  abbr: string
  kind: 'cortex' | 'subcortical' | 'brainstem' | 'hypothalamic'
  color: string
  /** Right-hemisphere centre in mm (MNI-like); left is mirrored unless midline. */
  centre: [number, number, number]
  radii: [number, number, number]
  midline?: boolean
  networks: string[]
  function: string
  emotion: string
  connections: string
  depression: string
  evidenceType: string
  evidence: { level: EvidenceLevel; note: string }
  treatments: string
  refs: string[]
  /** Depression-associated direction of change in the overlay (illustrative). */
  finding?: 'up' | 'down' | 'mixed'
  target?: string[]
}
