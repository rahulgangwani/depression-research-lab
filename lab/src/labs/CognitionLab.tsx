import { useMemo, useState } from 'react'
import {
  ACTIVITIES,
  ACTIVITY_BY_ID,
  DEFAULT_ACTIVATION,
  DISTORTIONS,
  SCENARIOS,
  STRATEGY_NOTES,
  runActivation,
  runRumination,
  type RuminationParams,
} from '../sim/behaviour'
import { LineChart } from '../ui/charts'
import { Callout, ModelCard, Readout, RefList, Segmented, Slider, Toggle } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

type View = 'appraisal' | 'rumination' | 'activation'

export function CognitionLab({ preset, tasks }: LabProps) {
  const [view, setView] = useState<View>((preset as View) || 'appraisal')
  const lab = useLabTasks('cognition', tasks)

  /* Thought record */
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id)
  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!
  const [picked, setPicked] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const [beliefBefore, setBeliefBefore] = useState(90)
  const [beliefAfter, setBeliefAfter] = useState(90)
  const [revealed, setRevealed] = useState(false)

  const correct = picked.filter((d) => scenario.distortions.includes(d))
  const missed = scenario.distortions.filter((d) => !picked.includes(d))
  const wrong = picked.filter((d) => !scenario.distortions.includes(d))

  /* Rumination */
  const [brooding, setBrooding] = useState(0.8)
  const [strategy, setStrategy] = useState<RuminationParams['strategy']>('none')
  const rum = useMemo(() => runRumination({ broodingTendency: brooding, strategy, cycles: 24 }), [brooding, strategy])
  const rumNone = useMemo(() => runRumination({ broodingTendency: brooding, strategy: 'none', cycles: 24 }), [brooding])

  /* Behavioural activation */
  const [chosen, setChosen] = useState<string[]>(['walk', 'music', 'cook'])
  const [scheduled, setScheduled] = useState(false)
  const [avoidance, setAvoidance] = useState(DEFAULT_ACTIVATION.avoidance)
  const run = useMemo(() => runActivation({ ...DEFAULT_ACTIVATION, chosen, scheduled, avoidance }, 9), [chosen, scheduled, avoidance])
  const runOther = useMemo(() => runActivation({ ...DEFAULT_ACTIVATION, chosen, scheduled: !scheduled, avoidance }, 9), [chosen, scheduled, avoidance])
  const meanReward = chosen.length ? chosen.reduce((a, id) => a + ACTIVITY_BY_ID[id].reward, 0) / chosen.length : 0
  const meanMastery = chosen.length ? chosen.reduce((a, id) => a + ACTIVITY_BY_ID[id].mastery, 0) / chosen.length : 0

  const toggleActivity = (id: string) => {
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 6 ? [...c, id] : c))
    lab.complete('schedule')
  }

  return (
    <LabFrame
      title="Cognitive and behavioural laboratory"
      subtitle="The maintaining loops themselves — the things therapy actually works on, rather than the biology underneath them."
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
            { value: 'appraisal', label: 'Thought record' },
            { value: 'rumination', label: 'Rumination loop' },
            { value: 'activation', label: 'Behavioural activation' },
          ]}
        />
      }
      controls={
        <>
          {view === 'appraisal' && (
            <>
              <h4>Situation</h4>
              <select
                value={scenarioId}
                onChange={(e) => {
                  setScenarioId(e.currentTarget.value)
                  setPicked([])
                  setChecked(false)
                  setRevealed(false)
                  setBeliefAfter(90)
                  setBeliefBefore(90)
                }}
                aria-label="Situation"
              >
                {SCENARIOS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.situation.slice(0, 44)}…
                  </option>
                ))}
              </select>
              <Slider label="How much do you believe the thought?" value={beliefBefore} min={0} max={100} step={5} onChange={setBeliefBefore} format={(v) => `${v}%`} hint="Rate it before working through the evidence" />
              {revealed && <Slider label="And now?" value={beliefAfter} min={0} max={100} step={5} onChange={(v) => (setBeliefAfter(v), lab.complete('rerate'))} format={(v) => `${v}%`} />}
            </>
          )}

          {view === 'rumination' && (
            <>
              <h4>The loop</h4>
              <Slider label="Brooding tendency" value={brooding} min={0} max={1} step={0.05} onChange={(v) => (setBrooding(v), lab.complete('brooding'))} format={(v) => v.toFixed(2)} hint="How strongly attention returns to causes and consequences of low mood" />
              <h4>Interruption strategy</h4>
              <select value={strategy} onChange={(e) => (setStrategy(e.currentTarget.value as RuminationParams['strategy']), lab.complete('strategy'))} aria-label="Strategy">
                {Object.entries(STRATEGY_NOTES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
              <p className="tiny muted" style={{ marginTop: 6 }}>
                {STRATEGY_NOTES[strategy].note}
              </p>
            </>
          )}

          {view === 'activation' && (
            <>
              <h4>Schedule up to six activities</h4>
              <div className="chip-row vertical">
                {ACTIVITIES.map((a) => (
                  <button key={a.id} className={'chip' + (chosen.includes(a.id) ? ' on' : '')} onClick={() => toggleActivity(a.id)} aria-pressed={chosen.includes(a.id)} title={`Pleasure ${a.reward.toFixed(2)}, mastery ${a.mastery.toFixed(2)}, effort ${a.effort.toFixed(2)}`}>
                    {a.name}
                  </button>
                ))}
              </div>
              <Toggle label="Schedule regardless of mood" checked={scheduled} onChange={(v) => (setScheduled(v), lab.complete('scheduled'))} hint="The behavioural activation manoeuvre: act first, let mood follow" />
              <Slider label="Avoidance gradient" value={avoidance} min={0} max={1} step={0.05} onChange={(v) => (setAvoidance(v), lab.complete('avoidance'))} format={(v) => v.toFixed(2)} hint="How strongly low mood suppresses effortful activity" />
            </>
          )}
          {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
        </>
      }
      foot="These are models of psychological theories, not of any person. The scenarios are written for this site and describe no real individual."
    >
      {view === 'appraisal' && (
        <>
          <div className="panel">
            <div className="panel-head">
              <h4 style={{ margin: 0 }}>Situation</h4>
            </div>
            <div className="panel-body stack">
              <p className="small" style={{ margin: 0 }}>
                {scenario.situation}
              </p>
              <blockquote className="thought">{scenario.thought}</blockquote>
              <p className="tiny muted" style={{ margin: 0 }}>
                Believed at {beliefBefore}%.
              </p>
            </div>
          </div>

          <h4>Which patterns are in this thought?</h4>
          <p className="small muted" style={{ marginTop: 0 }}>
            Select every one you can identify, then check. More than one applies.
          </p>
          <div className="chip-row">
            {DISTORTIONS.map((d) => (
              <button
                key={d.id}
                className={'chip' + (picked.includes(d.id) ? ' on' : '') + (checked ? (scenario.distortions.includes(d.id) ? ' right' : picked.includes(d.id) ? ' wrong' : '') : '')}
                onClick={() => !checked && setPicked((s) => (s.includes(d.id) ? s.filter((x) => x !== d.id) : [...s, d.id]))}
                aria-pressed={picked.includes(d.id)}
                title={d.definition}
              >
                {d.name}
              </button>
            ))}
          </div>
          <div className="row" style={{ gap: 8, marginTop: 10 }}>
            <button className="btn small" onClick={() => (setChecked(true), lab.complete('identify'))} disabled={checked || !picked.length}>
              Check
            </button>
            <button className="btn small ghost" onClick={() => (setPicked([]), setChecked(false), setRevealed(false))}>
              Start again
            </button>
          </div>

          {checked && (
            <div className="feedback" style={{ marginTop: 14 }}>
              <p className="small" style={{ marginTop: 0 }}>
                <b>
                  {correct.length} of {scenario.distortions.length} identified.
                </b>{' '}
                {missed.length > 0 && <>Also present: {missed.map((m) => DISTORTIONS.find((d) => d.id === m)!.name).join(', ')}. </>}
                {wrong.length > 0 && <>Not really present here: {wrong.map((m) => DISTORTIONS.find((d) => d.id === m)!.name).join(', ')}. </>}
              </p>
              <p className="tiny muted" style={{ margin: 0 }}>
                Labelling the pattern is the easy half, and on its own it changes very little. The next step is where the work is.
              </p>
            </div>
          )}

          {checked && (
            <>
              <h4 style={{ marginTop: 22 }}>Now test it against what is actually known</h4>
              <div className="split">
                <div className="panel">
                  <div className="panel-head">
                    <h4 style={{ margin: 0 }}>Supports the thought</h4>
                  </div>
                  <div className="panel-body">
                    <ul className="small">
                      {scenario.evidenceFor.map((e) => (
                        <li key={e}>{e}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="panel">
                  <div className="panel-head">
                    <h4 style={{ margin: 0 }}>Argues against it</h4>
                  </div>
                  <div className="panel-body">
                    <ul className="small">
                      {scenario.evidenceAgainst.map((e) => (
                        <li key={e}>{e}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              {!revealed ? (
                <button className="btn small" style={{ marginTop: 12 }} onClick={() => (setRevealed(true), lab.complete('alternative'))}>
                  Show a balanced alternative
                </button>
              ) : (
                <>
                  <blockquote className="thought alt" style={{ marginTop: 12 }}>
                    {scenario.alternative}
                  </blockquote>
                  <Readout
                    items={[
                      { label: 'Belief before', value: `${beliefBefore}%` },
                      { label: 'Belief after', value: `${beliefAfter}%`, tone: beliefAfter < beliefBefore ? 'ok' : 'warn' },
                      { label: 'Change', value: `${beliefAfter - beliefBefore} points` },
                    ]}
                  />
                  <Callout tone="violet" title="What the alternative is not">
                    <p>
                      It is not positive thinking, and it is not reassurance. Notice that it keeps the evidence that supports the original thought — the friend really did take longer than usual, the stumble really was visible. A balanced alternative that
                      denies the facts does not survive contact with reality and does not help.
                    </p>
                    <p style={{ margin: 0 }}>
                      The target is not the mood directly but the behaviour the thought licenses: {scenario.behaviouralConsequence.toLowerCase()} That is the step that keeps the belief alive, because it removes any experience that could disconfirm it.
                    </p>
                  </Callout>
                </>
              )}
            </>
          )}
          <Callout title="Is the thinking the cause or the consequence?" tone="warn">
            <p style={{ margin: 0 }}>
              Honest answer: unresolved, and probably both. Negative biases in attention, memory and interpretation are reliably observed in depression — Gotlib and Joormann review the evidence — and they predict later episodes in some prospective studies.
              But low mood also produces these biases experimentally in people who have never been depressed, and cognitive therapy's benefits do not clearly depend on changing beliefs in the way the theory predicted. Treat "distorted thinking causes
              depression" as a useful clinical model with mixed mechanistic support, not as an established causal claim.
            </p>
          </Callout>
          <RefList ids={['gotlib2010', 'disner2011', 'hofmann2012', 'derubeis2008']} />
        </>
      )}

      {view === 'rumination' && (
        <>
          <LineChart
            series={[
              { name: 'With no strategy', points: rumNone.map((r) => [r.cycle, r.mood] as [number, number]), color: 'var(--muted)', dash: '6 4' },
              { name: STRATEGY_NOTES[strategy].label, points: rum.map((r) => [r.cycle, r.mood] as [number, number]), color: 'var(--accent)', width: 2.4 },
            ]}
            xLabel="Cycles of the loop"
            yLabel="Mood (0–10)"
            yDomain={[0, 6]}
            alt={`Mood across 24 cycles of the rumination loop, with and without ${STRATEGY_NOTES[strategy].label}.`}
            height={250}
          />
          <LineChart
            series={[{ name: 'Accessibility of negative material', points: rum.map((r) => [r.cycle, r.accessibility] as [number, number]), color: 'var(--rose)', width: 2 }]}
            xLabel="Cycles of the loop"
            yLabel="Accessibility (0–1)"
            yDomain={[0, 1]}
            alt="How easily negative material comes to mind rises as the loop runs."
            legend={false}
            height={180}
          />
          <Readout
            items={[
              { label: 'Strategy', value: STRATEGY_NOTES[strategy].label },
              { label: 'Final mood', value: rum[rum.length - 1].mood.toFixed(2), tone: rum[rum.length - 1].mood > 3.5 ? 'ok' : 'bad' },
              { label: 'Without any strategy', value: rumNone[rumNone.length - 1].mood.toFixed(2) },
              { label: 'Difference', value: (rum[rum.length - 1].mood - rumNone[rumNone.length - 1].mood).toFixed(2) },
            ]}
          />
          <p className="small">
            <b>Evidence for this strategy:</b> {STRATEGY_NOTES[strategy].evidence}
          </p>
          <Callout title="The loop is self-feeding, which is why it does not resolve by thinking harder">
            <p>
              Each pass makes negative material easier to retrieve, which makes the next pass more negative. Nolen-Hoeksema's response-styles theory proposed that this is what turns a bad day into an episode, and the longitudinal evidence supports it:
              rumination predicts onset, severity and duration, and the self-report measures separate a "brooding" component that carries most of the prediction from a "reflective pondering" component that does not.
            </p>
            <p style={{ margin: 0 }}>
              An important distinction: it is not thinking about problems that does the damage, it is the abstract, evaluative form — "why am I like this", "what does this say about me". The same amount of thought directed at concrete next actions behaves
              differently. That is why problem-solving dampens the loop in this model while brooding does not, and it is the rationale behind the concreteness-training approach.
            </p>
          </Callout>
          <RefList ids={['nolenhoeksema2008', 'kuyken2016', 'goldberg2018']} />
        </>
      )}

      {view === 'activation' && (
        <>
          <LineChart
            series={[
              { name: scheduled ? 'Scheduled regardless of mood' : 'Activity follows mood', points: run.map((d) => [d.day, d.mood] as [number, number]), color: 'var(--accent)', width: 2.4 },
              { name: scheduled ? 'If activity followed mood instead' : 'If activity were scheduled instead', points: runOther.map((d) => [d.day, d.mood] as [number, number]), color: 'var(--violet)', dash: '6 4' },
            ]}
            xLabel="Day"
            yLabel="Mood (0–10)"
            yDomain={[0, 10]}
            alt="Mood over three weeks with the chosen activity schedule, compared with the alternative policy."
            height={250}
          />
          <LineChart
            series={[{ name: 'Proportion of scheduled activities completed', points: run.map((d) => [d.day, d.completed] as [number, number]), color: 'var(--ok)', width: 2 }]}
            xLabel="Day"
            yLabel="Completed"
            yDomain={[0, 1]}
            alt="Proportion of the scheduled activities actually completed each day."
            legend={false}
            height={170}
          />
          <Readout
            items={[
              { label: 'Activities scheduled', value: String(chosen.length) },
              { label: 'Mean pleasure value', value: meanReward.toFixed(2) },
              { label: 'Mean mastery value', value: meanMastery.toFixed(2) },
              { label: 'Mood on day 21', value: run[run.length - 1].mood.toFixed(2), tone: run[run.length - 1].mood > 6 ? 'ok' : run[run.length - 1].mood > 4 ? 'warn' : 'bad' },
              { label: 'Completion rate, final week', value: `${((run.slice(-7).reduce((a, b) => a + b.completed, 0) / 7) * 100).toFixed(0)}%` },
            ]}
          />
          <Callout tone="violet" title="Why 'wait until you feel like it' fails">
            <p>
              Leave scheduling off and watch what happens. The probability of doing each activity depends on mood and on how much effort it takes, so low mood removes the high-effort activities first — which are, inconveniently, the ones carrying the most
              reinforcement. What survives is scrolling and napping: almost no effort, almost no reward. Mood then settles at whatever that thin diet supports, and the loop is stable.
            </p>
            <p>
              Switch scheduling on and the order reverses. Activity happens because it is in the diary, reinforcement arrives, mood follows. This is the entire argument of behavioural activation, and it explains why the therapy insists on acting from the plan
              rather than from the feeling.
            </p>
            <p style={{ margin: 0 }}>
              It is not a small intervention. In Dimidjian and colleagues' randomised trial, behavioural activation performed comparably to antidepressant medication among more severely depressed participants, and both outperformed cognitive therapy in that
              subgroup; a later meta-analysis found no significant difference between behavioural activation and cognitive behavioural therapy overall. For a treatment that consists largely of scheduling activities, that is a notable result.
            </p>
          </Callout>
          <RefList ids={['dimidjian2006', 'ekers2014', 'cuijpers2020', 'noetel2024']} />
        </>
      )}

      <ModelCard
        variables={[
          'Which patterns you identify, and your belief ratings before and after (thought record)',
          'Brooding tendency and interruption strategy (rumination loop)',
          'Which activities are scheduled, whether they are scheduled independently of mood, and the avoidance gradient',
        ]}
        assumptions={[
          'Mood drifts toward a set point determined by how much reinforcement arrived: a formalisation of Lewinsohn\'s behavioural account, with coefficients chosen so the loop behaves as the theory describes.',
          'The pleasure, mastery and effort values attached to each activity are illustrative. What is reinforcing is highly individual, which is precisely why behavioural activation involves monitoring rather than a fixed list.',
          'The rumination model treats accessibility of negative material as a single quantity that rises with brooding. Real memory and attention effects are more differentiated.',
          'Strategy effects are set as fixed dampening coefficients ordered by the strength of the evidence behind them, not estimated from trial data.',
        ]}
        modelled={[
          'Nothing here is measured. The mood trajectories are outputs of a formula, not of any person\'s experience.',
          'The thought-record scenarios were written for this site. They describe no real individual.',
          'The relative size of the strategy effects in the chart carries no information about their relative clinical effectiveness.',
        ]}
        notInferable={[
          'Which therapy would suit any person',
          'How much any person\'s mood would change from any activity',
          'That cognitive distortions cause depression — the direction of causation is unresolved',
        ]}
        refs={['dimidjian2006', 'nolenhoeksema2008', 'gotlib2010', 'hofmann2012']}
      />
    </LabFrame>
  )
}
