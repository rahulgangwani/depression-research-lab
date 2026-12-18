import { useMemo, useState } from 'react'
import { DEFAULT_PLASTICITY, initialState, ltpTest, runPlasticity, type PlasticityParams, type PlasticityState } from '../sim/plasticity'
import { LineChart } from '../ui/charts'
import { Callout, ModelCard, Readout, RefList, Segmented, Slider } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

/** Dendrite view: spines drawn along a branch, sized by synaptic weight. */
function Dendrite({ state }: { state: PlasticityState }) {
  const W = 760
  const H = 150
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Dendrite with ${state.spines.length} spines, mean synaptic weight ${state.meanWeight.toFixed(2)}.`} style={{ width: '100%', height: 'auto' }}>
      <rect width={W} height={H} fill="#060a13" rx="10" />
      <path d={`M20,${H / 2} L${W - 20},${H / 2}`} stroke="#3a4f7a" strokeWidth="9" strokeLinecap="round" />
      <path d={`M20,${H / 2} L${W - 20},${H / 2}`} stroke="#5b7bb8" strokeWidth="4" strokeLinecap="round" />
      {state.spines.map((sp, i) => {
        const x = 28 + (i * (W - 56)) / Math.max(1, state.spines.length - 1)
        const up = i % 2 === 0
        const len = 12 + sp.weight * 22
        const head = 2.6 + sp.weight * 4.4
        const y2 = H / 2 + (up ? -len : len)
        return (
          <g key={sp.id}>
            <line x1={x} y1={H / 2} x2={x} y2={y2} stroke={sp.isNew ? '#5fd4c8' : '#7f93c0'} strokeWidth="1.8" />
            <circle cx={x} cy={y2} r={head} fill={sp.isNew ? 'rgba(95,212,200,0.85)' : `rgba(165,151,255,${0.35 + sp.weight * 0.5})`} stroke={sp.isNew ? '#5fd4c8' : '#a597ff'} strokeWidth="1" />
          </g>
        )
      })}
      <text x={16} y={18} fill="#8592ad" fontSize="11" fontFamily="var(--mono)">
        day {state.day} · {state.spines.length} spines · {state.spines.filter((s) => s.isNew).length} new
      </text>
    </svg>
  )
}

export function PlasticityLab({ preset, tasks }: LabProps) {
  const [p, setP] = useState<PlasticityParams>({ ...DEFAULT_PLASTICITY })
  const [history, setHistory] = useState<PlasticityState[]>(() => [initialState()])
  const [view, setView] = useState<'dendrite' | 'compare' | 'ltp'>((preset as 'dendrite') || 'dendrite')
  const lab = useLabTasks('plasticity', tasks)
  const state = history[history.length - 1]

  const advance = (days: number) => {
    setHistory((h) => {
      const next = runPlasticity(p, days, h[h.length - 1])
      return [...h, ...next.slice(1)]
    })
    lab.complete('advance')
  }

  const reset = () => setHistory([initialState()])

  // Pre-computed comparison of three treatment trajectories from the same stressed start.
  const comparison = useMemo(() => {
    const stressed = runPlasticity({ ...DEFAULT_PLASTICITY, stress: 1.4 }, 28)
    const start = stressed[stressed.length - 1]
    const none = runPlasticity({ ...DEFAULT_PLASTICITY, stress: 1.4 }, 28, start, 2)
    const ssri = runPlasticity({ ...DEFAULT_PLASTICITY, stress: 1.4, bdnf: 1.45 }, 28, start, 3)
    const ketamine = runPlasticity({ ...DEFAULT_PLASTICITY, stress: 1.4, mtor: 1.6, bdnf: 1.3 }, 28, start, 4)
    const exercise = runPlasticity({ ...DEFAULT_PLASTICITY, stress: 1.4, exercise: 0.9, activity: 1.3 }, 28, start, 5)
    return { stressed, none, ssri, ketamine, exercise }
  }, [])

  const ltp = useMemo(() => ltpTest(state.ltpCapacity), [state.ltpCapacity])
  const ltpHealthy = useMemo(() => ltpTest(initialState().ltpCapacity), [])

  return (
    <LabFrame
      title="Neuroplasticity laboratory"
      subtitle="Expose a dendrite to stress and treatment, and watch spines, BDNF and the capacity to potentiate change."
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
            { value: 'dendrite', label: 'Dendrite' },
            { value: 'compare', label: 'Compare treatments' },
            { value: 'ltp', label: 'LTP test' },
          ]}
        />
      }
      controls={
        <>
          <h4>Environment</h4>
          <Slider
            label="Chronic stress"
            value={p.stress}
            min={0}
            max={2}
            step={0.05}
            onChange={(v) => {
              setP({ ...p, stress: v })
              if (v > 1) lab.complete('stress')
            }}
            format={(v) => `${(v * 100).toFixed(0)}%`}
            hint="Glucocorticoid exposure"
          />
          <Slider label="Neural activity" value={p.activity} min={0} max={2} step={0.05} onChange={(v) => setP({ ...p, activity: v })} format={(v) => `${(v * 100).toFixed(0)}%`} />
          <Slider label="Exercise" value={p.exercise} min={0} max={1} step={0.05} onChange={(v) => setP({ ...p, exercise: v })} format={(v) => (v === 0 ? 'none' : `${(v * 100).toFixed(0)}%`)} />

          <h4>Signalling</h4>
          <Slider label="BDNF / TrkB signalling" value={p.bdnf} min={0} max={2} step={0.05} onChange={(v) => setP({ ...p, bdnf: v })} format={(v) => `${(v * 100).toFixed(0)}%`} hint="Raised by chronic antidepressants in animal studies" />
          <Slider
            label="mTOR-dependent synaptogenesis"
            value={p.mtor}
            min={0}
            max={2}
            step={0.05}
            onChange={(v) => {
              setP({ ...p, mtor: v })
              if (v > 1) lab.complete('mtor')
            }}
            format={(v) => (v === 0 ? 'off' : `${(v * 100).toFixed(0)}%`)}
            hint="The ketamine-like route: fast, local protein synthesis"
          />
          <Slider label="BDNF Val66Met effect" value={p.met} min={0} max={1} step={0.05} onChange={(v) => setP({ ...p, met: v })} format={(v) => (v === 0 ? 'Val/Val' : `${(v * 100).toFixed(0)}% reduction`)} hint="Reduces activity-dependent release" />

          <h4>Run</h4>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn small" onClick={() => advance(1)}>
              +1 day
            </button>
            <button className="btn small" onClick={() => advance(7)}>
              +1 week
            </button>
            <button className="btn small primary" onClick={() => advance(28)}>
              +4 weeks
            </button>
          </div>
          <button className="btn small ghost" style={{ marginTop: 8 }} onClick={reset}>
            Reset dendrite
          </button>

          {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
        </>
      }
      foot="Spine counts, weights and time constants are illustrative. Human synaptic density can only be measured indirectly (PET SV2A imaging) or post mortem."
    >
      {view === 'dendrite' && (
        <>
          <Dendrite state={state} />
          <Readout
            items={[
              { label: 'Spines', value: String(state.spines.length), tone: state.spines.length < 45 ? 'bad' : state.spines.length > 65 ? 'ok' : undefined },
              { label: 'Mean weight', value: state.meanWeight.toFixed(2) },
              { label: 'Total connection strength', value: state.totalWeight.toFixed(1) },
              { label: 'BDNF level', value: state.bdnfLevel.toFixed(2), tone: state.bdnfLevel < 0.7 ? 'bad' : undefined },
              { label: 'CREB signalling', value: state.creb.toFixed(2) },
              { label: 'Capacity to potentiate', value: (state.ltpCapacity * 100).toFixed(0) + '%', tone: state.ltpCapacity < 0.3 ? 'bad' : state.ltpCapacity > 0.6 ? 'ok' : 'warn' },
            ]}
          />
          {history.length > 3 && (
            <LineChart
              series={[
                { name: 'Spine count', points: history.map((h) => [h.day, h.spines.length / 70]), color: 'var(--accent)' },
                { name: 'Mean synaptic weight', points: history.map((h) => [h.day, h.meanWeight]), color: 'var(--violet)', dash: '6 4' },
                { name: 'BDNF', points: history.map((h) => [h.day, h.bdnfLevel]), color: 'var(--amber)' },
                { name: 'CREB', points: history.map((h) => [h.day, h.creb]), color: 'var(--blue)', dash: '3 3' },
              ]}
              xLabel="Days"
              yLabel="Normalised level"
              alt="Spine count, mean synaptic weight, BDNF and CREB over the simulated days."
              height={230}
            />
          )}
          {p.stress > 1 && state.spines.length < 50 && (
            <Callout tone="rose" title="Atrophy, not death">
              <p style={{ margin: 0 }}>
                The neuron has not died. It has retracted: fewer spines, weaker remaining synapses, less capacity to potentiate. In rodents, chronic stress produces exactly this pattern in prefrontal cortex and hippocampus, and it is largely reversible. Human
                post-mortem work found lower expression of synapse-related genes and fewer synapses in prefrontal cortex in depression, and PET imaging of synaptic density found lower values associated with symptom severity. Both are small studies, and neither can
                tell you whether the change came before or after the depression.
              </p>
            </Callout>
          )}
          {p.mtor > 1 && state.spines.filter((s) => s.isNew).length > 3 && (
            <Callout tone="violet" title="New spines (shown in teal)">
              <p style={{ margin: 0 }}>
                With mTOR signalling switched on, new spines appear within a day or two. Moda-Sava and colleagues imaged exactly this in mouse prefrontal cortex after ketamine and then did something clever: they used optical tools to delete the new spines
                selectively. The behavioural effect had already begun <em>before</em> the spines formed, but deleting them cut the effect short. So the spines were not the trigger; they were what sustained it. "Does this mechanism cause the effect?" and "does this
                mechanism maintain it?" are different questions, and the answers here differ.
              </p>
            </Callout>
          )}
        </>
      )}

      {view === 'compare' && (
        <>
          <LineChart
            series={[
              { name: 'Stress continues, no treatment', points: comparison.none.map((h) => [h.day, h.totalWeight]), color: 'var(--muted)', dash: '4 4' },
              { name: 'Conventional antidepressant (BDNF route)', points: comparison.ssri.map((h) => [h.day, h.totalWeight]), color: 'var(--blue)' },
              { name: 'Rapid-acting agent (mTOR route)', points: comparison.ketamine.map((h) => [h.day, h.totalWeight]), color: 'var(--accent)', width: 2.5 },
              { name: 'Exercise', points: comparison.exercise.map((h) => [h.day, h.totalWeight]), color: 'var(--green)', dash: '6 3' },
            ]}
            xLabel="Days after starting treatment (all start from the same stressed dendrite)"
            yLabel="Total connection strength"
            alt="Four trajectories from the same stressed starting point: no treatment stays low, the BDNF route recovers slowly, the mTOR route recovers quickly, and exercise recovers at an intermediate rate."
            height={260}
          />
          <Callout title="Different routes to the same place">
            <p>
              All four lines start from a dendrite that has spent four weeks under chronic stress. What separates them is not how much recovery they produce but how fast, and through which arm of the BDNF–TrkB cascade.
            </p>
            <p style={{ margin: 0 }}>
              The rapid-acting route works through mTORC1 and local protein synthesis, which operates in hours. The conventional route works through transcription, which takes days to weeks and matches the clinical delay: Nibuya and colleagues found that only
              chronic, not acute, antidepressant treatment raised hippocampal BDNF. This is the plasticity hypothesis's best feature as a theory: it explains a timing difference that the monoamine account cannot.
            </p>
          </Callout>
          <Callout tone="warn" title="Where this stops being evidence">
            <p style={{ margin: 0 }}>
              Almost everything in this comparison comes from rodents. The human evidence is indirect: serum BDNF (mostly from platelets, with shrinking effect sizes and detectable publication bias), post-mortem gene expression in small samples, and PET synaptic
              density in a few dozen people. A claim that "antidepressants work by restoring synapses in humans" is a hypothesis with supportive animal mechanism, not an established fact.
            </p>
          </Callout>
          <RefList ids={['duman2012', 'li2010', 'nibuya1995', 'modasava2019', 'kang2012', 'holmes2019', 'molendijk2014']} />
        </>
      )}

      {view === 'ltp' && (
        <>
          <LineChart
            series={[
              { name: 'This dendrite', points: ltp.map((l) => [l.minute, l.response]), color: 'var(--accent)', width: 2.4 },
              { name: 'Unstressed comparison', points: ltpHealthy.map((l) => [l.minute, l.response]), color: 'var(--muted)', dash: '5 4' },
            ]}
            xLabel="Minutes relative to tetanus"
            yLabel="Synaptic response"
            unit="% of baseline"
            alt="Long-term potentiation test: after a high-frequency tetanus at time zero, the synaptic response rises and remains elevated. The stressed dendrite potentiates less."
            height={240}
            markers={[{ x: 0, label: 'tetanus', color: 'var(--rose)' }]}
            hLines={[{ y: 100, label: 'baseline', color: 'var(--muted)' }]}
          />
          <Readout items={[{ label: 'Capacity to potentiate', value: (state.ltpCapacity * 100).toFixed(0) + '%', tone: state.ltpCapacity < 0.3 ? 'bad' : 'ok' }, { label: 'Peak response', value: Math.max(...ltp.map((l) => l.response)).toFixed(0) + '%' }]} />
          <Callout title="What Bliss and Lømo found, and why it matters here">
            <p>
              In 1973 Bliss and Lømo gave a brief high-frequency train to the perforant path in an anaesthetised rabbit and found that the synaptic response stayed elevated for hours afterwards. Long-term potentiation gave neuroscience a cellular mechanism for
              learning.
            </p>
            <p style={{ margin: 0 }}>
              The relevance to depression is capacity rather than any single measurement. If chronic stress has already pushed synaptic weights down and pruned spines, the same stimulus produces less potentiation: the system has less room to learn. That reframes the
              question from "which chemical is low" to "can this brain still update itself from experience" — and it connects directly to why psychological therapies, which depend on relearning, and plasticity-promoting drugs might act on the same bottleneck from
              different directions.
            </p>
          </Callout>
          <RefList ids={['bliss1973', 'duman2012', 'harmer2017']} />
        </>
      )}

      <ModelCard
        variables={['Chronic stress, neural activity and exercise', 'BDNF/TrkB signalling and mTOR-dependent synaptogenesis', 'A Val66Met-like reduction in activity-dependent BDNF release']}
        assumptions={[
          'A population of 60 independent spines with scalar weights. There is no dendritic geometry, no input specificity and no network.',
          'Weight change is a linear sum of an activity-and-BDNF-dependent increase and a stress-dependent decrease, with saturation at the ceiling.',
          'Spines below a weight threshold are pruned probabilistically; new spines require mTOR and BDNF support.',
          'Time constants for BDNF (about 6 days) and CREB (about 9 days) are chosen to separate the fast and slow arms visibly.',
        ]}
        modelled={[
          'The LTP curve shape is imposed from the classic experiment and scaled by the model\'s capacity term; it is not simulated from receptor kinetics.',
          'Treatment effects are entered as parameter changes, so the comparison shows the consequences of a hypothesis, not evidence for it.',
        ]}
        notInferable={['Any human synapse count or BDNF level', 'That a treatment restores synapses in people', 'Which treatment would suit any individual']}
        refs={['duman2012', 'li2010', 'modasava2019', 'bliss1973', 'nibuya1995']}
      />
    </LabFrame>
  )
}
