/** Lecture figures for the mind, detection and prevention modules (9–12). */
import { Arrow, Box, Fig, Footnote, Heading, K, Markers, Para, PathArrow, Text, linePath, phi } from '../figkit'

/* ---------- Beck's model as a loop ---------- */

export function CognitiveLoop() {
  return (
    <Fig h={330} label="Beck's cognitive model as a loop: negative beliefs about self, world and future bias attention, interpretation and memory, which lowers mood, which confirms the beliefs. A single SSRI dose shifts emotional processing within hours.">
      <Markers id="cg" colors={{ dim: K.dim, violet: K.violet, rose: K.rose }} />
      <rect x={14} y={34} width={210} height={186} rx={14} fill="none" stroke={K.line2} strokeDasharray="5 4" />
      <Text x={24} y={52} size={10} color={K.dim}>
        schemas
      </Text>
      <polygon points="120,66 46,190 194,190" fill="color-mix(in srgb, var(--rose) 10%, transparent)" stroke={K.rose} />
      {[
        { x: 120, y: 60, t: 'Self' },
        { x: 46, y: 206, t: 'World' },
        { x: 194, y: 206, t: 'Future' },
      ].map((v) => (
        <Text key={v.t} x={v.x} y={v.y} size={11.5} anchor="middle" weight={600}>
          {v.t}
        </Text>
      ))}
      <Text x={120} y={150} size={11} anchor="middle" color={K.rose} weight={600}>
        negative
      </Text>
      <Text x={120} y={164} size={11} anchor="middle" color={K.rose} weight={600}>
        triad
      </Text>
      <Arrow x1={226} y1={128} x2={258} y2={128} m="cg-dim" />
      <rect x={260} y={58} width={160} height={150} rx={10} fill={K.panel} stroke={K.line2} />
      <Text x={340} y={78} size={11.5} anchor="middle" weight={600}>
        Biased processing
      </Text>
      {[
        ['Attention', 'stays on negative'],
        ['Interpretation', 'ambiguity read negatively'],
        ['Memory', 'negative recalled better'],
      ].map(([a, b], i) => (
        <g key={a}>
          <Text x={274} y={104 + i * 34} size={10.5} weight={600} color={K.ink}>
            {a}
          </Text>
          <Text x={274} y={118 + i * 34} size={9.5} color={K.dim}>
            {b}
          </Text>
        </g>
      ))}
      <Arrow x1={422} y1={128} x2={448} y2={128} m="cg-dim" />
      <Box x={450} y={100} w={100} h={56} title="Low mood" tone="rose" />
      <PathArrow d="M500 158 L500 262 L120 262 L120 224" m="cg-rose" color={K.rose} />
      <Text x={310} y={256} size={10.5} anchor="middle" color={K.rose}>
        experience seems to confirm the beliefs
      </Text>
      <PathArrow d="M340 34 L340 55" m="cg-violet" color={K.violet} />
      <Para x={268} y={12} text="One SSRI dose shifts this toward positive within hours, long before mood changes (Harmer et al.)" chars={52} size={10} color={K.violet} />
      <Footnote y={282} text="Schematic of the model as described in the lesson. The biases themselves are established; that they maintain depression causally is the model's claim." />
    </Fig>
  )
}

/* ---------- Anhedonia: three components, and dopamine as prediction error ---------- */

