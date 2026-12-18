import { useMemo, useState } from 'react'
import {
  DBS_TARGETS,
  MODALITIES,
  MODALITY_BY_ID,
  activationRadius,
  depthProfile,
  excitabilityChange,
  schedule,
  type Modality,
} from '../sim/stimulation'
import { REGION_BY_ID } from '../data/regions'
import { BarChart, LineChart } from '../ui/charts'
import { Callout, Evidence, ModelCard, Readout, RefList, Segmented, Slider, SourceTag } from '../ui/primitives'
import { BrainExplorerLazy } from './BrainExplorerLazy'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

type View = 'compare' | 'tms' | 'dbs' | 'ect'

const STATUS_LABEL: Record<ModalityInfoStatus, string> = {
  approved: 'Established clinical treatment',
  'approved-select': 'Approved for selected indications',
  investigational: 'Investigational — not an established clinical option',
}
type ModalityInfoStatus = 'approved' | 'approved-select' | 'investigational'

/** Simple sagittal section showing where the modelled field reaches. */
function DepthSection({ modality, intensity, radiusMm }: { modality: Modality; intensity: number; radiusMm: number }) {
  const info = MODALITY_BY_ID[modality]
  const W = 420
  const H = 300
  // Scalp at y = 40; 1 mm = 1.6 px.
  const px = (mm: number) => mm * 1.6
  const isDbs = modality === 'dbs'
  const isEct = modality === 'ect'
  const samples = useMemo(() => depthProfile(modality, intensity, 140), [modality, intensity])

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Schematic section showing modelled field strength with depth for ${info.name}.`} className="section-svg">
      <defs>
        <radialGradient id="dbsfield">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.75" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Head outline */}
      <ellipse cx={W / 2} cy={168} rx={132} ry={128} fill="rgba(255,255,255,0.04)" stroke="var(--line)" />
      <ellipse cx={W / 2} cy={172} rx={118} ry={114} fill="rgba(255,255,255,0.03)" stroke="var(--line)" strokeDasharray="3 3" />
      <text x={W / 2 + 126} y={48} className="svg-tiny" textAnchor="end">
        scalp
      </text>
      <text x={W / 2 + 112} y={66} className="svg-tiny" textAnchor="end">
        cortex
      </text>

      {/* Field, drawn as horizontal bands whose opacity is the modelled field strength */}
      {!isDbs &&
        samples
          .filter((_, i) => i % 2 === 0)
          .map(([d, f]) => (
            <rect key={d} x={W / 2 - 66} y={54 + px(d)} width={132} height={px(4)} fill={isEct ? 'var(--rose)' : 'var(--accent)'} opacity={Math.max(0, f) * 0.5} />
          ))}

      {isDbs && (
        <>
          <line x1={W / 2 - 30} y1={30} x2={W / 2 - 4} y2={54 + px(info.depthMm)} stroke="var(--text)" strokeWidth={2.5} />
          <circle cx={W / 2 - 4} cy={54 + px(info.depthMm)} r={px(radiusMm)} fill="url(#dbsfield)" />
          <circle cx={W / 2 - 4} cy={54 + px(info.depthMm)} r={3} fill="var(--accent)" />
          <text x={W / 2 + 10} y={54 + px(info.depthMm)} className="svg-tiny">
            electrode tip, {info.depthMm} mm
          </text>
        </>
      )}

      {/* Coil / electrodes at the scalp */}
      {!isDbs && !isEct && (
        <>
          <rect x={W / 2 - 42} y={34} width={84} height={14} rx={7} fill="var(--panel-2)" stroke="var(--line)" />
          <text x={W / 2} y={26} className="svg-tiny" textAnchor="middle">
            coil
          </text>
        </>
      )}
      {isEct && (
        <>
          <circle cx={W / 2 - 96} cy={74} r={9} fill="var(--rose)" opacity={0.8} />
          <circle cx={W / 2 + 96} cy={74} r={9} fill="var(--rose)" opacity={0.8} />
          <text x={W / 2} y={26} className="svg-tiny" textAnchor="middle">
            electrodes (bitemporal)
          </text>
        </>
      )}

      {/* Depth ruler */}
      {[0, 20, 40, 60, 80].map((d) => (
        <g key={d}>
          <line x1={W / 2 + 70} y1={54 + px(d)} x2={W / 2 + 78} y2={54 + px(d)} stroke="var(--muted)" />
          <text x={W / 2 + 82} y={54 + px(d) + 4} className="svg-tiny">
            {d} mm
          </text>
        </g>
      ))}
    </svg>
  )
}

export function StimulationLab({ preset, tasks }: LabProps) {
  const [view, setView] = useState<View>((preset as View) || 'compare')
  const lab = useLabTasks('stimulation', tasks)

  const [modality, setModality] = useState<Modality>('itbs')
  const [intensity, setIntensity] = useState(1)
  const [pctMt, setPctMt] = useState(120)
  const [pulses, setPulses] = useState(1800)
  const [sessionsPerDay, setSessionsPerDay] = useState(1)
  const [days, setDays] = useState(30)
  const [coilOffsetMm, setCoilOffsetMm] = useState(0)

  const [dbsTarget, setDbsTarget] = useState(0)
  const [dbsAmp, setDbsAmp] = useState(3)
  const [pulseWidth, setPulseWidth] = useState(90)

  const info = MODALITY_BY_ID[modality]
  const exc = useMemo(() => excitabilityChange(modality, pctMt, pulses), [modality, pctMt, pulses])
  const radius = useMemo(() => activationRadius(modality, modality === 'dbs' ? dbsAmp / 5 : intensity, pulseWidth), [modality, intensity, dbsAmp, pulseWidth])
  const course = useMemo(() => schedule({ sessionsPerDay, days, pulsesPerSession: pulses }), [sessionsPerDay, days, pulses])

  // Field reaching the target as the coil moves away from the intended spot.
  const offsetCurve = useMemo(() => {
    const out: [number, number][] = []
    for (let off = 0; off <= 40; off += 1) {
      const spread = 12 + (1 - info.focality) * 26
      out.push([off, Math.exp(-((off / spread) ** 2)) * 100])
    }
    return out
  }, [info.focality])
  const atOffset = Math.exp(-((coilOffsetMm / (12 + (1 - info.focality) * 26)) ** 2)) * 100

  return (
    <LabFrame
      title="Brain stimulation laboratory"
      subtitle="What actually separates these treatments: how deep the field reaches, how focal it is, which way it pushes, and how good the evidence is."
      wide
      headerRight={
        <Segmented
          value={view}
          onChange={(v) => {
            setView(v)
            lab.complete('view-' + v)
            if (v === 'tms') setModality('itbs')
            if (v === 'dbs') setModality('dbs')
            if (v === 'ect') setModality('ect')
          }}
          label="View"
          options={[
            { value: 'compare', label: 'Compare' },
            { value: 'tms', label: 'TMS' },
            { value: 'dbs', label: 'DBS' },
            { value: 'ect', label: 'ECT' },
          ]}
        />
      }
      controls={
        <>
          {view === 'compare' && (
            <>
              <h4>Modality</h4>
              <select
                value={modality}
                onChange={(e) => {
                  setModality(e.currentTarget.value as Modality)
                  lab.complete('pick-modality')
                }}
                aria-label="Modality"
              >
                {MODALITIES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <Slider label="Intensity (relative)" value={intensity} min={0.2} max={1.4} step={0.05} onChange={setIntensity} format={(v) => v.toFixed(2)} />
            </>
          )}

          {view === 'tms' && (
            <>
              <h4>Protocol</h4>
              <Segmented
                value={modality}
                onChange={(v) => setModality(v as Modality)}
                options={[
                  { value: 'rtms', label: '10 Hz' },
                  { value: 'itbs', label: 'iTBS' },
                  { value: 'ctbs', label: 'cTBS' },
                  { value: 'dtms', label: 'Deep TMS' },
                ]}
              />
              <Slider label="Intensity (% of motor threshold)" value={pctMt} min={60} max={140} step={5} onChange={(v) => (setPctMt(v), lab.complete('intensity'))} format={(v) => `${v}%`} hint="Dosed relative to each person's own motor threshold" />
              <Slider label="Pulses per session" value={pulses} min={300} max={4000} step={100} onChange={setPulses} format={(v) => String(v)} />
              <Slider label="Sessions per day" value={sessionsPerDay} min={1} max={10} step={1} onChange={(v) => (setSessionsPerDay(v), v > 1 && lab.complete('accelerated'))} format={(v) => String(v)} hint="Accelerated protocols deliver many per day" />
              <Slider label="Days of treatment" value={days} min={5} max={40} step={1} onChange={setDays} format={(v) => String(v)} />
              <h4>Coil placement</h4>
              <Slider label="Distance from intended target" value={coilOffsetMm} min={0} max={40} step={1} onChange={(v) => (setCoilOffsetMm(v), lab.complete('offset'))} format={(v) => `${v} mm`} hint="The 5 cm rule misses the intended spot by roughly this much" />
            </>
          )}

          {view === 'dbs' && (
            <>
              <h4>Target</h4>
              <select value={dbsTarget} onChange={(e) => (setDbsTarget(Number(e.currentTarget.value)), lab.complete('dbs-target'))} aria-label="DBS target">
                {DBS_TARGETS.map((t, i) => (
                  <option key={t.region} value={i}>
                    {t.name}
                  </option>
                ))}
              </select>
              <h4>Stimulation settings</h4>
              <Slider label="Amplitude" value={dbsAmp} min={0.5} max={8} step={0.1} onChange={(v) => (setDbsAmp(v), lab.complete('dbs-amp'))} format={(v) => `${v.toFixed(1)} V`} />
              <Slider label="Pulse width" value={pulseWidth} min={30} max={210} step={10} onChange={setPulseWidth} format={(v) => `${v} µs`} />
            </>
          )}

          {view === 'ect' && (
            <>
              <h4>Parameters</h4>
              <Slider label="Charge (relative to seizure threshold)" value={intensity} min={0.5} max={6} step={0.1} onChange={(v) => (setIntensity(v), lab.complete('ect-dose'))} format={(v) => `${v.toFixed(1)}×`} />
            </>
          )}
          {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
        </>
      }
      foot="Field strengths here are illustrative exponential decays chosen to make depth and focality comparable, not outputs of an electromagnetic head model. Real dosing is individual and clinical."
    >
      {view === 'compare' && (
        <>
          <BarChart
            categories={MODALITIES.map((m) => m.short)}
            groups={[{ name: 'Approximate depth of meaningful field (mm)', values: MODALITIES.map((m) => m.depthMm) }]}
            yLabel="Depth (mm below scalp)"
            alt="Approximate depth reached by each stimulation modality, from about 25 mm for standard TMS coils to over 100 mm for deep brain stimulation electrodes."
            horizontal
            height={300}
          />
          <BarChart
            categories={MODALITIES.map((m) => m.short)}
            groups={[{ name: 'Spatial focality (1 = most focal)', values: MODALITIES.map((m) => m.focality), color: 'var(--violet)' }]}
            yLabel="Focality"
            yDomain={[0, 1]}
            alt="Spatial focality of each modality. Figure-of-eight TMS coils and DBS electrodes are the most focal; ECT and vagus nerve stimulation are the least."
            horizontal
            height={300}
          />
          <div className="panel">
            <div className="panel-head">
              <h4 style={{ margin: 0 }}>{info.name}</h4>
              <span className={'pill ' + (info.status === 'investigational' ? 'pill-warn' : 'pill-ok')}>{STATUS_LABEL[info.status]}</span>
            </div>
            <div className="panel-body stack">
              <p className="small">{info.statusNote}</p>
              <p className="small">
                <b>Mechanism as currently understood:</b> {info.mechanism}
              </p>
              <p className="small">
                <b>Evidence:</b> {info.evidence}
              </p>
              <Readout
                items={[
                  { label: 'Typical targets', value: info.targets.map((t) => REGION_BY_ID[t]?.abbr ?? t).join(', ') || '—' },
                  { label: 'Session length', value: info.sessionMinutes },
                  { label: 'Modelled depth', value: `${info.depthMm} mm` },
                  { label: 'Activation extent at this intensity', value: `${radius.toFixed(1)} mm` },
                ]}
              />
              <RefList ids={info.refs} />
            </div>
          </div>
          <DepthSection modality={modality} intensity={intensity} radiusMm={radius} />
          <Callout title="Depth and focality trade off against each other">
            <p style={{ margin: 0 }}>
              You cannot have both with a coil outside the head. Widening the field to reach deeper structures necessarily recruits more superficial tissue on the way, which is why deep TMS coils stimulate a much larger volume than figure-of-eight coils. The
              only way to be both deep and focal is to put the electrode there, which is why DBS exists and why it carries surgical risk that non-invasive methods do not.
            </p>
          </Callout>
        </>
      )}

      {view === 'tms' && (
        <>
          <div className="split">
            <div>
              <LineChart
                series={[{ name: 'Field reaching the intended target', points: offsetCurve, color: 'var(--accent)', width: 2.4 }]}
                xLabel="Coil distance from intended target (mm)"
                yLabel="Field at target (% of maximum)"
                yDomain={[0, 105]}
                alt={`Field reaching the intended target falls as the coil moves away; at ${coilOffsetMm} mm it is about ${atOffset.toFixed(0)} percent of maximum.`}
                markers={[{ x: coilOffsetMm, label: 'your placement' }]}
                legend={false}
                height={230}
              />
              <Readout
                items={[
                  { label: 'Field at intended target', value: `${atOffset.toFixed(0)}%`, tone: atOffset > 80 ? 'ok' : atOffset > 50 ? 'warn' : 'bad' },
                  { label: 'Modelled excitability change', value: `${exc.direction} (${(exc.magnitude * 100).toFixed(0)}%)` },
                  { label: 'Pulses per session', value: String(pulses) },
                  { label: 'Total pulses in course', value: course[course.length - 1]?.cumulativePulses.toLocaleString() ?? '—' },
                  { label: 'Course length', value: `${days} days × ${sessionsPerDay}/day` },
                ]}
              />
            </div>
            <DepthSection modality={modality} intensity={pctMt / 120} radiusMm={radius} />
          </div>
          <p className="tiny muted">{exc.note}</p>

          <Callout tone="violet" title="Where should the coil go?">
            <p>
              The original method was the "5 cm rule": find the motor hotspot, move 5 cm forward, stimulate there. It is quick and it is often wrong, because heads differ. Fox and colleagues showed that the dlPFC sites associated with better outcomes were
              those most strongly <em>anticorrelated</em> with the subgenual cingulate in resting-state functional connectivity — a region far too deep for TMS to reach directly.
            </p>
            <p style={{ margin: 0 }}>
              That reframes what the treatment is doing. The coil is not treating the cortex under it; it is using an accessible node to reach a network. The SAINT/SNT protocol took this seriously, using individual connectivity to pick the target and
              delivering ten sessions a day for five days; the sham-controlled trial reported high remission rates in a small sample, and the result awaits wider replication.
            </p>
          </Callout>
          <RefList ids={['fox2012', 'cole2022', 'blumberger2018', 'oreardon2007']} />

          <h4 style={{ marginTop: 22 }}>The target, in the brain</h4>
          <BrainExplorerLazy focus={['dlpfc', 'sgacc']} compact />
        </>
      )}

      {view === 'dbs' && (
        <>
          <div className="split">
            <DepthSection modality="dbs" intensity={dbsAmp / 5} radiusMm={radius} />
            <div>
              <Readout
                items={[
                  { label: 'Target', value: DBS_TARGETS[dbsTarget].name },
                  { label: 'Modelled activation radius', value: `${radius.toFixed(1)} mm`, tone: radius > 4 ? 'warn' : undefined },
                  { label: 'Amplitude', value: `${dbsAmp.toFixed(1)} V` },
                  { label: 'Pulse width', value: `${pulseWidth} µs` },
                  { label: 'Status', value: 'Investigational for depression' },
                ]}
              />
              <div className="panel">
                <div className="panel-head">
                  <h4 style={{ margin: 0 }}>{DBS_TARGETS[dbsTarget].name}</h4>
                  <Evidence level="preliminary" compact />
                </div>
                <div className="panel-body stack">
                  <p className="small">
                    <b>Why this target:</b> {DBS_TARGETS[dbsTarget].rationale}
                  </p>
                  <p className="small">
                    <b>What the trials found:</b> {DBS_TARGETS[dbsTarget].evidence}
                  </p>
                  <RefList ids={[...DBS_TARGETS[dbsTarget].refs]} />
                </div>
              </div>
            </div>
          </div>
          <Callout tone="warn" title="Deep brain stimulation for depression is not an approved treatment">
            <p>
              It is approved for Parkinson's disease, essential tremor, dystonia and obsessive-compulsive disorder (the last under a humanitarian device exemption in the US). For depression it remains investigational, and the history is instructive: striking
              open-label results, followed by randomised sham-controlled trials that did not confirm them.
            </p>
            <p style={{ margin: 0 }}>
              The BROADEN trial of subcallosal cingulate stimulation was stopped early for futility at its six-month endpoint. Long-term open follow-up of the same patients showed substantial improvement over years. Both facts are real. Reconciling them is
              the current research problem: whether the effect needs longer than six months to appear, whether blinding is achievable, whether targeting must be individualised, and whether response is confined to a subgroup nobody can yet identify in advance.
            </p>
          </Callout>
          <RefList ids={['mayberg2005', 'holtzheimer2017', 'scangos2021', 'alagapan2023']} />
          <h4 style={{ marginTop: 22 }}>Candidate targets, in the brain</h4>
          <BrainExplorerLazy focus={['sgacc', 'nacc', 'habenula']} compact />
        </>
      )}

      {view === 'ect' && (
        <>
          <div className="split">
            <DepthSection modality="ect" intensity={Math.min(1.4, intensity / 3)} radiusMm={radius} />
            <div>
              <Readout
                items={[
                  { label: 'Charge', value: `${intensity.toFixed(1)}× seizure threshold` },
                  { label: 'Response rate, meta-analysed', value: '≈ 50–70%' },
                  { label: 'Status', value: 'Established treatment for severe depression' },
                  { label: 'Main adverse effect', value: 'Retrograde autobiographical memory loss' },
                ]}
              />
              <Callout title="The oldest treatment still in use, and still the most effective">
                <p>
                  The UK ECT Review Group's meta-analysis found ECT more effective than sham ECT and more effective than pharmacotherapy. That conclusion has held up. It remains the treatment of choice for depression with psychotic features, catatonia, or
                  where food and fluid refusal makes waiting dangerous.
                </p>
                <p style={{ margin: 0 }}>
                  Modern practice differs from its reputation in specific ways: general anaesthesia and a muscle relaxant, so there is no convulsive movement to speak of; brief or ultrabrief pulse waveforms rather than sine waves; and unilateral electrode
                  placement where possible, which reduces cognitive effects at some cost in speed of response. The memory effects are real, mostly concern autobiographical events around the treatment period, and are the main reason it is not used earlier.
                </p>
              </Callout>
            </div>
          </div>
          <RefList ids={['ectreview2003', 'lam2024canmat']} />
        </>
      )}

      <div className="stack" style={{ marginTop: 18 }}>
        <SourceTag source="human-interventional" />
        <p className="tiny muted" style={{ margin: 0 }}>
          Status labels above follow regulatory approval, which is not the same as evidence strength. A modality can be approved on modest evidence, and an investigational one can have promising early data. Both facts are shown separately here for that reason.
        </p>
      </div>

      <ModelCard
        variables={['Modality, intensity, pulse count and session schedule', 'Coil distance from the intended target', 'DBS target, amplitude and pulse width']}
        assumptions={[
          'Field strength falls exponentially with depth, with a decay constant chosen per modality to reproduce the published ordering of depth and focality. It is not a finite-element model of a real head.',
          'Excitability changes are extrapolated from motor-cortex physiology. Whether prefrontal cortex responds the same way to the same protocol is an assumption the field makes and has not established.',
          'The DBS activation radius stands in for a volume of tissue activated; real VTA estimates depend on fibre orientation, impedance and anatomy that are not modelled here.',
        ]}
        modelled={[
          'Nothing here predicts whether a given protocol would help anyone.',
          'The relationship between a modelled excitability change and a clinical response is unknown; this lab deliberately shows no simulated symptom outcome for stimulation.',
        ]}
        notInferable={['Appropriate stimulation parameters for any person', 'That a deeper or stronger field is a better treatment', 'That an investigational modality will prove effective']}
        refs={['oreardon2007', 'blumberger2018', 'fox2012', 'holtzheimer2017', 'ectreview2003']}
      />
    </LabFrame>
  )
}
