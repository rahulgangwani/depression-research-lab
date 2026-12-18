import { Suspense, lazy, useEffect, useState } from 'react'
import { navigate, useRoute, useScrollReset } from '../app/router'
import { progress, useProgress } from '../app/progress'
import { HomePage } from '../pages/HomePage'

/* Every page but the homepage is loaded on demand: the curriculum, the research
   library and the labs are large, and no visitor needs all of them at once. */
const CurriculumPage = lazy(() => import('../pages/CurriculumPage').then((m) => ({ default: m.CurriculumPage })))
const ModulePage = lazy(() => import('../pages/CurriculumPage').then((m) => ({ default: m.ModulePage })))
const LessonPage = lazy(() => import('../pages/LessonPage').then((m) => ({ default: m.LessonPage })))
const LabsIndex = lazy(() => import('../pages/LabsPage').then((m) => ({ default: m.LabsIndex })))
const LabPage = lazy(() => import('../pages/LabsPage').then((m) => ({ default: m.LabPage })))
const BrainPage = lazy(() => import('../pages/LabsPage').then((m) => ({ default: m.BrainPage })))
const ResearchExplorer = lazy(() => import('../pages/ResearchPage').then((m) => ({ default: m.ResearchExplorer })))
const PaperPage = lazy(() => import('../pages/ResearchPage').then((m) => ({ default: m.PaperPage })))
const DashboardPage = lazy(() => import('../pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const AssessmentsPage = lazy(() => import('../pages/AssessmentsPage').then((m) => ({ default: m.AssessmentsPage })))
const SafetyPage = lazy(() => import('../pages/SafetyPage').then((m) => ({ default: m.SafetyPage })))

const NAV: { path: string; label: string }[] = [
  { path: '/curriculum', label: 'Learning path' },
  { path: '/brain', label: 'Brain explorer' },
  { path: '/labs', label: 'Interactive labs' },
  { path: '/labs/biomarker', label: 'Biomarkers' },
  { path: '/labs/pharm', label: 'Treatments' },
  { path: '/research?view=latest', label: 'Latest research' },
  { path: '/assessments', label: 'Assessments' },
]

function Page() {
  const { path, segments, query } = useRoute()
  useScrollReset(path + query.toString())

  switch (segments[0]) {
    case undefined:
      return <HomePage />
    case 'curriculum':
      return <CurriculumPage />
    case 'module':
      return <ModulePage id={segments[1] ?? ''} />
    case 'lesson':
      return <LessonPage id={segments[1] ?? ''} />
    case 'labs':
      return segments[1] ? <LabPage id={segments[1]} /> : <LabsIndex />
    case 'brain':
      return <BrainPage />
    case 'research':
      return segments[1] ? <PaperPage id={segments[1]} /> : <ResearchExplorer />
    case 'dashboard':
      return <DashboardPage />
    case 'assessments':
      return <AssessmentsPage />
    case 'safety':
      return <SafetyPage />
    default:
      return (
        <main className="page">
          <h1>Page not found</h1>
          <p className="muted">Nothing lives at this address.</p>
          <button className="btn" onClick={() => navigate('/')}>
            Back to the start
          </button>
        </main>
      )
  }
}

export function App() {
  const p = useProgress()
  const { path, query } = useRoute()
  const [menu, setMenu] = useState(false)
  const [lessonPath, setLessonPath] = useState<string[]>([])
  const here = path + (query.toString() ? '?' + query.toString() : '')

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', p.settings.reduceMotion)
    document.documentElement.classList.toggle('large-text', p.settings.largeText)
  }, [p.settings.reduceMotion, p.settings.largeText])

  useEffect(() => {
    setMenu(false)
  }, [here])

  useEffect(() => {
    let live = true
    import('../data/curriculum').then((m) => {
      if (live) setLessonPath(m.PATH)
    })
    return () => {
      live = false
    }
  }, [])

  const done = lessonPath.filter((id) => p.done[id]).length

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <button className="brand" onClick={() => navigate('/')} aria-label="Home">
          <span className="brand-mark" aria-hidden>
            ◍
          </span>
          <span className="brand-text">
            <strong>Depression Research</strong>
            <span>&amp; Learning Laboratory</span>
          </span>
        </button>

        <nav className={'nav' + (menu ? ' open' : '')} aria-label="Main">
          {NAV.map((n) => (
            <button key={n.path} className={'nav-link' + (here === n.path || (n.path !== '/' && here.startsWith(n.path)) ? ' on' : '')} onClick={() => navigate(n.path)}>
              {n.label}
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <button className="nav-link" onClick={() => navigate('/dashboard')} title="Your progress dashboard">
            {lessonPath.length ? `${done}/${lessonPath.length}` : '—'}
          </button>
          <button
            className="icon-btn"
            title={p.settings.reduceMotion ? 'Animations are reduced' : 'Reduce animations'}
            aria-pressed={p.settings.reduceMotion}
            onClick={() => progress.setSetting('reduceMotion', !p.settings.reduceMotion)}
          >
            {p.settings.reduceMotion ? '⏸' : '▶'}
          </button>
          <button className="icon-btn menu-btn" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu(!menu)}>
            ☰
          </button>
        </div>
      </header>

      <div id="main">
        <Suspense fallback={<div className="page-loading">Loading…</div>}>
          <Page />
        </Suspense>
      </div>

      <footer className="footer">
        <div className="footer-cols">
          <div>
            <h4>This is an educational site</h4>
            <p className="tiny">
              It does not diagnose depression. Simulated biomarkers are not diagnostic tests, treatment models are teaching tools, and medication decisions
              require a qualified prescriber.
            </p>
            <button className="link" onClick={() => navigate('/safety')}>
              Full disclaimer, limits and crisis resources
            </button>
          </div>
          <div>
            <h4>If you need help now</h4>
            <p className="tiny">
              Contact your local emergency number, or a crisis line: 988 in the US and Canada, 116 123 in the UK and Ireland, 13 11 14 in Australia.
              findahelpline.com lists verified services by country.
            </p>
          </div>
          <div>
            <h4>Sections</h4>
            <div className="footer-links">
              <button className="link" onClick={() => navigate('/curriculum')}>
                Learning path
              </button>
              <button className="link" onClick={() => navigate('/labs')}>
                Interactive labs
              </button>
              <button className="link" onClick={() => navigate('/research')}>
                Research explorer
              </button>
              <button className="link" onClick={() => navigate('/research?view=debates')}>
                Where the field disagrees
              </button>
              <button className="link" onClick={() => navigate('/dashboard')}>
                Dashboard
              </button>
            </div>
          </div>
        </div>
        <p className="tiny muted">
          Progress is stored in this browser only; nothing is sent anywhere. Citations were verified against Crossref and PubMed. Cortical surface mesh reused
          under CC BY-SA 4.0 — see the attribution file.
        </p>
      </footer>
    </>
  )
}