export function AnhedoniaRpe() {
  const parts = [
    { t: 'Liking', n: 'hedonic impact', m: 'self-reported pleasure' },
    { t: 'Wanting', n: 'incentive salience', m: 'effort-based choice tasks' },
    { t: 'Learning', n: 'updating from outcomes', m: 'probabilistic reward tasks' },
  ]
  const rows = [
    { t: 'Unexpected reward', cue: false, rew: 'burst' as const },
    { t: 'Reward that was predicted', cue: true, rew: 'flat' as const },
    { t: 'Predicted reward withheld', cue: true, rew: 'dip' as const },
  ]
  const cueX = 260
  const rewX = 420
  const trace = (y: number, cue: boolean, rew: 'burst' | 'flat' | 'dip') => {
    const pts: [number, number][] = []
    for (let x = 200; x <= 540; x += 2) {
      let v = 0
      if (cue && Math.abs(x - cueX) < 10) v = 1 - Math.abs(x - cueX) / 10
      if (rew === 'burst' && Math.abs(x - rewX) < 10) v = 1 - Math.abs(x - rewX) / 10
      if (rew === 'dip' && x > rewX - 4 && x < rewX + 30) v = -0.45
      pts.push([x, y - v * 22])
    }
    return pts
  }
  return (
    <Fig h={372} label="Anhedonia split into liking, wanting and learning, each with a different measure; and schematic dopamine neuron responses that burst to unexpected rewards, shift to the predictive cue, and dip when a predicted reward is withheld.">
      {parts.map((p, i) => (
        <g key={p.t}>
          <Box x={10 + i * 183} y={10} w={174} h={58} title={p.t} note={p.n} tone={i === 0 ? 'rose' : i === 1 ? 'amber' : 'violet'} />
          <Text x={97 + i * 183} y={84} size={9.5} anchor="middle" color={K.dim}>
            measured by {p.m}
          </Text>
        </g>
      ))}
      <Heading x={10} y={116}>
        WHAT A DOPAMINE NEURON REPORTS (SCHULTZ ET AL.)
      </Heading>
      <line x1={cueX} y1={128} x2={cueX} y2={300} stroke={K.line} strokeDasharray="3 3" />
      <line x1={rewX} y1={128} x2={rewX} y2={300} stroke={K.line} strokeDasharray="3 3" />
      <Text x={cueX} y={312} size={10} anchor="middle" color={K.dim}>
        cue
      </Text>
      <Text x={rewX} y={312} size={10} anchor="middle" color={K.dim}>
        reward time
      </Text>
      {rows.map((r, i) => {
        const y = 166 + i * 52
        return (
          <g key={r.t}>
            <Para x={10} y={y - 4} text={r.t} chars={22} size={10.5} color={K.ink} />
            <path d={linePath(trace(y, r.cue, r.rew))} fill="none" stroke={K.accent} strokeWidth={1.8} />
          </g>
        )
      })}
      <Footnote y={326} text="Schematic responses. The signal tracks surprise — the gap between expected and received — not pleasure. A weak teaching signal predicts a specific learning deficit, not general flatness." />
    </Fig>
  )
}

/* ---------- Positive predictive value at two prevalences ---------- */

export function PpvIcons() {
  const grids = [
    { x: 24, title: '50% prevalence', tp: 40, fn: 10, fp: 10, ppv: 'PPV = 40 ÷ (40 + 10) = 80%' },
    { x: 296, title: '5% prevalence', tp: 4, fn: 1, fp: 19, ppv: 'PPV = 4 ÷ (4 + 19) ≈ 17%' },
  ]
  const colorFor = (k: string) => (k === 'tp' ? K.accent : k === 'fp' ? K.rose : 'none')
  const strokeFor = (k: string) => (k === 'tp' ? K.accent : k === 'fn' ? K.accent : k === 'fp' ? K.rose : K.line2)
  const legend = [
    { k: 'tp', t: 'true positive' },
    { k: 'fn', t: 'missed case' },
    { k: 'fp', t: 'false positive' },
    { k: 'tn', t: 'correctly cleared' },
  ]
  return (
    <Fig h={346} label="Two grids of 100 people tested with the same test, 80 percent sensitive and 80 percent specific. At 50 percent prevalence 80 percent of positives are true; at 5 percent prevalence only about 17 percent are.">
      <Text x={280} y={18} size={11.5} anchor="middle" weight={600}>
        The same test both times: 80% sensitivity, 80% specificity, 100 people
      </Text>
      {grids.map((g) => {
        const cells: string[] = [...Array(g.tp).fill('tp'), ...Array(g.fn).fill('fn'), ...Array(g.fp).fill('fp')]
        while (cells.length < 100) cells.push('tn')
        return (
          <g key={g.title}>
            <Text x={g.x + 120} y={44} size={11.5} anchor="middle" weight={600} color={K.ink2}>
              {g.title}
            </Text>
            {cells.map((k, i) => (
              <rect
                key={i}
                x={g.x + 30 + (i % 10) * 18}
                y={54 + Math.floor(i / 10) * 18}
                width={14}
                height={14}
                rx={3}
                fill={colorFor(k)}
                stroke={strokeFor(k)}
                strokeWidth={k === 'fn' ? 1.6 : 1}
              />
            ))}
            <Text x={g.x + 120} y={256} size={11.5} anchor="middle" weight={700} color={g.tp === 40 ? K.accent : K.rose}>
              {g.ppv}
            </Text>
          </g>
        )
      })}
      {legend.map((l, i) => (
        <g key={l.k}>
          <rect x={56 + i * 124} y={274} width={12} height={12} rx={3} fill={colorFor(l.k)} stroke={strokeFor(l.k)} />
          <Text x={74 + i * 124} y={284} size={10} color={K.ink2}>
            {l.t}
          </Text>
        </g>
      ))}
      <Footnote y={302} text="Worked example from the lesson. Positive predictive value depends on how common the condition is, not only on the test." />
    </Fig>
  )
}

