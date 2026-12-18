import { CURRICULUM_REVIEWED, LESSONS } from '../data/curriculum'
import { PAPERS } from '../data/papers'
import { navigate } from '../app/router'
import { Callout, Panel } from '../ui/primitives'

const LINES: { where: string; what: string; contact: string; note?: string }[] = [
  { where: 'Anywhere', what: 'Local emergency services', contact: 'Your country’s emergency number — 112 across the EU and UK, 911 in the US and Canada, 000 in Australia', note: 'Use this if someone is in immediate danger.' },
  { where: 'Anywhere', what: 'Find a Helpline — directory of verified crisis lines by country', contact: 'findahelpline.com' },
  { where: 'Anywhere', what: 'International Association for Suicide Prevention crisis centre directory', contact: 'iasp.info/resources/Crisis_Centres' },
  { where: 'United States and Canada', what: 'Suicide & Crisis Lifeline', contact: 'Call or text 988' },
  { where: 'United Kingdom and Ireland', what: 'Samaritans', contact: 'Call 116 123, free, any time' },
  { where: 'United Kingdom', what: 'Shout', contact: 'Text SHOUT to 85258' },
  { where: 'Australia', what: 'Lifeline', contact: 'Call 13 11 14' },
  { where: 'Much of Europe', what: 'Emotional support helpline', contact: '116 123 — operated by different organisations in each country' },
]

export function SafetyPage() {
  return (
    <main className="page">
      <header className="page-head">
        <h1>Safety, scope and limits</h1>
        <p className="lede">
          What this site is, what it deliberately will not do, and where to get help. Read this before taking anything here as applying to you or to anyone
          you know.
        </p>
      </header>

      <Callout tone="rose" title="If you are in crisis right now">
        <p>
          If you are thinking about harming yourself, or you are worried about someone who is, please contact one of the services below or your local emergency
          number. Nothing on this site is a substitute for talking to a person who can help, and none of its simulations or quizzes can tell you anything about
          your own situation.
        </p>
      </Callout>

      <Panel title="Crisis and support lines">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Where</th>
                <th scope="col">Service</th>
                <th scope="col">How to reach it</th>
              </tr>
            </thead>
            <tbody>
              {LINES.map((l) => (
                <tr key={l.what + l.where}>
                  <th scope="row">{l.where}</th>
                  <td>
                    {l.what}
                    {l.note && <span className="tiny muted"> — {l.note}</span>}
                  </td>
                  <td>{l.contact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="tiny muted">
          This site cannot detect where you are and does not try to. Numbers change and services differ by country, so check the directories above for what is
          available where you live. If a listing here is out of date, trust the directory or your local health service over this page.
        </p>
      </Panel>

      <Panel title="What this site does not do">
        <ul>
          <li>
            <strong>It does not diagnose depression.</strong> No quiz, simulation or biomarker tool here says anything about whether you or anyone else has a
            depressive disorder. Diagnosis is a clinical judgement made by a qualified professional with a full history.
          </li>
          <li>
            <strong>Simulated biomarkers are not diagnostic tests.</strong> Every dataset in the biomarker laboratory is synthetic, generated from a seeded
            random number generator with effect sizes drawn from the published literature. No blood test, EEG measure or imaging marker is clinically validated
            for diagnosing depression — teaching why that is so is one of the main purposes of this course.
          </li>
          <li>
            <strong>Treatment simulations are educational models.</strong> The pharmacology laboratory shows pharmacokinetic curves and receptor occupancy
            from published population parameters. It cannot be used to choose a medication, set a dose, or plan a taper for any individual, and it deliberately
            produces no clinical prediction.
          </li>
          <li>
            <strong>Medication decisions require a prescriber.</strong> Starting, changing, or stopping an antidepressant — particularly stopping one — should
            be done with a qualified medical professional. Discontinuation effects are real, and the hyperbolic-taper material in Module 12 exists to explain
            the pharmacology, not to substitute for that conversation.
          </li>
          <li>
            <strong>Experimental treatments are labelled as experimental.</strong> Deep brain stimulation, psilocybin, ketamine outside its approved forms,
            anti-inflammatory treatment and closed-loop stimulation are investigational for depression. Where a treatment is approved in some jurisdictions and
            not others, or approved on evidence weaker than its reputation suggests, the course says so.
          </li>
          <li>
            <strong>It is not a substitute for care.</strong> Understanding the mechanisms of a condition is not treatment for it.
          </li>
        </ul>
      </Panel>

      <Panel title="How suicide and severe depression are handled here">
        <p className="small">
          Severe depression, suicidal ideation and the evidence on risk prediction are covered, because leaving them out would misrepresent the field. They are
          covered without method detail, without presenting risk-prediction models as usable on individuals — they are not, and the course explains the
          arithmetic of why — and without the implication that any measurement here could identify someone at risk. Crisis resources appear on this page and in
          the site footer on every screen.
        </p>
      </Panel>

      <Panel title="Research integrity rules this site follows">
        <ul className="small">
          <li>Every citation is a real publication. Authors, year, journal and title were checked against Crossref or PubMed by DOI or PMID.</li>
          <li>There is no live literature feed. The data layer and verification script are built so one could be added; pretending the site updates itself would be a fabrication.</li>
          <li>Preprints are labelled as not peer reviewed. Animal, human observational and human interventional evidence are distinguished on every claim.</li>
          <li>Conflicting findings are shown side by side rather than resolved silently — there is a page for them.</li>
          <li>Statistical significance is never presented as proof of causation, and effect sizes are given wherever a claim depends on magnitude.</li>
          <li>Where a finding rests on a small sample or has not been independently replicated, the lesson says so in the sentence that makes the claim.</li>
          <li>Each lesson records the date its research was last reviewed. Curriculum-wide: {CURRICULUM_REVIEWED}.</li>
        </ul>
        <p className="tiny muted">
          {PAPERS.length} publications and {LESSONS.length} lessons are in the library.{' '}
          <button className="link" onClick={() => navigate('/research')}>
            Browse the research explorer
          </button>
          .
        </p>
      </Panel>

      <Panel title="Simulation integrity rules">
        <ul className="small">
          <li>Every lab carries a model card naming the variables you manipulate, the assumptions behind the model, which relationships are modelled rather than measured, and what cannot be inferred.</li>
          <li>Synthetic datasets and simulated patient cases are flagged wherever they appear, including inside quiz questions.</li>
          <li>No simulation produces a clinical prediction for an individual. The stimulation laboratory deliberately shows field physics and protocol structure and no outcome at all.</li>
          <li>Where a model's parameters come from published measurements, the lab cites them; where a relationship is a teaching simplification, it says so.</li>
        </ul>
      </Panel>

      <Panel title="About this site">
        <p className="small">
          An independent educational project. It is not affiliated with any of the journals, institutions or research groups whose work it cites, and nothing
          here should be read as their endorsement. The course structure and teaching approach were inspired by the Subthalamic Lab, an interactive teaching
          site on deep brain stimulation for Parkinson's disease. The cortical surface mesh is reused under CC BY-SA 4.0, with the upstream credit chain in the
          attribution file shipped alongside it.
        </p>
        <p className="small">
          Mistakes are likely in a project of this size. Treat the summaries as this site's reading of each paper, not as the paper, and check the source before
          relying on anything.
        </p>
      </Panel>
    </main>
  )
}
