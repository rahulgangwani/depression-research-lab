import { useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_SYNAPSE, DRUGS, INITIAL_SYNAPSE, doseResponse, slowTimeCourse, stepSynapse, type SynapseParams, type SynapseState } from '../sim/synapse'
import { LineChart } from '../ui/charts'
import { Callout, ModelCard, Readout, RefList, Segmented, Slider, Toggle } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

/** Animated canvas view of the synapse: vesicles, cleft molecules, transporters, receptors. */
function SynapseCanvas({ state, params, running }: { state: SynapseState; params: SynapseParams; running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const particles = useRef<{ x: number; y: number; vx: number; vy: number; bound: number }[]>([])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = canvas.clientWidth
    const H = 260
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Keep the particle count proportional to cleft concentration.
    const want = Math.round(Math.min(170, state.cleft * 320))
    const ps = particles.current
    while (ps.length < want) ps.push({ x: 40 + Math.random() * (W - 80), y: 108 + Math.random() * 44, vx: (Math.random() - 0.5) * 0.9, vy: (Math.random() - 0.5) * 0.7, bound: 0 })
    while (ps.length > want) ps.pop()

    ctx.clearRect(0, 0, W, H)

    // Presynaptic terminal.
    ctx.fillStyle = '#152442'
    ctx.strokeStyle = '#2c3d60'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(24, 14, W - 48, 86, 14)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#8592ad'
    ctx.font = '11px ui-monospace, monospace'
    ctx.fillText('presynaptic terminal', 36, 32)

    // Vesicles, how full the pool is.
    const vesicles = Math.round(state.pool * 9) + 1
    for (let i = 0; i < vesicles; i++) {
      const x = 60 + ((i * 53) % (W - 130))
      const y = 52 + (i % 2) * 22
      ctx.beginPath()
      ctx.arc(x, y, 8.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(95,212,200,0.18)'
      ctx.fill()
      ctx.strokeStyle = '#5fd4c8'
      ctx.lineWidth = 1.3
      ctx.stroke()
      for (let j = 0; j < 4; j++) {
        ctx.beginPath()
        ctx.arc(x + Math.cos(j * 1.6) * 3.6, y + Math.sin(j * 1.6) * 3.6, 1.5, 0, Math.PI * 2)
        ctx.fillStyle = '#5fd4c8'
        ctx.fill()
      }
    }

    // Postsynaptic membrane.
    ctx.fillStyle = '#1a2a46'
    ctx.beginPath()
    ctx.roundRect(24, 162, W - 48, 84, 14)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#8592ad'
    ctx.fillText('postsynaptic neuron', 36, 234)

    // Receptors, count scaled by density.
    const nRec = Math.round(6 * params.receptorDensity) + 2
    for (let i = 0; i < nRec; i++) {
      const x = 56 + i * ((W - 120) / Math.max(1, nRec - 1))
      const occupied = i / nRec < state.occupancy
      ctx.beginPath()
      ctx.moveTo(x - 9, 168)
      ctx.lineTo(x - 5, 156)
      ctx.lineTo(x + 5, 156)
      ctx.lineTo(x + 9, 168)
      ctx.closePath()
      ctx.fillStyle = occupied ? 'rgba(165,151,255,0.85)' : 'rgba(165,151,255,0.22)'
      ctx.fill()
      ctx.strokeStyle = '#a597ff'
      ctx.lineWidth = 1.2
      ctx.stroke()
    }

    // Transporters on the presynaptic side, shaded by how many are blocked.
    const nTrans = 6
    for (let i = 0; i < nTrans; i++) {
      const x = 70 + i * ((W - 150) / (nTrans - 1))
      const blockedHere = i / nTrans < params.reuptakeBlock
      ctx.beginPath()
      ctx.roundRect(x - 7, 94, 14, 14, 3)
      ctx.fillStyle = blockedHere ? 'rgba(255,138,122,0.75)' : 'rgba(108,178,255,0.7)'
      ctx.fill()
      ctx.strokeStyle = blockedHere ? '#ff8a7a' : '#6cb2ff'
      ctx.stroke()
      if (blockedHere) {
        ctx.beginPath()
        ctx.moveTo(x - 4, 97)
        ctx.lineTo(x + 4, 105)
        ctx.moveTo(x + 4, 97)
        ctx.lineTo(x - 4, 105)
        ctx.strokeStyle = '#ffd9d3'
        ctx.lineWidth = 1.4
        ctx.stroke()
      }
    }

    // Transmitter molecules in the cleft.
    for (const p of ps) {
      if (running) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 34 || p.x > W - 34) p.vx *= -1
        if (p.y < 112 || p.y > 154) p.vy *= -1
      }
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2)
      ctx.fillStyle = '#5fd4c8'
      ctx.fill()
    }

    // Autoreceptor indicator.
    const autoActive = params.autoreceptor * (1 - params.autoDesens)
    ctx.beginPath()
    ctx.roundRect(W - 92, 94, 56, 14, 3)
    ctx.fillStyle = `rgba(240,182,74,${0.25 + 0.5 * Math.min(1, autoActive)})`
    ctx.fill()
    ctx.strokeStyle = '#f0b64a'
    ctx.stroke()
    ctx.fillStyle = '#f0b64a'
    ctx.font = '9px ui-monospace, monospace'
    ctx.fillText('autoreceptor', W - 88, 104)
    ctx.font = '11px ui-monospace, monospace'
    ctx.fillStyle = '#8592ad'
    ctx.fillText('synaptic cleft', 36, 130)
  }, [state, params, running])

  return <canvas ref={ref} className="sim" style={{ height: 260 }} aria-label={`Synapse diagram. Cleft concentration ${state.cleft.toFixed(3)} arbitrary units, receptor occupancy ${(state.occupancy * 100).toFixed(0)} percent.`} />
}

