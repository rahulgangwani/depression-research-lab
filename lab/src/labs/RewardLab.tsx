import { useMemo, useState } from 'react'
import { DEFAULT_REWARD, PROFILES, learningCurve, runTask, summarise, type RewardParams } from '../sim/reward'
import { LineChart } from '../ui/charts'
import { Callout, ModelCard, Readout, RefList, Segmented, Slider } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

export function RewardLab({ preset, tasks }: LabProps) {
  const [p, setP] = useState<RewardParams>({ ...DEFAULT_REWARD })
  const [profile, setProfile] = useState('typical')
  const [view, setView] = useState<'task' | 'compare' | 'rpe'>((preset as 'task') || 'task')
  const lab = useLabTasks('reward', tasks)

  const trials = useMemo(() => runTask(p, 160, 7), [p])
  const sum = useMemo(() => summarise(trials, p), [trials, p])
  const curve = useMemo(() => learningCurve(trials), [trials])

  const comparisons = useMemo(
    () =>
      PROFILES.map((pr) => {
        const params = { ...DEFAULT_REWARD, ...pr.params }
        const t = runTask(params, 160, 7)
        return { ...pr, curve: learningCurve(t), summary: summarise(t, params) }
      }),
    [],
  )

  const applyProfile = (id: string) => {
    setProfile(id)
    const pr = PROFILES.find((x) => x.id === id)!
    setP({ ...DEFAULT_REWARD, ...pr.params })
    if (id !== 'typical') lab.complete('profile')
  }

  return (
    <LabFrame
      title="Reward and motivation laboratory"
      subtitle="A probabilistic reward task driven by a reinforcement-learning agent whose parameters you set."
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
            { value: 'task', label: 'Run the task' },
            { value: 'compare', label: 'Compare profiles' },
            { value: 'rpe', label: 'Prediction error' },
          ]}
        />
      }
      controls={
        <>
          <h4>Profile preset</h4>
          <select value={profile} onChange={(e) => applyProfile(e.currentTarget.value)} aria-label="Profile preset">
            {PROFILES.map((pr) => (
              <option key={pr.id} value={pr.id}>
                {pr.name}
              </option>
            ))}
          </select>
          <p className="tiny muted" style={{ marginTop: 6 }}>
            {PROFILES.find((x) => x.id === profile)?.note}
          </p>

          <h4>Agent parameters</h4>
          <Slider
            label="Reward sensitivity"
            value={p.rewardSensitivity}
            min={0}
            max={1.5}
            step={0.05}
            onChange={(v) => {
              setP({ ...p, rewardSensitivity: v })
              setProfile('custom')
            }}
            format={(v) => v.toFixed(2)}
            hint="How much a delivered reward is worth"
          />
          <Slider label="Learning rate (α)" value={p.learningRate} min={0.01} max={1} step={0.01} onChange={(v) => (setP({ ...p, learningRate: v }), setProfile('custom'))} format={(v) => v.toFixed(2)} hint="How fast value estimates update" />
          <Slider label="Effort cost" value={p.effortCost} min={0} max={0.8} step={0.02} onChange={(v) => (setP({ ...p, effortCost: v }), setProfile('custom'))} format={(v) => v.toFixed(2)} hint="Subtracted from the richer option's value" />
          <Slider label="Choice consistency (β)" value={p.beta} min={0.5} max={12} step={0.5} onChange={(v) => (setP({ ...p, beta: v }), setProfile('custom'))} format={(v) => v.toFixed(1)} hint="Higher = choices follow values more tightly" />

          <h4>Task</h4>
          <Slider label="Rich option pay-out" value={p.pRich} min={0.5} max={1} step={0.05} onChange={(v) => setP({ ...p, pRich: v })} format={(v) => `${(v * 100).toFixed(0)}%`} />
          <Slider label="Lean option pay-out" value={p.pLean} min={0} max={0.5} step={0.05} onChange={(v) => setP({ ...p, pLean: v })} format={(v) => `${(v * 100).toFixed(0)}%`} />

          <button className="btn small ghost" style={{ marginTop: 10 }} onClick={() => applyProfile('typical')}>
            Reset
          </button>
          {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
        </>
      }
      foot="A simulated agent, not a person. Parameters here are deliberately separable; in real data they are correlated and harder to identify."
    >
      {view === 'task' && (
        <>
          <LineChart
            series={[{ name: 'Choosing the richer option', points: curve, color: 'var(--accent)', width: 2.4 }]}
            xLabel="Trial"
            yLabel="Proportion choosing richer option"
            yDomain={[0, 1]}
            alt={`Learning curve. By the end of the task the agent chose the richer option on ${(sum.lateRichRate * 100).toFixed(0)} percent of trials.`}
            height={230}
            hLines={[{ y: 0.5, label: 'chance', color: 'var(--muted)' }]}
            legend={false}
          />
          <Readout
            items={[
              { label: 'Rich choices overall', value: (sum.richChoiceRate * 100).toFixed(0) + '%' },
              { label: 'Rich choices, last quarter', value: (sum.lateRichRate * 100).toFixed(0) + '%', tone: sum.lateRichRate > 0.7 ? 'ok' : sum.lateRichRate < 0.55 ? 'bad' : 'warn' },
              { label: 'Trials to criterion', value: sum.trialsToCriterion === null ? 'not reached' : String(sum.trialsToCriterion), tone: sum.trialsToCriterion === null ? 'bad' : undefined },
              { label: 'Mean |prediction error|, late', value: sum.lateRpe.toFixed(3) },
              { label: 'Total reward value', value: sum.totalReward.toFixed(1) },
            ]}
          />
          <Callout title="The diagnostic question">
            <p style={{ margin: 0 }}>
              Two numbers tell you which mechanism is at work. <b>Trials to criterion</b> tells you how fast learning happened. <b>Late rich-choice rate</b> tells you how strong the learned preference became. A low learning rate delays the curve but it still gets
              there. Low reward sensitivity lets the curve rise on schedule but flattens below where it should. High effort cost can leave the preference absent entirely while learning is perfectly intact. Try each in turn and watch which of the two numbers moves.
            </p>
          </Callout>
        </>
      )}

      {view === 'compare' && (
        <>
          <LineChart
            series={comparisons.map((c, i) => ({ name: c.name, points: c.curve, dash: i === 0 ? '' : ['6 4', '2 3', '8 3 2 3', '4 2'][i - 1] }))}
            xLabel="Trial"
            yLabel="Proportion choosing richer option"
            yDomain={[0, 1]}
            alt="Learning curves for five parameter profiles: typical, low reward sensitivity, low learning rate, high effort cost and noisy choice."
            height={260}
            hLines={[{ y: 0.5, label: 'chance', color: 'var(--muted)' }]}
          />
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th>Profile</th>
                  <th className="num">Trials to criterion</th>
                  <th className="num">Late rich-choice rate</th>
                  <th>Signature</th>
                </tr>
              </thead>
              <tbody>
                {comparisons.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td className="num">{c.summary.trialsToCriterion ?? '—'}</td>
                    <td className="num">{(c.summary.lateRichRate * 100).toFixed(0)}%</td>
                    <td className="small muted">{c.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Callout tone="violet" title="Why anhedonia needs taking apart">
            <p>
              All five agents look "less motivated" if you only record how often they picked the better option. They are not doing the same thing. Huys and colleagues fitted models like this one to pooled data from a probabilistic reward task and found that
              anhedonia and depression tracked <em>reward sensitivity</em> rather than learning rate, which the behavioural summary alone cannot distinguish.
            </p>
            <p style={{ margin: 0 }}>
              This matters clinically because the mechanisms imply different treatments. Reduced pleasure from reward, reduced willingness to expend effort for it, and slow updating of expectations are three different problems. Treadway and Zald argued that the
              depression literature conflated "liking" with "wanting", and that the motivational component is the one more closely tied to mesolimbic dopamine.
            </p>
          </Callout>
          <RefList ids={['huys2013', 'treadway2011', 'pizzagalli2014']} />
        </>
      )}

      {view === 'rpe' && (
        <>
          <LineChart
            series={[
              { name: 'Prediction error', points: trials.map((t) => [t.n, t.rpe]), color: 'var(--rose)', width: 1.4 },
              { name: 'Value of rich option', points: trials.map((t) => [t.n, t.values[1]]), color: 'var(--accent)' },
              { name: 'Value of lean option', points: trials.map((t) => [t.n, t.values[0]]), color: 'var(--blue)', dash: '5 4' },
            ]}
            xLabel="Trial"
            yLabel="Value / error"
            alt="Prediction errors shrink as value estimates converge on the true pay-out probabilities."
            height={250}
            hLines={[{ y: 0, color: 'var(--muted)' }]}
          />
          <Callout title="Dopamine signals surprise, not pleasure">
            <p>
              Watch the red line. Early on, errors are large in both directions because the agent has no idea what to expect. As the value estimates converge, the errors shrink toward zero even though the rewards keep arriving at the same rate.
            </p>
            <p>
              This is the single most important fact about the dopamine signal and the one most often got wrong in popular accounts. Schultz and colleagues recorded monkey dopamine neurons and found that a fully predicted reward produces no burst at all; the burst
              migrates backward in time to the earliest cue that predicts it; and an expected reward that fails to arrive produces a pause below baseline. The neuron is reporting the difference between expectation and outcome.
            </p>
            <p style={{ margin: 0 }}>
              So "dopamine is the pleasure chemical" is not a simplification of this finding, it is a contradiction of it. And it changes what anhedonia could mean: if the teaching signal is weak or the values it updates are compressed, the world stops being able to
              teach you that things are worth doing, which is a different complaint from not enjoying them.
            </p>
          </Callout>
          <RefList ids={['schultz1997', 'huys2013', 'hikosaka2010']} />
        </>
      )}

      <ModelCard
        variables={['Reward sensitivity, learning rate, effort cost and choice consistency', 'Pay-out probabilities of the two options']}
        assumptions={[
          'A Rescorla-Wagner / temporal-difference learner with a softmax choice rule: the standard model in this literature.',
          'Only two options, no state transitions, no decay of learned values, and no distinction between model-free and model-based learning.',
          'The simulated dopamine trace is the prediction error plus a tonic offset, which is a simplification: real dopamine signals also carry novelty, salience and movement-related components.',
        ]}
        modelled={[
          'Parameters here are independent by construction. When fitting real behaviour they trade off against one another, which is why model identifiability is a serious methodological issue.',
          'Nothing in this lab is fitted to data: it generates behaviour from parameters, the reverse of what research does.',
        ]}
        notInferable={['Any person\'s reward processing', 'That a given parameter is abnormal in depression', 'Whether a treatment would change any of these parameters']}
        refs={['schultz1997', 'huys2013', 'treadway2011']}
      />
    </LabFrame>
  )
}