/* ---------- Biomarker effect sizes and the AUC ceiling they imply ---------- */

export function BiomarkerEffects() {
  const rows = [
    { m: 'REM latency', d: -0.45 },
    { m: 'IL-6', d: 0.4 },
    { m: 'Actigraphy', d: -0.4 },
    { m: 'Heart rate variability', d: -0.38 },
    { m: 'CRP', d: 0.35 },
    { m: 'Cortisol awakening response', d: 0.3 },
    { m: 'Insulin resistance', d: 0.3 },
    { m: 'Serum BDNF', d: -0.3 },
    { m: 'Hippocampal volume', d: -0.14 },
  ]
  const zero = 330
  const scale = 300
  return (
    <Fig h={368} label="Approximate effect sizes for nine biomarker candidates, all between about 0.14 and 0.45 in absolute value, and the maximum diagnostic accuracy (AUC) each could reach: no higher than about 0.62.">
      <Text x={zero} y={18} size={10.5} anchor="middle" color={K.dim}>
        Cohen&apos;s d, depressed vs not (lower ← → higher in depression)
      </Text>
      <Text x={530} y={18} size={10.5} anchor="middle" color={K.dim}>
        max AUC
      </Text>
      {[-0.4, -0.2, 0, 0.2, 0.4].map((t) => (
        <g key={t}>
          <line x1={zero + t * scale} y1={30} x2={zero + t * scale} y2={270} stroke={t === 0 ? K.line2 : K.line} strokeDasharray={t === 0 ? undefined : '2 4'} />
          <Text x={zero + t * scale} y={284} size={9.5} anchor="middle" color={K.dim}>
            {t.toFixed(1)}
          </Text>
        </g>
      ))}
      {rows.map((r, i) => {
        const y = 36 + i * 26
        const w = Math.abs(r.d) * scale
        const x = r.d < 0 ? zero - w : zero
        const auc = phi(Math.abs(r.d) / Math.SQRT2)
        return (
          <g key={r.m}>
            <Text x={r.d < 0 ? zero + 8 : zero - 8} y={y + 13} size={10.5} anchor={r.d < 0 ? 'start' : 'end'} color={K.ink}>
              {r.m}
            </Text>
            <rect x={x} y={y + 2} width={w} height={16} rx={3} fill={r.d < 0 ? K.blue : K.rose} opacity={0.85} />
            <Text x={530} y={y + 14} size={10.5} anchor="middle" weight={600} color={K.ink2}>
              {auc.toFixed(2)}
            </Text>
          </g>
        )
      })}
      <Para x={280} y={302} text="An AUC of 0.5 is a coin toss. Reaching 0.90 would take d ≈ 1.8 — four times the largest effect here." chars={90} size={10.5} anchor="middle" color={K.amber} />
      <Footnote y={322} text="Approximate effect sizes from the lesson's table. Max AUC = Φ(|d|/√2), the best any cut-off could do for normally distributed markers with equal spread. Markers without a single pooled estimate are left out." />
    </Fig>
  )
}

/* ---------- Prediction models: optimism and the biotypes story ---------- */