export function SynapseLab({ preset, tasks }: LabProps) {
  const [params, setParams] = useState<SynapseParams>({ ...DEFAULT_SYNAPSE })
  const [state, setState] = useState<SynapseState>(INITIAL_SYNAPSE)
  const [running, setRunning] = useState(true)
  const [drug, setDrug] = useState(preset && DRUGS.some((d) => d.id === preset) ? preset : 'none')
  const [trace, setTrace] = useState<[number, number][]>([])
  const [occTrace, setOccTrace] = useState<[number, number][]>([])
  const [view, setView] = useState<'live' | 'dose' | 'time'>('live')
  const [rapid, setRapid] = useState(false)
  const lab = useLabTasks('synapse', tasks)
  const raf = useRef(0)

  // Live integration.
  useEffect(() => {
    if (!running) return
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - last) / 1000)
      last = now
      setState((s) => {
        let next = s
        // Fixed inner step for numerical stability.
        for (let i = 0; i < 8; i++) next = stepSynapse(next, params, dt / 8)
        return next
      })
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [running, params])

  useEffect(() => {
    setTrace((t) => [...t.slice(-240), [state.t, state.cleft]])
    setOccTrace((t) => [...t.slice(-240), [state.t, state.occupancy]])
  }, [state])

  const applyDrug = (id: string) => {
    setDrug(id)
    const d = DRUGS.find((x) => x.id === id)!
    setParams({ ...DEFAULT_SYNAPSE, ...d.changes })
    if (id !== 'none') lab.complete('drug')
  }

  const dose = useMemo(() => doseResponse(params), [params.firing, params.synthesis, params.receptorDensity, params.autoreceptor, params.degradation, params.autoDesens])
  const slow = useMemo(() => slowTimeCourse({ dose: Math.max(0.1, params.reuptakeBlock || 0.8), rapidActing: rapid }), [params.reuptakeBlock, rapid])
  const drugInfo = DRUGS.find((d) => d.id === drug)!

  return (
    <LabFrame
      title="Neural circuit simulator: the synapse"
      subtitle="Manipulate release, clearance and receptors, and watch what happens to the signal."
      wide
      headerRight={
        <Segmented
          value={view}
          onChange={(v) => {
            setView(v)
            if (v === 'time') lab.complete('timecourse')
            if (v === 'dose') lab.complete('dose')
          }}
          label="View"
          options={[
            { value: 'live', label: 'Live synapse' },
            { value: 'dose', label: 'Dose–response' },
            { value: 'time', label: 'Weeks of treatment' },
          ]}
        />
      }
      controls={
        <>
          <h4>Drug preset</h4>
          <select value={drug} onChange={(e) => applyDrug(e.currentTarget.value)} aria-label="Drug preset">
            {DRUGS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <p className="tiny muted" style={{ marginTop: 6 }}>
            {drugInfo.note}
          </p>

          <h4>Presynaptic</h4>
          <Slider label="Firing rate" value={params.firing} min={0} max={12} step={0.5} unit=" Hz" onChange={(v) => setParams({ ...params, firing: v })} hint="Action potentials per second" />
          <Slider label="Synthesis / vesicle loading" value={params.synthesis} min={0} max={2} step={0.05} onChange={(v) => setParams({ ...params, synthesis: v })} format={(v) => `${(v * 100).toFixed(0)}%`} />
          <Slider
            label="Autoreceptor sensitivity"
            value={params.autoreceptor}
            min={0}
            max={1.5}
            step={0.05}
            onChange={(v) => setParams({ ...params, autoreceptor: v })}
            format={(v) => v.toFixed(2)}
            hint="Presynaptic brake that senses transmitter in the cleft"
          />
          <Slider
            label="Autoreceptor desensitisation"
            value={params.autoDesens}
            min={0}
            max={1}
            step={0.05}
            onChange={(v) => {
              setParams({ ...params, autoDesens: v })
              if (v > 0.5) lab.complete('desens')
            }}
            format={(v) => `${(v * 100).toFixed(0)}%`}
            hint="Rises over weeks of continuous treatment"
          />

          <h4>Clearance</h4>
          <Slider
            label="Reuptake blockade"
            value={params.reuptakeBlock}
            min={0}
            max={1}
            step={0.02}
            onChange={(v) => setParams({ ...params, reuptakeBlock: v })}
            format={(v) => `${(v * 100).toFixed(0)}% of transporters`}
            hint="What an SSRI does, within hours"
          />
          <Slider label="Enzymatic degradation" value={params.degradation} min={0} max={2} step={0.05} onChange={(v) => setParams({ ...params, degradation: v })} format={(v) => `${(v * 100).toFixed(0)}%`} hint="MAO activity; MAOIs reduce it" />

          <h4>Postsynaptic</h4>
          <Slider label="Receptor density" value={params.receptorDensity} min={0} max={2} step={0.05} onChange={(v) => setParams({ ...params, receptorDensity: v })} format={(v) => `${(v * 100).toFixed(0)}%`} />

          <h4>Run</h4>
          <Toggle label="Animate" checked={running} onChange={setRunning} />
          <button
            className="btn small"
            onClick={() => {
              setState(INITIAL_SYNAPSE)
              setTrace([])
              setOccTrace([])
            }}
          >
            Reset simulation
          </button>
          <button
            className="btn small ghost"
            onClick={() => {
              setParams({ ...DEFAULT_SYNAPSE })
              setDrug('none')
            }}
          >
            Reset parameters
          </button>

          {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
        </>
      }
      foot="Arbitrary units throughout. The model shows direction and shape of relationships, never real concentrations."
    >
      {view === 'live' && (
        <>
          <SynapseCanvas state={state} params={params} running={running} />
          <Readout
            items={[
              { label: 'Cleft transmitter', value: state.cleft.toFixed(3) + ' a.u.' },
              { label: 'Receptor occupancy', value: (state.occupancy * 100).toFixed(1) + '%' },
              { label: 'Postsynaptic signal', value: state.signal.toFixed(3) + ' a.u.' },
              { label: 'Effective firing', value: state.effectiveFiring.toFixed(2) + ' Hz', tone: state.effectiveFiring < params.firing * 0.75 ? 'warn' : undefined },
              { label: 'Vesicle pool', value: (state.pool * 100).toFixed(0) + '%', tone: state.pool < 0.3 ? 'bad' : undefined },
            ]}
          />
          {trace.length > 4 && (
            <LineChart
              series={[
                { name: 'Cleft transmitter', points: trace, color: 'var(--accent)' },
                { name: 'Receptor occupancy', points: occTrace, color: 'var(--violet)', dash: '6 4' },
              ]}
              xLabel="Time"
              xUnit="s"
              yLabel="Level"
              unit="a.u. / fraction"
              alt="Live trace of cleft transmitter concentration and receptor occupancy over time."
              height={200}
            />
          )}
          {params.reuptakeBlock > 0.5 && state.effectiveFiring < params.firing * 0.8 && (
            <Callout tone="warn" title="Watch the feedback">
              <p style={{ margin: 0 }}>
                Reuptake is blocked, yet effective firing has fallen to {state.effectiveFiring.toFixed(2)} Hz. The autoreceptor is sensing the extra transmitter and cutting release. Now raise the desensitisation slider toward 100%, as happens over roughly a fortnight of
                treatment, and watch the cleft concentration climb further without the drug dose changing at all.
              </p>
            </Callout>
          )}
          {params.synthesis < 0.35 && (
            <Callout tone="rose" title="Depletion">
              <p style={{ margin: 0 }}>
                With synthesis this low, blocking reuptake has little to work with: there is not much transmitter to keep in the cleft. This is the state that depletion studies create, and notably it lowers mood mainly in people with a family history of depression or
                remitted patients, not in healthy volunteers.
              </p>
            </Callout>
          )}
        </>
      )}

      {view === 'dose' && (
        <>
          <LineChart
            series={[
              { name: 'Cleft transmitter', points: dose.map((d) => [d.block * 100, d.cleft]), color: 'var(--accent)' },
              { name: 'Receptor occupancy', points: dose.map((d) => [d.block * 100, d.occupancy]), color: 'var(--violet)', dash: '6 4' },
            ]}
            xLabel="Transporters blocked"
            xUnit="%"
            yLabel="Steady-state level"
            alt="Cleft transmitter concentration and receptor occupancy as a function of the percentage of transporters blocked. Both curves bend over at high blockade."
            markers={[{ x: 80, label: 'clinical SSRI dose', color: 'var(--amber)' }]}
            height={250}
          />
          <Callout title="Why the curve bends">
            <p>
              Clearance is saturable, and receptor binding saturates too, so the effect of each additional percentage of transporter blockade gets smaller. PET imaging shows that clinical SSRI doses already occupy about 80% of serotonin transporters, and doubling the
              dose adds only a few percentage points. That is the pharmacological reason why raising the dose of an SSRI often adds side effects without adding much benefit.
            </p>
            <p style={{ margin: 0 }}>Run the same curve with the autoreceptor set to zero and compare: how much of the flattening is saturation, and how much is feedback?</p>
          </Callout>
          <RefList ids={['meyer2004', 'horowitz2019']} />
        </>
      )}

      {view === 'time' && (
        <>
          <div className="row" style={{ marginBottom: 4 }}>
            <Toggle label="Rapid-acting agent (ketamine-like)" checked={rapid} onChange={setRapid} hint="Acts on plasticity directly rather than through monoamine availability" />
          </div>
          <LineChart
            series={[
              { name: 'Transporter / target engagement', points: slow.map((s) => [s.day, s.transporterBlock]), color: 'var(--blue)' },
              { name: 'Autoreceptor desensitisation', points: slow.map((s) => [s.day, s.autoDesens]), color: 'var(--amber)', dash: '6 4' },
              { name: 'Downstream plasticity', points: slow.map((s) => [s.day, s.plasticity]), color: 'var(--accent)' },
              { name: 'Illustrative symptom change', points: slow.map((s) => [s.day, s.mood]), color: 'var(--rose)', dash: '2 3' },
            ]}
            xLabel="Days of treatment"
            yLabel="Relative level"
            alt="Four processes over six weeks of treatment: target engagement reaches its maximum within a day, autoreceptor desensitisation develops over a fortnight, downstream plasticity follows, and symptom change comes last."
            height={260}
            yDomain={[0, 1.1]}
          />
          <Callout tone="violet" title="The central puzzle of antidepressant pharmacology">
            <p>
              The blue line is at its maximum within a day. The red line takes weeks. Any explanation of how antidepressants work has to account for that gap, and simply saying "they raise serotonin" does not.
            </p>
            <p style={{ margin: 0 }}>
              Two accounts are shown here. In the conventional one, slow adaptations (autoreceptor desensitisation, then neurotrophic and synaptic change) gate the clinical effect. In the cognitive neuropsychological account, emotional processing shifts within
              hours and mood follows as the person relearns from a less negative stream of experience. Switch the rapid-acting toggle on to see a mechanism that skips the slow monoamine step entirely.
            </p>
          </Callout>
          <RefList ids={['harmer2009', 'harmer2017', 'taylor2006', 'li2010', 'nibuya1995']} />
        </>
      )}

      <ModelCard
        variables={['Firing rate, synthesis, autoreceptor sensitivity and desensitisation', 'Reuptake blockade and enzymatic degradation', 'Postsynaptic receptor density']}
        assumptions={[
          'One averaged synapse, not a network. There is no spatial structure, no spillover to neighbouring synapses and no volume transmission.',
          'Reuptake follows saturable Michaelis–Menten kinetics; receptor binding follows a Hill equation. These forms are standard, but the constants here are chosen for legibility.',
          'The weeks-long view uses two fixed time constants (about 12 and 18 days) to represent autoreceptor desensitisation and downstream plasticity.',
        ]}
        modelled={[
          'The relationship between transporter blockade and cleft concentration is a model, not a measurement. The real relationship was measured with PET only for transporter occupancy, not for cleft concentration, which cannot be measured directly in humans.',
          'The "symptom change" line is illustrative. No model can predict an individual\'s response.',
        ]}
        notInferable={[
          'Any real concentration, dose or timing',
          'Whether a particular person will respond to a particular drug',
          'That depression is caused by anything shown here',
        ]}
        refs={['meyer2004', 'harmer2009', 'moncrieff2022', 'cowen2015']}
      />
    </LabFrame>
  )
}
