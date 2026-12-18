/**
 * Content integrity checks that do not need a TypeScript toolchain.
 *
 * Verifies that:
 *  - every paper id referenced in a lesson, question or lab exists in papers.ts
 *  - every question id referenced by a lesson exists in the question bank
 *  - every question's `lesson` points at a real lesson
 *  - every lab id referenced by a lesson experiment exists in the registry
 *  - no question or lesson id is duplicated
 *
 * Run with: npm run check:content
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const SRC = new URL('../src/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')

function read(rel) {
  return readFileSync(join(SRC, rel), 'utf8')
}

function listFiles(rel) {
  return readdirSync(join(SRC, rel)).map((f) => join(rel, f).replace(/\\/g, '/'))
}

const problems = []
const notes = []

/* ---- paper ids ---- */
const papersSrc = read('data/papers.ts')
const paperIds = new Set()
for (const m of papersSrc.matchAll(/^\s*id: '([a-zA-Z0-9]+)', authors:/gm)) paperIds.add(m[1])
if (paperIds.size < 50) problems.push(`Only ${paperIds.size} paper ids parsed from papers.ts — the parser may be out of date.`)

/* ---- lesson and question files ---- */
const lessonFiles = listFiles('data/lessons')
const questionFiles = listFiles('data/questions')
const labFiles = listFiles('labs').filter((f) => f.endsWith('.tsx'))
const simFiles = listFiles('sim').filter((f) => f.endsWith('.ts'))
const dataFiles = ['data/regions.ts', 'data/pathways.ts']

const lessonIds = new Set()
const questionIds = new Set()
const lessonRefs = new Map() // lesson id -> question ids it asks
const questionLessons = new Map() // question id -> lesson id
const labRefs = new Set()

for (const f of lessonFiles) {
  const src = read(f)
  // Lesson objects start with `id: 'x',` followed on a later line by `module:`
  for (const m of src.matchAll(/\n\s{4}id: '([a-z0-9-]+)',\n\s{4}module: (\d+),/g)) {
    if (lessonIds.has(m[1])) problems.push(`Duplicate lesson id: ${m[1]}`)
    lessonIds.add(m[1])
  }
  for (const m of src.matchAll(/lab: '([a-z0-9-]+)'/g)) labRefs.add(m[1])
}

for (const f of questionFiles) {
  const src = read(f)
  for (const m of src.matchAll(/\n\s{4}id: '([a-z0-9-]+)',\n\s{4}type: '([a-z]+)',\n\s{4}lesson: '([a-z0-9-]+)',/g)) {
    if (questionIds.has(m[1])) problems.push(`Duplicate question id: ${m[1]}`)
    questionIds.add(m[1])
    questionLessons.set(m[1], m[3])
  }
}

/* ---- which question ids do lessons ask for? ---- */
for (const f of lessonFiles) {
  const src = read(f)
  for (const m of src.matchAll(/\n\s{4}id: '([a-z0-9-]+)',\n\s{4}module:/g)) {
    const lessonId = m[1]
    const start = m.index
    const nextIdx = src.indexOf("\n    id: '", start + 10)
    const body = src.slice(start, nextIdx === -1 ? src.length : nextIdx)
    const asked = []
    for (const field of ['checks', 'quiz', 'questions']) {
      const fm = body.match(new RegExp(`${field}: \\[([^\\]]*)\\]`))
      if (fm) for (const q of fm[1].matchAll(/'([a-z0-9-]+)'/g)) asked.push(q[1])
    }
    lessonRefs.set(lessonId, asked)
  }
}

for (const [lessonId, asked] of lessonRefs) {
  for (const q of asked) {
    if (!questionIds.has(q)) problems.push(`Lesson ${lessonId} asks for missing question: ${q}`)
  }
}

for (const [qid, lid] of questionLessons) {
  if (!lessonIds.has(lid)) problems.push(`Question ${qid} points at missing lesson: ${lid}`)
}

const unusedQuestions = [...questionIds].filter((q) => ![...lessonRefs.values()].flat().includes(q))
if (unusedQuestions.length) notes.push(`${unusedQuestions.length} question(s) not referenced by any lesson: ${unusedQuestions.join(', ')}`)

/* ---- lab ids ---- */
// ---- Figures: every figure a lesson or question names must be registered, and every lecture should have one.
const diagramsSrc = read('ui/diagrams.tsx')
const registryBody = diagramsSrc.slice(diagramsSrc.indexOf('const DIAGRAMS'), diagramsSrc.indexOf('export function Figure'))
const figureNames = new Set([...registryBody.matchAll(/^\s*'?([a-z0-9-]+)'?: [A-Z]\w*,$/gm)].map((m) => m[1]))
if (figureNames.size < 3) problems.push('Could not parse the figure registry in ui/diagrams.tsx.')
for (const f of [...lessonFiles, ...questionFiles]) {
  for (const m of read(f).matchAll(/(?:figure|diagram): '([a-z0-9-]+)'/g)) {
    if (!figureNames.has(m[1])) problems.push(`${f} names an unregistered figure: ${m[1]}`)
  }
}
for (const f of lessonFiles) {
  const src = read(f)
  for (const m of src.matchAll(/\n    id: '([a-z0-9-]+)',[\s\S]*?\n    lecture: \[([\s\S]*?)\n    \],/g)) {
    if (!/kind: 'figure'/.test(m[2])) notes.push(`Lesson ${m[1]} has no figure in its visual lecture.`)
  }
}

const registrySrc = read('labs/registry.tsx')
const labIds = new Set()
for (const m of registrySrc.matchAll(/\n\s{4}id: '([a-z0-9-]+)',\n\s{4}title:/g)) labIds.add(m[1])
for (const l of labRefs) {
  if (!labIds.has(l)) problems.push(`Lesson experiment references missing lab: ${l}`)
}

/* ---- every referenced paper id must exist ---- */
const refSources = [...lessonFiles, ...questionFiles, ...labFiles, ...simFiles, ...dataFiles]
const referenced = new Map() // paper id -> files
for (const f of refSources) {
  let src
  try {
    src = read(f)
  } catch {
    continue
  }
  // refs: ['a', 'b'] and RefList ids={['a','b']} and Cite ids={['a']}
  for (const m of src.matchAll(/(?:refs|ids)(?::|=\{)\s*\[([^\]]*)\]/g)) {
    for (const q of m[1].matchAll(/'([a-zA-Z0-9]+)'/g)) {
      if (!referenced.has(q[1])) referenced.set(q[1], new Set())
      referenced.get(q[1]).add(f)
    }
  }
}

for (const [id, files] of referenced) {
  if (!paperIds.has(id)) problems.push(`Unknown paper id "${id}" referenced in: ${[...files].join(', ')}`)
}

const unusedPapers = [...paperIds].filter((p) => !referenced.has(p))
if (unusedPapers.length) notes.push(`${unusedPapers.length} paper(s) in the database are not cited anywhere in the curriculum.`)

/* ---- report ---- */
console.log(`Papers: ${paperIds.size}   Lessons: ${lessonIds.size}   Questions: ${questionIds.size}   Labs: ${labIds.size}`)
for (const n of notes) console.log(`  note: ${n}`)
if (problems.length) {
  for (const p of problems) console.error(`  FAIL: ${p}`)
  console.error(`\n${problems.length} problem(s) found.`)
  process.exit(1)
}
console.log('Content references all resolve.')