export function OptimismGap() {
  const x0 = 50
  const x1 = 290
  const Y = (acc: number) => 220 - ((acc - 50) / 50) * 180
  const apparent: [number, number][] = []
  const fresh: [number, number][] = []
  for (let i = 0; i <= 100; i++) {
    const t = i / 100
    apparent.push([x0 + t * (x1 - x0), Y(62 + 36 * (1 - Math.exp(-t * 2.6)))])
    fresh.push([x0 + t * (x1 - x0), Y(60 + 6 * Math.sin(Math.PI * Math.min(1, t * 1.6)) * (1 - t * 0.6) - 6 * t)])
  }
  const gap = linePath(apparent) + ' ' + [...fresh].reverse().map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z'
  const story = [
    { y: 30, t: '2017 — Drysdale et al.', n: 'Four connectivity "biotypes"; individuals classified with accuracies in the eighties', tone: 'violet' as const },
    { y: 112, t: '2019 — Dinga et al. reanalysis', n: 'Same data, stricter tests: clusters not separable from one continuous distribution', tone: 'amber' as const },
    { y: 194, t: 'Status', n: 'Not independently replicated', tone: 'rose' as const },
  ]
  return (
    <Fig h={330} label="Schematic: as candidate predictors grow relative to participants, accuracy on the training data climbs toward 100 percent while accuracy on new data stays near chance; the gap is optimism. Right: the biotypes finding and its reanalysis.">
      <Markers id="op" colors={{ dim: K.dim }} />
      <path d={gap} fill="color-mix(in srgb, var(--amber) 14%, transparent)" />
      <line x1={x0} y1={220} x2={x1} y2={220} stroke={K.line2} />
      <line x1={x0} y1={220} x2={x0} y2={36} stroke={K.line2} />
      {[50, 75, 100].map((a) => (
        <Text key={a} x={x0 - 6} y={Y(a) + 4} size={9.5} anchor="end" color={K.dim}>
          {a}%
        </Text>
      ))}
      <Text x={x0 - 6} y={Y(50) + 16} size={9} anchor="end" color={K.dim}>
        chance
      </Text>
      <path d={linePath(apparent)} fill="none" stroke={K.violet} strokeWidth={2.2} />
      <path d={linePath(fresh)} fill="none" stroke={K.accent} strokeWidth={2.2} />
      <Text x={x1} y={Y(99) - 6} size={10.5} anchor="end" color={K.violet} weight={600}>
        on the data it was fitted to
      </Text>
      <Text x={x1} y={Y(58)} size={10.5} anchor="end" color={K.accent} weight={600}>
        on new people
      </Text>
      <Text x={200} y={Y(78)} size={11} anchor="middle" color={K.amber} weight={700}>
        optimism
      </Text>
      <Text x={(x0 + x1) / 2} y={238} size={10} anchor="middle" color={K.dim}>
        candidate predictors per participant →
      </Text>
      {story.map((s, i) => (
        <g key={s.t}>
          <Box x={330} y={s.y} w={220} h={64} title={s.t} note={s.n} tone={s.tone} size={11} />
          {i < story.length - 1 && <Arrow x1={440} y1={s.y + 66} x2={440} y2={s.y + 80} m="op-dim" />}
        </g>
      ))}
      <Footnote y={274} text="Schematic curves, not data. Internal cross-validation on one sample is still often optimistic; the real test is an independently collected sample." />
    </Fig>
  )
}

/* ---------- Prevention: who receives it and what it achieves ---------- */

