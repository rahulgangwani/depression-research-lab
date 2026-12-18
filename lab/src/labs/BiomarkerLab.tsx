import { useMemo, useState } from 'react'
import {
  MARKERS,
  MARKER_BY_ID,
  bandPower,
  crossValidate,
  generateCohort,
  observedD,
  ppvAtPrevalence,
  scoreCohort,
  spectrum,
  syntheticEeg,
} from '../sim/biomarkers'
import { Confusion, LineChart, RocCurve, ScatterChart } from '../ui/charts'
import { Callout, Evidence, ModelCard, Readout, RefList, Segmented, Slider, SyntheticFlag, Toggle } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

type View = 'single' | 'model' | 'prevalence' | 'eeg'

export function BiomarkerLab({ preset, tasks }: LabProps) {
  const [view, setView] = useState<View>((preset as View) || 'single')
  const lab = useLabTasks('biomarker', tasks)

  const [nDepressed, setNDepressed] = useState(120)
  const [nControl, setNControl] = useState(120)
  const [seed, setSeed] = useState(42)
  const [marker, setMarker] = useState('crp')
  const [selected, setSelected] = useState<string[]>(['crp', 'hrv'])
  const [threshold, setThreshold] = useState(0.5)
  const [prevalence, setPrevalence] = useState(0.05)
  const [revealSubtypes, setRevealSubtypes] = useState(false)

  const cohort = useMemo(() => generateCohort({ nDepressed, nControl, seed }), [nDepressed, nControl, seed])
  const def = MARKER_BY_ID[marker]
  const d = useMemo(() => observedD(cohort, marker), [cohort, marker])

  const single = useMemo(() => scoreCohort(cohort, [marker], threshold), [cohort, marker, threshold])
  const model = useMemo(() => scoreCohort(cohort, selected.length ? selected : ['crp'], threshold), [cohort, selected, threshold])
  const cv = useMemo(() => crossValidate(cohort, selected.length ? selected : ['crp'], seed + 1), [cohort, selected, seed])

  const sens = model.tp + model.fn ? model.tp / (model.tp + model.fn) : 0
  const spec = model.tn + model.fp ? model.tn / (model.tn + model.fp) : 0
  const ppv = ppvAtPrevalence(sens, spec, prevalence)

  const [alpha, setAlpha] = useState(1)
  const [theta, setTheta] = useState(0.6)
  const [beta, setBeta] = useState(0.4)
  const [artifacts, setArtifacts] = useState(false)
  const eeg = useMemo(() => syntheticEeg({ seconds: 4, fs: 256, alpha, theta, beta, artifacts, seed: seed + 3 }), [alpha, theta, beta, artifacts, seed])
  const spec1 = useMemo(() => spectrum(eeg.v, 256), [eeg])
  const bands = useMemo(
    () => ({
      theta: bandPower(eeg.v, 256, 4, 8),
      alpha: bandPower(eeg.v, 256, 8, 13),
      beta: bandPower(eeg.v, 256, 13, 30),
    }),
    [eeg],
  )

  const toggleMarker = (id: string) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
    lab.complete('build-model')
  }

  const scatterGroups = useMemo(() => {
    const xs = (p: (typeof cohort)[number]) => p.bmi
    const ys = (p: (typeof cohort)[number]) => p.values[marker]
    if (revealSubtypes) {
      const by = (st: string) => cohort.filter((c) => c.subtype === st).map((c) => ({ x: xs(c), y: ys(c), id: c.id }))
      return [
        { name: 'Control', points: by('control'), symbol: 'circle' as const },
        { name: 'Depressed · inflammatory-metabolic', points: by('inflammatory-metabolic'), symbol: 'triangle' as const },
        { name: 'Depressed · melancholic-HPA', points: by('melancholic-hpa'), symbol: 'square' as const },
        { name: 'Depressed · neither', points: by('neither'), symbol: 'circle' as const },
      ]
    }
    return [
      { name: 'Control', points: cohort.filter((c) => c.group === 'control').map((c) => ({ x: xs(c), y: ys(c), id: c.id })), symbol: 'circle' as const },
      { name: 'Depressed', points: cohort.filter((c) => c.group === 'depressed').map((c) => ({ x: xs(c), y: ys(c), id: c.id })), symbol: 'triangle' as const },
    ]
  }, [cohort, marker, revealSubtypes])

  return (
    <LabFrame
      title="Biomarker analysis laboratory"
      subtitle="A synthetic cohort with realistic effect sizes. Build a classifier and find out what it would actually do in the world."
      wide
      headerRight={
        <Segmented
          value={view}
          onChange={(v) => {
            setView(v)
            lab.complete('view-' + v)
          }}
          label="View"
          options={[
            { value: 'single', label: 'One marker' },
            { value: 'model', label: 'Build a model' },
            { value: 'prevalence', label: 'Screening maths' },
            { value: 'eeg', label: 'EEG' },
          ]}
        />
      }
      controls={
        view === 'eeg' ? (
          <>
            <h4>Synthetic EEG</h4>
            <Slider label="Alpha (8–13 Hz) amplitude" value={alpha} min={0} max={2} step={0.05} onChange={setAlpha} format={(v) => v.toFixed(2)} />
            <Slider label="Theta (4–8 Hz) amplitude" value={theta} min={0} max={2} step={0.05} onChange={setTheta} format={(v) => v.toFixed(2)} />
            <Slider label="Beta (13–30 Hz) amplitude" value={beta} min={0} max={2} step={0.05} onChange={setBeta} format={(v) => v.toFixed(2)} />
            <Toggle label="Add eye-blink artifacts" checked={artifacts} onChange={(v) => (setArtifacts(v), lab.complete('artifacts'))} hint="Blinks are low-frequency and inflate theta power if not removed" />
            {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
          </>
        ) : (
          <>
            <h4>Cohort</h4>
            <Slider label="People with depression" value={nDepressed} min={20} max={400} step={10} onChange={setNDepressed} format={(v) => String(v)} />
            <Slider label="Controls" value={nControl} min={20} max={400} step={10} onChange={setNControl} format={(v) => String(v)} />
            <Slider label="Random seed" value={seed} min={1} max={99} step={1} onChange={(v) => (setSeed(v), lab.complete('reseed'))} format={(v) => String(v)} hint="Change it to draw a different sample from the same generator" />

            {view === 'single' && (
              <>
                <h4>Marker</h4>
                <select value={marker} onChange={(e) => (setMarker(e.currentTarget.value), lab.complete('pick-marker'))} aria-label="Marker">
                  {MARKERS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <Toggle label="Reveal hidden subtypes" checked={revealSubtypes} onChange={(v) => (setRevealSubtypes(v), lab.complete('reveal'))} hint="The generator assigned each simulated person a subtype" />
              </>
            )}

            {(view === 'model' || view === 'prevalence') && (
              <>
                <h4>Markers in the model</h4>
                <div className="chip-row vertical">
                  {MARKERS.map((m) => (
                    <button key={m.id} className={'chip' + (selected.includes(m.id) ? ' on' : '')} onClick={() => toggleMarker(m.id)} aria-pressed={selected.includes(m.id)}>
                      {m.name}
                    </button>
                  ))}
                </div>
                <Slider label="Decision threshold" value={threshold} min={-2} max={2} step={0.05} onChange={(v) => (setThreshold(v), lab.complete('threshold'))} format={(v) => v.toFixed(2)} hint="Score at or above this counts as a positive test" />
              </>
            )}

            {view === 'prevalence' && (
              <Slider
                label="Prevalence in the tested population"
                value={prevalence}
                min={0.005}
                max={0.5}
                step={0.005}
                onChange={(v) => (setPrevalence(v), lab.complete('prevalence'))}
                format={(v) => `${(v * 100).toFixed(1)}%`}
                hint="Research cohorts are near 50%. A general population is near 5%."
              />
            )}
            {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
          </>
        )
      }
      foot="Every number here comes from a generator seeded with effect sizes taken from the literature. No real person's data is used, and none of it can be applied to anyone."
    >
      <SyntheticFlag what="Synthetic cohort, generated in your browser" />

      {view === 'single' && (
        <>
          <ScatterChart
            groups={scatterGroups}
            xLabel="BMI (kg/m²)"
            yLabel={`${def.name} (${def.unit})`}
            alt={`Scatter of ${def.name} against BMI for the simulated cohort, by group.`}
            height={300}
          />
          <Readout
            items={[
              { label: 'Observed effect size (d)', value: d.toFixed(2) },
              { label: 'Best achievable AUC', value: single.auc.toFixed(3), tone: single.auc > 0.75 ? 'ok' : single.auc > 0.65 ? 'warn' : 'bad' },
              { label: 'Overlap between groups', value: `${(100 * (1 - Math.abs(d) / 3.5)).toFixed(0)}%`, tone: 'warn' },
              { label: 'Cohort', value: `${nDepressed} + ${nControl}` },
            ]}
          />
          <div className="panel">
            <div className="panel-head">
              <h4 style={{ margin: 0 }}>{def.name}</h4>
              <Evidence level="emerging" compact />
            </div>
            <div className="panel-body stack">
              <p className="small">
                <b>What is measured:</b> {def.measures}
              </p>
              <p className="small">
                <b>Proposed mechanism:</b> {def.mechanism}
              </p>
              <p className="small">
                <b>Evidence:</b> {def.evidence}
              </p>
              <p className="small">
                <b>Main limitation:</b> {def.limitation}
              </p>
              <RefList ids={def.refs} title="Where this comes from" />
            </div>
          </div>
          <Callout tone="warn" title="Why a real group difference is not a test">
            <p>
              The effect size here is about {Math.abs(d).toFixed(2)}. Effects of that size are genuinely there and reliably replicate in large samples — and they still leave the two distributions sitting almost on top of one another. A difference in means
              describes groups. A test has to work on one person, and for that it needs separation, not just a difference.
            </p>
            <p style={{ margin: 0 }}>
              Turn on <b>Reveal hidden subtypes</b> and look again. In this generator, inflammatory markers are elevated only in roughly a third of the depressed group, and the whole-group average dilutes them. That dilution is not an artefact of the
              simulation — it is the argument Lamers and colleagues made from latent-class analysis of real cohorts, and the reason the infliximab trial found benefit only in the high-CRP subgroup.
            </p>
          </Callout>
          <RefList ids={['lamers2013', 'raison2013', 'milaneschi2019']} />
        </>
      )}

      {view === 'model' && (
        <>
          <div className="split">
            <RocCurve points={model.roc} auc={model.auc} alt={`ROC curve for a model combining ${selected.length} markers, area under the curve ${model.auc.toFixed(3)}.`} operating={[1 - spec, sens]} />
            <Confusion tp={model.tp} fp={model.fp} fn={model.fn} tn={model.tn} />
          </div>
          <Readout
            items={[
              { label: 'Markers in model', value: String(selected.length || 1) },
              { label: 'AUC on this sample', value: model.auc.toFixed(3) },
              { label: 'AUC, training half', value: cv.trainAuc.toFixed(3), tone: 'warn' },
              { label: 'AUC, held-out half', value: cv.testAuc.toFixed(3), tone: cv.testAuc < cv.trainAuc - 0.05 ? 'bad' : 'ok' },
              { label: 'Optimism', value: (cv.trainAuc - cv.testAuc).toFixed(3) },
            ]}
          />
          <Callout tone="rose" title="The gap between those last two numbers is the whole problem">
            <p>
              The model was fitted on half the cohort and applied to the other half. The training number is always better, because some of what the model learned was noise specific to the people it was fitted on. Add more markers and watch both numbers
              move: the training AUC keeps climbing, while the held-out AUC stalls or falls.
            </p>
            <p style={{ margin: 0 }}>
              This is not hypothetical. Drysdale and colleagues reported four neurophysiological biotypes of depression with impressive classification accuracy in 2017; Dinga and colleagues reattempted the analysis in 2019 with more rigorous validation and
              found the clusters did not hold. Both papers are in the research explorer here. Reading them side by side is more instructive than reading either alone.
            </p>
          </Callout>
          <RefList ids={['drysdale2017', 'dinga2019', 'chekroud2024']} />
        </>
      )}

      {view === 'prevalence' && (
        <>
          <LineChart
            series={[
              {
                name: 'Positive predictive value',
                points: Array.from({ length: 60 }, (_, i) => {
                  const pv = 0.005 + (i / 59) * 0.495
                  return [pv * 100, ppvAtPrevalence(sens, spec, pv) * 100] as [number, number]
                }),
                color: 'var(--accent)',
                width: 2.4,
              },
            ]}
            xLabel="Prevalence in the tested population (%)"
            yLabel="Chance a positive test is right (%)"
            yDomain={[0, 100]}
            alt={`Positive predictive value against prevalence for a test with sensitivity ${(sens * 100).toFixed(0)} percent and specificity ${(spec * 100).toFixed(0)} percent.`}
            markers={[{ x: prevalence * 100, label: 'your setting' }]}
            legend={false}
            height={250}
          />
          <Readout
            items={[
              { label: 'Sensitivity', value: `${(sens * 100).toFixed(0)}%` },
              { label: 'Specificity', value: `${(spec * 100).toFixed(0)}%` },
              { label: 'Prevalence', value: `${(prevalence * 100).toFixed(1)}%` },
              { label: 'Positive predictive value', value: `${(ppv * 100).toFixed(0)}%`, tone: ppv < 0.3 ? 'bad' : ppv < 0.6 ? 'warn' : 'ok' },
              { label: 'Of 10,000 screened', value: `${Math.round((1 - spec) * (1 - prevalence) * 10000)} false positives` },
            ]}
          />
          <Callout title="Work the arithmetic through once and you will never forget it">
            <p>
              Screen 10,000 people at {(prevalence * 100).toFixed(1)}% prevalence with this model. About {Math.round(prevalence * 10000)} of them have the condition, and the test catches {Math.round(sens * prevalence * 10000)} of those. But{' '}
              {Math.round((1 - prevalence) * 10000)} do not have it, and {(100 - spec * 100).toFixed(0)}% of those test positive anyway: {Math.round((1 - spec) * (1 - prevalence) * 10000)} false alarms.
            </p>
            <p style={{ margin: 0 }}>
              So out of everyone who tests positive, only about {(ppv * 100).toFixed(0)}% actually have it. The test did not get worse. The sensitivity and specificity are identical to what they were in the research cohort. What changed is who you pointed
              it at — and that is why a biomarker validated in a 50/50 case-control sample can be nearly useless as a population screening tool.
            </p>
          </Callout>
        </>
      )}

      {view === 'eeg' && (
        <>
          <LineChart
            series={[{ name: 'EEG', points: eeg.t.slice(0, 1024).map((t, i) => [t, eeg.v[i]] as [number, number]), color: 'var(--accent)', width: 1 }]}
            xLabel="Time (s)"
            yLabel="Amplitude (µV, arbitrary)"
            alt="Four seconds of synthetic EEG built from band-limited oscillations plus noise."
            legend={false}
            height={180}
          />
          <LineChart
            series={[{ name: 'Power spectrum', points: spec1, color: 'var(--violet)', width: 2 }]}
            xLabel="Frequency (Hz)"
            yLabel="Power (arbitrary)"
            xDomain={[1, 40]}
            alt="Power spectrum of the synthetic EEG epoch, showing peaks at the frequencies you set."
            legend={false}
            height={200}
            bands={[
              { from: 4, to: 8, label: 'θ' },
              { from: 8, to: 13, label: 'α' },
              { from: 13, to: 30, label: 'β' },
            ]}
          />
          <Readout
            items={[
              { label: 'Theta power', value: bands.theta.toFixed(3) },
              { label: 'Alpha power', value: bands.alpha.toFixed(3) },
              { label: 'Beta power', value: bands.beta.toFixed(3) },
              { label: 'Theta/beta ratio', value: (bands.theta / Math.max(1e-6, bands.beta)).toFixed(2) },
            ]}
          />
          <Callout tone="warn" title="Where EEG biomarkers go wrong">
            <p>
              Turn on eye-blink artifacts and watch theta power rise without changing the theta slider at all. Blinks are large, low-frequency and frequent, and in a study that does not remove them carefully, a group that blinks more — because they are
              drowsier, or more anxious in the chair — will appear to have a neural difference.
            </p>
            <p style={{ margin: 0 }}>
              Frontal alpha asymmetry is the most-studied EEG marker in depression and a cautionary tale: decades of positive reports, followed by large registered studies that failed to find a reliable group difference. Treatment-prediction signals from
              EEG, like the ones tested in the EMBARC trial, remain under investigation rather than in clinical use.
            </p>
          </Callout>
          <RefList ids={['widge2019', 'wu2020']} />
        </>
      )}

      <ModelCard
        variables={[
          'Cohort sizes and the random seed used to draw the sample',
          'Which markers enter the classifier, and the decision threshold',
          'The prevalence of depression in the population you imagine testing',
        ]}
        assumptions={[
          'Marker effect sizes are set from published meta-analyses, but the distributions are Gaussian or log-normal by construction and real data are messier.',
          'Three hidden subtypes are built into the generator. Whether depression really has biological subtypes of this kind is an open question, not an established fact.',
          'Markers are generated independently except for a BMI confound on the inflammatory ones. Real markers are correlated in ways that change how much a combination adds.',
          'Group labels are perfectly known here. In real research the diagnosis itself is a judgement with imperfect reliability, which caps the accuracy any biomarker can show.',
        ]}
        modelled={[
          'Nothing in this cohort was measured. Every value was drawn from a distribution.',
          'The classifier is a simple standardised sum, not the regularised models used in real prediction studies.',
          'The subtype structure is a teaching device for the dilution effect; the subtype labels used here are not validated clinical categories.',
        ]}
        notInferable={[
          'Whether any particular person has depression',
          'That any of these markers is ready for clinical use — none is currently validated for diagnosis',
          'The accuracy a real version of this model would achieve',
        ]}
        refs={['lamers2013', 'drysdale2017', 'dinga2019', 'osimo2019']}
      />
    </LabFrame>
  )
}
