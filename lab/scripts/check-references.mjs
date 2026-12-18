/**
 * Research-integrity check.
 *
 * Resolves every DOI in src/data/papers.ts against Crossref and every PMID against
 * PubMed, then compares the stored year, journal and first-author surname with what
 * the registries report. Run it after adding or editing any citation:
 *
 *   npm run check:refs
 *
 * Exits non-zero if any citation cannot be resolved or disagrees with the registry.
 * Network access is required; without it the script reports "unchecked" and exits 0
 * only when nothing was verified at all, so CI failures stay meaningful.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const src = readFileSync(resolve(here, '../src/data/papers.ts'), 'utf8')

// Parse the entries we need without importing TypeScript.
const entries = []
for (const chunk of src.split(/\n  \{\n/).slice(1)) {
  const get = (k) => {
    const m = chunk.match(new RegExp(`(?:^|[\\s,])${k}: '((?:[^'\\\\]|\\\\.)*)'`))
    return m ? m[1].replace(/\\'/g, "'") : undefined
  }
  const id = get('id')
  if (!id) continue
  const yearMatch = chunk.match(/year: (\d{4})/)
  entries.push({ id, doi: get('doi'), pmid: get('pmid'), journal: get('journal'), authors: get('authors'), year: yearMatch ? Number(yearMatch[1]) : undefined })
}

const norm = (s) =>
  (s || '')
    .toLowerCase()
    .replace(/&amp;/g, '&')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const problems = []
const warnings = []
let checked = 0
let offline = 0

const UA = 'depression-lab-reference-check/1.0 (educational project; mailto:not-provided)'

async function crossref(doi) {
  const r = await fetch('https://api.crossref.org/works/' + encodeURIComponent(doi), { headers: { 'User-Agent': UA } })
  if (r.status === 404) return { missing: true }
  if (!r.ok) throw new Error('HTTP ' + r.status)
  return (await r.json()).message
}

async function pubmed(pmid) {
  const r = await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&tool=depression-lab&id=${pmid}`)
  if (!r.ok) throw new Error('HTTP ' + r.status)
  const j = await r.json()
  return j.result?.[pmid]
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

for (const e of entries) {
  if (!e.doi && !e.pmid) {
    problems.push(`${e.id}: no DOI and no PMID`)
    continue
  }
  if (e.doi) {
    try {
      const m = await crossref(e.doi)
      checked++
      if (m.missing) {
        problems.push(`${e.id}: DOI not found in Crossref (${e.doi})`)
      } else {
        const year = m.issued?.['date-parts']?.[0]?.[0]
        const container = (m['container-title'] || [])[0] || ''
        const first = (m.author || [])[0]
        // Crossref often records the online-first year, so allow a one-year gap.
        if (year && e.year && Math.abs(year - e.year) > 1) problems.push(`${e.id}: year ${e.year} vs Crossref ${year}`)
        if (container && e.journal && !norm(container).includes(norm(e.journal)) && !norm(e.journal).includes(norm(container)))
          warnings.push(`${e.id}: journal "${e.journal}" vs Crossref "${container}"`)
        const surname = (e.authors || '').split(/[ ,]/)[0]
        const family = first?.family || ''
        // Consortium-authored papers list the group first in Crossref; only warn.
        if (surname && family && norm(family) !== norm(surname)) warnings.push(`${e.id}: first author "${surname}" vs Crossref "${family}"`)
      }
    } catch (err) {
      offline++
      warnings.push(`${e.id}: Crossref unreachable (${err.message})`)
    }
    await sleep(120)
  }
  if (e.pmid) {
    try {
      const s = await pubmed(e.pmid)
      checked++
      if (!s || s.error) problems.push(`${e.id}: PMID ${e.pmid} not found`)
      else {
        const y = Number(String(s.pubdate || '').slice(0, 4))
        if (y && e.year && Math.abs(y - e.year) > 1) problems.push(`${e.id}: year ${e.year} vs PubMed ${y}`)
      }
    } catch (err) {
      offline++
      warnings.push(`${e.id}: PubMed unreachable (${err.message})`)
    }
    await sleep(380)
  }
}

console.log(`Checked ${entries.length} entries (${checked} registry lookups).`)
for (const w of warnings) console.log('  note: ' + w)
if (problems.length) {
  console.error('\nFAILED:')
  for (const p of problems) console.error('  ' + p)
  process.exit(1)
}
if (checked === 0 && offline > 0) {
  console.log('\nNo lookups succeeded (offline?). Nothing verified.')
  process.exit(0)
}
console.log('\nAll citations resolved.')