export function PreventionTiers() {
  return (
    <Fig h={340} label="Nested prevention tiers: universal for everyone, selective for people at elevated risk, indicated for people with subthreshold symptoms, which has the strongest evidence; prevention programmes reduce new episodes by about 21 percent; and fixed versus potentially modifiable risk factors.">
      <rect x={10} y={10} width={290} height={230} rx={16} fill="color-mix(in srgb, var(--blue) 7%, transparent)" stroke={K.blue} />
      <Text x={24} y={32} size={12} weight={600} color={K.blue}>
        Universal
      </Text>
      <Text x={24} y={47} size={10} color={K.dim}>
        everyone · small effects
      </Text>
      <rect x={40} y={62} width={240} height={164} rx={14} fill="color-mix(in srgb, var(--violet) 8%, transparent)" stroke={K.violet} />
      <Text x={54} y={84} size={12} weight={600} color={K.violet}>
        Selective
      </Text>
      <Text x={54} y={99} size={10} color={K.dim}>
        elevated risk, no symptoms · better
      </Text>
      <rect x={70} y={114} width={190} height={98} rx={12} fill="color-mix(in srgb, var(--accent) 12%, transparent)" stroke={K.accent} />
      <Text x={84} y={136} size={12} weight={600} color={K.accent}>
        Indicated
      </Text>
      <Para x={84} y={152} text="subthreshold symptoms · the strongest evidence" chars={28} size={10} color={K.ink2} />
      <Heading x={330} y={20}>
        NEW EPISODES, PER 100 EXPECTED
      </Heading>
      {[
        { y: 34, v: 100, t: 'without a programme', c: K.line2 },
        { y: 72, v: 79, t: 'with one (≈ 21% fewer)', c: K.accent },
      ].map((b) => (
        <g key={b.t}>
          <rect x={330} y={b.y} width={b.v * 1.8} height={22} rx={4} fill={b.c} />
          <Text x={334 + b.v * 1.8} y={b.y + 15} size={10.5} weight={700}>
            {b.v}
          </Text>
          <Text x={330} y={b.y + 34} size={9.5} color={K.dim}>
            {b.t}
          </Text>
        </g>
      ))}
      <Heading x={330} y={144}>
        PREDICTS RISK…
      </Heading>
      <Para x={330} y={160} text="fixed: female sex, family history, age" chars={38} size={10.5} color={K.ink2} />
      <Para x={330} y={190} text="possibly modifiable: insomnia, inactivity, loneliness, obesity, smoking, adversity" chars={38} size={10.5} color={K.accent} />
      <Footnote y={258} text="Relative reduction of about 21% in incidence from van Zoonen et al.'s meta-analysis of prevention trials; the bars show it per 100 expected episodes. Whether changing a modifiable risk factor reduces incidence is a separate question from whether it predicts it." />
    </Fig>
  )
}

/* ---------- Lifestyle trials: design quality versus effect size ---------- */

export function DesignVsEffect() {
  const bars = [
    { t: 'vs waitlist', h: 150, c: K.rose },
    { t: 'vs usual care', h: 112, c: K.amber },
    { t: 'vs active, attention-matched control', h: 58, c: K.accent },
  ]
  const issues = [
    'Participants know whether they are exercising',
    'So do the people rating their symptoms',
    'Waitlist controls for nothing but time passing',
    'Many small trials, few preregistered',
    'Publication bias is well documented',
  ]
  return (
    <Fig h={312} label="Schematic: the apparent effect of exercise shrinks as the comparison group gets stronger, from waitlist to usual care to an active attention-matched control; beside it, five reasons why 218 trials still earn a low-confidence rating.">
      <Heading x={10} y={16}>
        APPARENT EFFECT BY COMPARISON GROUP
      </Heading>
      <line x1={20} y1={210} x2={280} y2={210} stroke={K.line2} />
      {bars.map((b, i) => (
        <g key={b.t}>
          <rect x={34 + i * 84} y={210 - b.h} width={56} height={b.h} rx={4} fill={b.c} opacity={0.85} />
          <Para x={62 + i * 84} y={226} text={b.t} chars={14} size={9.5} anchor="middle" color={K.ink2} />
        </g>
      ))}
      <Heading x={310} y={16}>
        WHY 218 TRIALS EARN LOW CONFIDENCE
      </Heading>
      {issues.map((s, i) => (
        <g key={s}>
          <circle cx={318} cy={44 + i * 36} r={9} fill="color-mix(in srgb, var(--amber) 20%, transparent)" stroke={K.amber} />
          <Text x={318} y={48 + i * 36} size={10} anchor="middle" weight={700} color={K.amber}>
            !
          </Text>
          <Para x={334} y={48 + i * 36} text={s} chars={34} size={10.5} color={K.ink} />
        </g>
      ))}
      <Footnote y={268} text="Bar heights are schematic: the pattern — large effects in weak designs, smaller in strong ones — is what the lesson describes, not a specific estimate." />
    </Fig>
  )
}
