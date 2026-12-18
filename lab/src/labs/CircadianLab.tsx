import { useMemo, useState } from 'react'
import { DEFAULT_CIRCADIAN, runCircadian, summarise, type CircadianParams } from '../sim/circadian'
import { LineChart } from '../ui/charts'
import { Callout, ModelCard, Readout, RefList, Segmented, Slider } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

/** A 24-hour clock face showing the phase of sleep, cortisol, melatonin and light. */
function ClockFace({ p, phaseShift }: { p: CircadianParams; phaseShift: number }) {
  const R = 110
  const C = 130
  const angle = (h: number) => ((h - 6) / 24) * 2 * Math.PI
  const arc = (from: number, to: number, r: number, width: number, color: string, label: string) => {
    const a0 = angle(from)
    const a1 = angle(to < from ? to + 24 : to)
    const large = a1 - a0 > Math.PI ? 1 : 0
    const x0 = C + r * Math.cos(a0)
    const y0 = C + r * Math.sin(a0)
    const x1 = C + r * Math.cos(a1)
    const y1 = C + r * Math.sin(a1)
    return (
      <path key={label} d={`M${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round">
        <title>{label}</title>
      </path>
    )
  }
  return (
    <svg viewBox={`0 0 ${C * 2} ${C * 2}`} role="img" aria-label={`24-hour clock. Sleep window ${p.bedtime}:00 to ${p.waketime}:00. Internal clock shifted by ${phaseShift.toFixed(1)} hours.`} style={{ width: '100%', maxWidth: 260, height: 'auto' }}>
      <circle cx={C} cy={C} r={R} fill="none" stroke="var(--line)" strokeWidth="1" />
      {Array.from({ length: 24 }, (_, h) => {
        const a = angle(h)
        const inner = h % 6 === 0 ? R - 12 : R - 6
        return (
          <g key={h}>
            <line x1={C + inner * Math.cos(a)} y1={C + inner * Math.sin(a)} x2={C + R * Math.cos(a)} y2={C + R * Math.sin(a)} stroke="var(--line-2)" strokeWidth={h % 6 === 0 ? 1.5 : 0.8} />
            {h % 6 === 0 && (
              <text x={C + (R - 24) * Math.cos(a)} y={C + (R - 24) * Math.sin(a) + 4} textAnchor="middle" fill="var(--muted)" fontSize="10" fontFamily="var(--mono)">
                {h}
              </text>
            )}
          </g>
        )
      })}
      {arc(p.bedtime, p.waketime, R - 2, 9, 'rgba(165,151,255,0.75)', 'Sleep window')}
      {arc(p.waketime, p.bedtime, R - 14, 5, 'rgba(240,182,74,0.6)', 'Light exposure (awake)')}
      {p.morningTherapy > 0 && arc(p.waketime, p.waketime + 0.5, R - 2, 11, '#f0e442', 'Bright light therapy')}
      {arc(p.waketime - 2, p.waketime + 1, R - 28, 6, 'rgba(95,212,200,0.75)', 'Cortisol awakening response')}
      {arc(p.bedtime - 2, p.waketime, R - 40, 5, 'rgba(108,178,255,0.6)', 'Melatonin window')}
      <text x={C} y={C - 6} textAnchor="middle" fill="var(--ink)" fontSize="13" fontFamily="var(--mono)">
        {phaseShift >= 0 ? '+' : ''}
        {phaseShift.toFixed(1)} h
      </text>
      <text x={C} y={C + 10} textAnchor="middle" fill="var(--muted)" fontSize="9.5">
        clock shift
      </text>
      <text x={C} y={C + 26} textAnchor="middle" fill="var(--muted)" fontSize="9">
        {phaseShift > 0.4 ? 'delayed' : phaseShift < -0.4 ? 'advanced' : 'entrained'}
      </text>
    </svg>
  )
}

const STAGE_NAME = ['Awake', 'Light sleep', 'Slow-wave', 'REM']

export function CircadianLab({ preset, tasks }: LabProps) {
  const [p, setP] = useState<CircadianParams>({ ...DEFAULT_CIRCADIAN })
  const [days, setDays] = useState(7)
  const [view, setView] = useState<'processes' | 'hypnogram' | 'light'>((preset as 'processes') || 'processes')
  const lab = useLabTasks('circadian', tasks)

  const run = useMemo(() => runCircadian(p, days), [p, days])
  const sum = useMemo(() => summarise(run), [run])
  const lastDay = run.filter((s) => s.t >= (days - 1) * 24)

  return (
    <LabFrame
      title="Chronobiology laboratory"
      subtitle="Change light and sleep timing, and watch sleep pressure, clock phase and sleep architecture respond."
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
            { value: 'processes', label: 'Two processes' },
            { value: 'hypnogram', label: 'Sleep architecture' },
            { value: 'light', label: 'Light and phase' },
          ]}
        />
      }
      controls={
        <>
          <h4>Schedule</h4>
          <Slider label="Bedtime" value={p.bedtime} min={20} max={28} step={0.5} onChange={(v) => setP({ ...p, bedtime: v })} format={(v) => `${String(Math.floor(v) % 24).padStart(2, '0')}:${v % 1 ? '30' : '00'}`} />
          <Slider label="Wake time" value={p.waketime} min={4} max={12} step={0.5} onChange={(v) => setP({ ...p, waketime: v })} format={(v) => `${String(Math.floor(v)).padStart(2, '0')}:${v % 1 ? '30' : '00'}`} />
          <Slider label="Days simulated" value={days} min={2} max={21} step={1} unit=" days" onChange={setDays} />

          <h4>Light</h4>
          <Slider label="Daytime light" value={p.dayLight} min={0} max={3} step={0.1} onChange={(v) => setP({ ...p, dayLight: v })} format={(v) => (v < 0.6 ? 'indoors only' : v < 1.6 ? 'typical' : 'bright / outdoors')} />
          <Slider
            label="Evening light (screens)"
            value={p.eveningLight}
            min={0}
            max={3}
            step={0.1}
            onChange={(v) => {
              setP({ ...p, eveningLight: v })
              if (v > 2) lab.complete('evening-light')
            }}
            format={(v) => (v < 0.6 ? 'dim' : v < 1.6 ? 'typical' : 'bright')}
            hint="Evening light delays the clock"
          />
          <Slider
            label="Morning bright light therapy"
            value={p.morningTherapy}
            min={0}
            max={3}
            step={0.1}
            onChange={(v) => {
              setP({ ...p, morningTherapy: v })
              if (v > 1.5) lab.complete('light-therapy')
            }}
            format={(v) => (v === 0 ? 'off' : `${(v * 3333).toFixed(0)} lux-equivalent`)}
            hint="30 minutes at wake time"
          />

          <h4>Other factors</h4>
          <Slider label="Intrinsic clock period" value={p.tau} min={23.5} max={25} step={0.1} unit=" h" onChange={(v) => setP({ ...p, tau: v })} hint="Human average is slightly over 24 h" />
          <Slider label="Melatonin (evening)" value={p.melatonin} min={0} max={1} step={0.05} onChange={(v) => setP({ ...p, melatonin: v })} format={(v) => (v === 0 ? 'none' : `${(v * 100).toFixed(0)}%`)} />
          <Slider
            label="Nights of total sleep deprivation"
            value={p.sleepDeprivationNights}
            min={0}
            max={3}
            step={1}
            unit=" nights"
            onChange={(v) => {
              setP({ ...p, sleepDeprivationNights: v })
              if (v > 0) lab.complete('deprivation')
            }}
            hint="From the start of the run"
          />

          <button className="btn small ghost" style={{ marginTop: 10 }} onClick={() => setP({ ...DEFAULT_CIRCADIAN })}>
            Reset
          </button>
          {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
        </>
      }
      foot="Two-process structure after Borbély (1982). The phase–response curve and mood readout are simplified; this cannot predict anyone's sleep."
    >
      <div className="grid g2" style={{ alignItems: 'center' }}>
        <ClockFace p={p} phaseShift={sum.finalPhase} />
        <Readout
          items={[
            { label: 'Mean sleep per night', value: (sum.nights.reduce((a, b) => a + b.hours, 0) / Math.max(1, sum.nights.length)).toFixed(1) + ' h', tone: sum.nights.length && sum.nights.reduce((a, b) => a + b.hours, 0) / sum.nights.length < 6 ? 'bad' : 'ok' },
            { label: 'Clock phase shift', value: (sum.finalPhase >= 0 ? '+' : '') + sum.finalPhase.toFixed(1) + ' h', tone: Math.abs(sum.finalPhase) > 2 ? 'bad' : Math.abs(sum.finalPhase) > 1 ? 'warn' : 'ok' },
            { label: 'Mean mood index', value: sum.meanMood.toFixed(2), tone: sum.meanMood < 0.45 ? 'bad' : sum.meanMood > 0.6 ? 'ok' : 'warn' },
            { label: 'Mean REM fraction', value: ((sum.nights.reduce((a, b) => a + b.remFraction, 0) / Math.max(1, sum.nights.length)) * 100).toFixed(0) + '%' },
          ]}
        />
      </div>

      {view === 'processes' && (
        <>
          <LineChart
            series={[
              { name: 'Process S: sleep pressure', points: lastDay.map((s) => [s.t % 24, s.s]), color: 'var(--accent)' },
              { name: 'Process C: circadian alertness', points: lastDay.map((s) => [s.t % 24, (s.c + 1) / 2]), color: 'var(--violet)', dash: '6 4' },
              { name: 'Melatonin', points: lastDay.map((s) => [s.t % 24, s.melatoninLevel]), color: 'var(--blue)' },
              { name: 'Asleep', points: lastDay.map((s) => [s.t % 24, s.asleep ? 1 : 0]), color: 'rgba(165,151,255,0.4)', area: true, width: 0.5 },
            ]}
            xLabel="Clock hour"
            yLabel="Normalised level"
            xDomain={[0, 24]}
            yDomain={[0, 1.05]}
            alt="Sleep pressure rises through the waking day and falls during sleep, while the circadian alertness signal oscillates with a 24-hour period."
            height={250}
          />
          <Callout title="Two processes, not one">
            <p>
              Sleepiness is not a single quantity. Process S (sleep pressure) builds the longer you are awake and dissipates while you sleep. Process C (the circadian signal) oscillates regardless of how long you have been awake. You fall asleep when pressure crosses
              a threshold that the circadian signal is itself moving up and down.
            </p>
            <p style={{ margin: 0 }}>
              That is why you can be exhausted at 4 a.m. and wide awake at 10 a.m. after no sleep at all: pressure is high in both cases, but the circadian signal has turned. It is also why shifting your bedtime by three hours does not simply shift your sleep by three
              hours.
            </p>
          </Callout>
          {p.sleepDeprivationNights > 0 && (
            <Callout tone="violet" title="Sleep deprivation as a rapid antidepressant">
              <p>
                Total sleep deprivation improves mood in roughly half of patients with depression, and it does so within a day: far faster than any conventional medication. Then almost all of them relapse after recovery sleep, often after a nap of only a few minutes.
              </p>
              <p style={{ margin: 0 }}>
                This has been known since the 1970s and remains one of the most striking facts in the field. It argues strongly against any model in which depression requires weeks of molecular change to lift. It is used clinically only in combination with light
                therapy and sleep-phase advance to hold the gain, and it is not a self-administered treatment: sleep deprivation can trigger mania in bipolar disorder.
              </p>
            </Callout>
          )}
        </>
      )}

      {view === 'hypnogram' && (
        <>
          <LineChart
            series={[{ name: 'Sleep stage', points: lastDay.map((s) => [s.t % 24, 3 - s.stage]), color: 'var(--accent)', width: 1.8 }]}
            xLabel="Clock hour"
            yLabel="Stage (REM at bottom)"
            xDomain={[0, 24]}
            yDomain={[-0.3, 3.3]}
            alt="Hypnogram showing the progression through light sleep, slow-wave sleep and REM across the night."
            height={200}
            legend={false}
          />
          <p className="tiny muted">Vertical axis, top to bottom: {STAGE_NAME.map((s, i) => `${3 - i} = ${s}`).join(' · ')}</p>
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th>Night</th>
                  <th className="num">Total sleep</th>
                  <th className="num">Mid-sleep</th>
                  <th className="num">Slow-wave</th>
                  <th className="num">REM</th>
                </tr>
              </thead>
              <tbody>
                {sum.nights.slice(0, 10).map((n) => (
                  <tr key={n.night}>
                    <td>{n.night + 1}</td>
                    <td className="num">{n.hours.toFixed(1)} h</td>
                    <td className="num">{`${String(Math.floor(n.midSleep)).padStart(2, '0')}:${String(Math.round((n.midSleep % 1) * 60)).padStart(2, '0')}`}</td>
                    <td className="num">{(n.swsFraction * 100).toFixed(0)}%</td>
                    <td className="num">{(n.remFraction * 100).toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Callout tone="warn" title="What sleep studies find in depression, and what that is worth">
            <p>
              Polysomnography in depression classically shows shortened REM latency, increased REM density and reduced slow-wave sleep. These were among the first objective abnormalities found in psychiatry, and they were proposed as diagnostic markers.
            </p>
            <p style={{ margin: 0 }}>
              They are not specific. Shortened REM latency also occurs in narcolepsy, after alcohol withdrawal and with several medications, and most antidepressants suppress REM, which confounds any study of treated patients. Meanwhile insomnia, which is far easier
              to measure, roughly doubles the risk of developing depression in prospective studies: the simplest sleep measure turns out to be the most useful one.
            </p>
          </Callout>
          <RefList ids={['baglioni2011', 'wu1990']} />
        </>
      )}

      {view === 'light' && (
        <>
          <LineChart
            series={[{ name: 'Clock phase shift', points: run.filter((_, i) => i % 4 === 0).map((s) => [s.t / 24, s.phaseShift]), color: 'var(--accent)', width: 2.4 }]}
            xLabel="Days"
            yLabel="Phase shift"
            unit="h, negative = advanced"
            alt="Accumulated circadian phase shift over the simulated days."
            height={220}
            hLines={[{ y: 0, label: 'entrained', color: 'var(--muted)' }]}
            legend={false}
          />
          <Callout title="Light is the clock's only strong input">
            <p>
              The human clock runs slightly long, so without light it drifts later each day. Morning light advances it; evening light delays it. The same amount of light has opposite effects depending on when it arrives, which is what the phase–response curve
              describes.
            </p>
            <p style={{ margin: 0 }}>
              Try the classic experiment: set the intrinsic period to 24.8 h with daytime light at "indoors only" and watch the clock drift. Then add morning bright light and watch it lock back on. That mechanism is why bright light therapy works for seasonal
              depression, and a randomised trial found it also helped in non-seasonal depression, where it outperformed placebo while fluoxetine alone did not in that trial.
            </p>
          </Callout>
          <RefList ids={['golden2005', 'lam2016', 'rosenthal1984', 'borbely1982']} />
        </>
      )}

      <ModelCard
        variables={['Bedtime, wake time and days simulated', 'Daytime, evening and therapeutic light', 'Intrinsic clock period, evening melatonin, nights of sleep deprivation']}
        assumptions={[
          'Two-process model: exponential build-up of sleep pressure with a 14.4 h time constant and decay with a 2.6 h constant, gated by a sinusoidal circadian signal.',
          'The phase–response curve is a single sinusoid. Real curves are asymmetric and depend on light intensity, duration, wavelength and prior light history.',
          'Sleep stages are generated from a fixed 90-minute cycle with a bias toward slow-wave sleep early and REM late, rather than from any neural model.',
        ]}
        modelled={[
          'The mood index is an invented function of phase misalignment, sleep debt and light exposure. No such validated function exists.',
          'The transient lift from sleep deprivation is imposed by the model, not emergent from it.',
        ]}
        notInferable={['Any individual\'s sleep, chronotype or optimal schedule', 'Whether light therapy or sleep timing changes would help a particular person', 'Clinical sleep advice of any kind']}
        refs={['borbely1982', 'golden2005', 'baglioni2011', 'wu1990']}
      />
    </LabFrame>
  )
}
