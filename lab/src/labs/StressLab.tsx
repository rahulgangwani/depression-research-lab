import { useMemo, useState } from 'react'
import { DEFAULT_HPA, dailyStressors, dstResponse, runHpa, type HpaParams, type Stressor } from '../sim/hpa'
import { LineChart } from '../ui/charts'
import { Callout, ModelCard, Readout, RefList, Segmented, Slider, SyntheticFlag } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

type Scenario = 'acute' | 'chronic' | 'dst' | 'circadian'

export function StressLab({ preset, tasks }: LabProps) {
  const [params, setParams] = useState<HpaParams>({ ...DEFAULT_HPA })
  const [scenario, setScenario] = useState<Scenario>((preset as Scenario) || 'acute')
  const [magnitude, setMagnitude] = useState(1.6)
  const [days, setDays] = useState(14)
  const lab = useLabTasks('hpa', tasks)

  const stressors: Stressor[] = useMemo(() => {
    if (scenario === 'acute') return [{ at: 10, duration: 0.5, magnitude, label: 'stressor' }]
    if (scenario === 'chronic') return dailyStressors(days, magnitude)
    return []
  }, [scenario, magnitude, days])

  const hours = scenario === 'chronic' ? days * 24 + 48 : scenario === 'circadian' ? 72 : 36
  const run = useMemo(() => runHpa(params, stressors, hours, 0.01, scenario === 'chronic' ? 0.4 : 0.1), [params, stressors, hours, scenario])
  const dst = useMemo(() => (scenario === 'dst' ? dstResponse(params) : []), [params, scenario])

  // A healthy comparison run with intact feedback, for side-by-side contrast.
  const healthy = useMemo(() => runHpa({ ...DEFAULT_HPA, peakHour: params.peakHour }, stressors, hours, 0.01, scenario === 'chronic' ? 0.4 : 0.1), [stressors, hours, params.peakHour, scenario])
  const dstHealthy = useMemo(() => (scenario === 'dst' ? dstResponse({ ...DEFAULT_HPA }) : []), [scenario])

  const suppressed = dst.length ? dst[dst.length - 1].cortisol < 0.18 : null

  return (
    <LabFrame
      title="Stress laboratory: the HPA axis"
      subtitle="Introduce a stressor, watch the hormonal cascade, then break the feedback loop and see what changes."
      wide
      headerRight={
        <Segmented
          value={scenario}
          onChange={(s) => {
            setScenario(s)
            lab.complete('scenario-' + s)
          }}
          label="Experiment"
          options={[
            { value: 'acute', label: 'Acute stressor' },
            { value: 'chronic', label: 'Chronic stress' },
            { value: 'circadian', label: 'Daily rhythm' },
            { value: 'dst', label: 'Suppression test' },
          ]}
        />
      }
      controls={
        <>
          {(scenario === 'acute' || scenario === 'chronic') && (
            <>
              <h4>Stressor</h4>
              <Slider label="Magnitude" value={magnitude} min={0} max={3} step={0.1} onChange={setMagnitude} format={(v) => v.toFixed(1)} hint={scenario === 'chronic' ? 'Applied once daily at 10:00' : 'A single 30-minute stressor at 10:00'} />
              {scenario === 'chronic' && <Slider label="Duration" value={days} min={1} max={30} step={1} unit=" days" onChange={setDays} />}
            </>
          )}

          <h4>Axis parameters</h4>
          <Slider
            label="Feedback strength"
            value={params.feedbackStrength}
            min={0}
            max={2}
            step={0.05}
            onChange={(v) => {
              setParams({ ...params, feedbackStrength: v })
              if (v < 0.5) lab.complete('weak-feedback')
            }}
            format={(v) => `${(v * 100).toFixed(0)}%`}
            hint="Hippocampal and prefrontal inhibition of the PVN"
          />
          <Slider
            label="Glucocorticoid receptor function"
            value={params.grFunction}
            min={0.2}
            max={1.2}
            step={0.05}
            onChange={(v) => {
              setParams({ ...params, grFunction: v })
              if (v < 0.6) lab.complete('gr-resistance')
            }}
            format={(v) => `${(v * 100).toFixed(0)}%`}
            hint="Below about 60% is the model's 'glucocorticoid resistance'"
          />
          <Slider label="Limbic (amygdala) drive" value={params.limbicDrive} min={0} max={2} step={0.05} onChange={(v) => setParams({ ...params, limbicDrive: v })} format={(v) => `${(v * 100).toFixed(0)}%`} />
          <Slider label="Adrenal output gain" value={params.adrenalGain} min={0.3} max={2} step={0.05} onChange={(v) => setParams({ ...params, adrenalGain: v })} format={(v) => `${(v * 100).toFixed(0)}%`} />
          <Slider label="GR degradation by sustained cortisol" value={params.grDegradation} min={0} max={1} step={0.05} onChange={(v) => setParams({ ...params, grDegradation: v })} format={(v) => v.toFixed(2)} hint="How fast chronic load erodes the brake" />

          <h4>Circadian</h4>
          <Slider label="Circadian drive" value={params.circadianDrive} min={0} max={2} step={0.05} onChange={(v) => setParams({ ...params, circadianDrive: v })} format={(v) => `${(v * 100).toFixed(0)}%`} />
          <Slider label="Peak hour" value={params.peakHour} min={4} max={12} step={0.5} onChange={(v) => setParams({ ...params, peakHour: v })} format={(v) => `${Math.floor(v)}:${v % 1 ? '30' : '00'}`} />

          <button className="btn small ghost" style={{ marginTop: 10 }} onClick={() => setParams({ ...DEFAULT_HPA })}>
            Reset to healthy axis
          </button>

          {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
        </>
      }
      foot="Arbitrary units, scaled so a healthy morning cortisol peak is about 1.0. Equation structure follows published HPA models; parameters are chosen for legibility, not fitted to data."
    >
      {scenario !== 'dst' ? (
        <>
          <LineChart
            series={[
              { name: 'CRH', points: run.series.map((s) => [s.t, s.crh]), color: 'var(--amber)' },
              { name: 'ACTH', points: run.series.map((s) => [s.t, s.acth]), color: 'var(--violet)' },
              { name: 'Cortisol', points: run.series.map((s) => [s.t, s.cortisol]), color: 'var(--accent)', width: 2.6 },
              { name: 'GR function', points: run.series.map((s) => [s.t, s.gr]), color: 'var(--blue)', dash: '6 4' },
            ]}
            xLabel="Hours"
            yLabel="Level"
            unit="a.u."
            alt="Time course of CRH, ACTH, cortisol and glucocorticoid receptor function."
            height={270}
            bands={stressors.slice(0, 32).map((s) => ({ from: s.at, to: s.at + s.duration, color: 'rgba(255,138,166,0.12)' }))}
          />
          <Readout
            items={[
              { label: 'Peak cortisol', value: run.peak.toFixed(2), tone: run.peak > 1.5 ? 'bad' : run.peak > 1.1 ? 'warn' : 'ok' },
              { label: 'Mean cortisol', value: run.meanCortisol.toFixed(2) },
              { label: 'Recovery time', value: run.recoveryHours === null ? 'not reached' : run.recoveryHours.toFixed(1) + ' h', tone: run.recoveryHours === null ? 'bad' : run.recoveryHours > 4 ? 'warn' : 'ok' },
              { label: 'Final GR function', value: (run.finalGr * 100).toFixed(0) + '%', tone: run.finalGr < 0.6 ? 'bad' : run.finalGr < 0.85 ? 'warn' : 'ok' },
              { label: 'Allostatic load index', value: run.series.length ? run.series[run.series.length - 1].load.toFixed(1) : '0', tone: (run.series[run.series.length - 1]?.load ?? 0) > 20 ? 'bad' : undefined },
            ]}
          />

          {scenario === 'acute' && (
            <Callout title="Read the cascade, not just the peak">
              <p>
                Note the order and the delays. CRH responds almost immediately, ACTH follows within minutes, and cortisol peaks roughly 15–30 minutes after the stressor, because the adrenal gland has to synthesise it rather than release a store. In the model, that
                delay comes from the different time constants of each compartment.
              </p>
              <p style={{ margin: 0 }}>
                Now the question that matters: how long does it take to come back down? With a healthy axis, recovery is a couple of hours. Drop feedback strength to 30% and run it again. The peak barely changes, but the response never ends. The pathology in chronic
                stress is in the termination, not the activation.
              </p>
            </Callout>
          )}

          {scenario === 'chronic' && (
            <>
              <LineChart
                series={[
                  { name: 'This axis: cortisol', points: run.series.map((s) => [s.t / 24, s.cortisol]), color: 'var(--accent)' },
                  { name: 'Healthy axis: cortisol', points: healthy.series.map((s) => [s.t / 24, s.cortisol]), color: 'var(--muted)', dash: '4 4' },
                  { name: 'This axis: GR function', points: run.series.map((s) => [s.t / 24, s.gr]), color: 'var(--blue)', width: 2.4 },
                ]}
                xLabel="Days"
                yLabel="Level"
                alt="Cortisol and glucocorticoid receptor function across repeated daily stressors, compared with a healthy axis."
                height={240}
              />
              <Callout tone="warn" title="The loop that closes on itself">
                <p>
                  Sustained cortisol reduces GR function in this model, which weakens feedback, which sustains cortisol further. That self-reinforcing loop is the structural feature behind McEwen's allostatic-load idea and Holsboer's corticosteroid-receptor
                  hypothesis: the damage comes from responses that are repeated and not switched off, not from the hormone itself, which is essential and adaptive.
                </p>
                <p style={{ margin: 0 }}>
                  Try this: set GR degradation to 0 and run 30 days of the same stressor. The axis handles it. Then set it to 1.0. Same stressor, different outcome. That is a model of individual vulnerability, and the reason the same life events affect people so
                  differently.
                </p>
              </Callout>
            </>
          )}

          {scenario === 'circadian' && (
            <Callout tone="violet" title="Before any stressor, there is a rhythm">
              <p>
                With no stressors at all, cortisol still rises sharply before waking and falls through the evening. This is driven by the suprachiasmatic nucleus, not by events. The sharp post-waking rise is the cortisol awakening response, which is one of the more
                studied candidate biomarkers.
              </p>
              <p style={{ margin: 0 }}>
                Shift the peak hour and watch the whole curve move. This is what happens in shift work and jet lag, and it is one reason circadian disruption and HPA findings in depression are entangled: measure cortisol at a fixed clock time in someone whose
                internal clock has shifted, and you will measure the wrong part of their rhythm.
              </p>
            </Callout>
          )}
        </>
      ) : (
        <>
          <div className="row">
            <SyntheticFlag what="Simulated test result" />
          </div>
          <LineChart
            series={[
              { name: 'This axis', points: dst.map((d) => [d.hour - 23, d.cortisol]), color: 'var(--accent)' },
              { name: 'Healthy axis', points: dstHealthy.map((d) => [d.hour - 23, d.cortisol]), color: 'var(--muted)', dash: '5 4' },
            ]}
            xLabel="Hours after dexamethasone (given at 23:00)"
            yLabel="Cortisol"
            unit="a.u."
            alt="Cortisol after dexamethasone, compared between the current axis settings and a healthy axis."
            height={240}
            hLines={[{ y: 0.18, label: 'suppression cut-off', color: 'var(--rose)' }]}
          />
          <Readout
            items={[
              { label: 'Next-day cortisol', value: (dst[dst.length - 1]?.cortisol ?? 0).toFixed(3) },
              { label: 'Result', value: suppressed ? 'Suppressed' : 'Non-suppression', tone: suppressed ? 'ok' : 'bad' },
              { label: 'GR function', value: (params.grFunction * 100).toFixed(0) + '%' },
            ]}
          />
          <Callout tone="rose" title="The most instructive failed biomarker in psychiatry">
            <p>
              In 1981 Carroll and colleagues proposed the dexamethasone suppression test as "a specific laboratory test for the diagnosis of melancholia". The logic is exactly what you can see here: give a synthetic glucocorticoid at night, and a healthy axis
              suppresses its own cortisol the next day. An axis with impaired receptor-mediated feedback does not.
            </p>
            <p>
              The biology was right. The test failed anyway, because non-suppression also occurs with weight loss, alcohol withdrawal, many medical illnesses, other psychiatric disorders and several medications, and because plenty of people with melancholic
              depression suppress normally. Sensitivity and specificity were both too low for clinical use.
            </p>
            <p style={{ margin: 0 }}>
              The lesson generalises to every biomarker in Module 10: a real group difference in a mechanism you understand is still not a test. Ask what else produces the same result.
            </p>
          </Callout>
          <RefList ids={['carroll1981', 'pariante2008', 'holsboer2000']} />
        </>
      )}

      <ModelCard
        variables={['Stressor magnitude, duration and repetition', 'Feedback strength and glucocorticoid receptor function', 'Limbic drive, adrenal gain, circadian drive and peak hour']}
        assumptions={[
          'Four compartments (CRH, ACTH, cortisol, GR) with first-order kinetics and fixed time constants of roughly 15 min, 25 min, 1 h and 3 days.',
          'Negative feedback is proportional to GR function times cortisol occupancy, pooled across the pituitary, hippocampus and prefrontal cortex rather than modelled separately.',
          'Sustained cortisol above a fixed level degrades GR function, representing a process that in reality involves transcription, receptor trafficking and structural change.',
        ]}
        modelled={[
          'The specific numbers for recovery time, allostatic load and GR decline are model outputs with no empirical calibration.',
          'The suppression-test cut-off is arbitrary and chosen to make the demonstration clear.',
        ]}
        notInferable={[
          'Any person\'s cortisol level, stress reactivity or test result',
          'That HPA dysregulation causes depression: elevated cortisol is found on average and in subgroups, and CRH-blocking drugs failed as antidepressants',
          'How much stress any individual can tolerate',
        ]}
        refs={['pariante2008', 'holsboer2000', 'mcewen1998', 'stetler2011', 'gupta2007']}
      />

      <RefList ids={['mcewen1998', 'pariante2008', 'stetler2011', 'heim2001', 'kendler1999']} />
    </LabFrame>
  )
}
