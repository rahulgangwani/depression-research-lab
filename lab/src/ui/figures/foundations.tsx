/**
 * Lecture figures for Modules 1–4. Each figure states in its footnote what kind
 * of picture it is — schematic, synthetic or drawn from figures in the lesson.
 */
import { Arrow, Box, Fig, Footnote, Heading, K, Markers, Para, Text, linePath, seeded } from '../figkit'

/* ---------- What is depression: the criteria and the heterogeneity they allow ---------- */

const SYMPTOMS = [
  'Depressed mood',
  'Loss of interest or pleasure',
  'Weight or appetite change',
  'Insomnia or hypersomnia',
  'Psychomotor agitation or slowing',
  'Fatigue or loss of energy',
  'Worthlessness or excessive guilt',
  'Poor concentration or indecision',
  'Thoughts of death or suicide',
]

export function DsmCriteria() {
  const A = [1, 3, 4, 5, 7]
  const B = [1, 2, 6, 8, 9]
  const people = [
    { name: 'Person A', has: A, y: 252 },
    { name: 'Person B', has: B, y: 296 },
  ]
  return (
    <Fig h={372} label="The nine DSM symptom criteria for major depressive disorder, the rule for combining them, and two people who both meet the criteria while sharing only one symptom.">
      {SYMPTOMS.map((s, i) => {
        const col = i % 3
        const row = Math.floor(i / 3)
        const x = 10 + col * 183
        const y = 10 + row * 48
        const core = i < 2
        return (
          <g key={s}>
            <rect x={x} y={y} width={174} height={40} rx={8} fill={core ? 'color-mix(in srgb, var(--accent) 14%, var(--surface-2))' : K.panel} stroke={core ? K.accent : K.line} />
            <circle cx={x + 18} cy={y + 20} r={10} fill={core ? K.accent : K.panel3} />
            <Text x={x + 18} y={y + 24} size={10.5} anchor="middle" weight={700} color={core ? 'var(--bg)' : K.ink}>
              {i + 1}
            </Text>
            <Para x={x + 34} y={y + (s.length > 24 ? 16 : 24)} text={s} chars={24} size={10.5} color={K.ink} />
          </g>
        )
      })}
      {['≥ 5 of the 9', 'at least 1 core (1 or 2)', 'most days, ≥ 2 weeks', 'distress or impairment'].map((r, i) => (
        <g key={r}>
          <rect x={10 + i * 137} y={162} width={128} height={30} rx={15} fill="none" stroke={K.accent} />
          <Text x={74 + i * 137} y={181} size={10.5} anchor="middle" color={K.accent} weight={600}>
            {r}
          </Text>
        </g>
      ))}
      <Heading x={10} y={226}>
        TWO PEOPLE WHO BOTH MEET THE CRITERIA
      </Heading>
      <rect x={93} y={236} width={34} height={78} rx={8} fill="none" stroke={K.amber} strokeDasharray="4 3" />
      {people.map((p) => (
        <g key={p.name}>
          <Text x={10} y={p.y + 4} size={11.5} weight={600}>
            {p.name}
          </Text>
          {SYMPTOMS.map((_, i) => {
            const on = p.has.includes(i + 1)
            return (
              <g key={i}>
                <circle cx={110 + i * 40} cy={p.y} r={13} fill={on ? K.violet : 'none'} stroke={on ? K.violet : K.line2} />
                <Text x={110 + i * 40} y={p.y + 4} size={10.5} anchor="middle" weight={on ? 700 : 400} color={on ? 'var(--bg)' : K.faint}>
                  {i + 1}
                </Text>
              </g>
            )
          })}
        </g>
      ))}
      <Para x={470} y={262} text="Both diagnosed. The only symptom they share is number 1." chars={16} size={10.5} color={K.amber} />
      <Footnote y={330} text="Nowhere in the criteria is there a blood test, a scan, a genetic marker or any physiological measurement." />
    </Fig>
  )
}

/* ---------- Course patterns ---------- */

function moodPath(x0: number, x1: number, base: number, low: number, g: (t: number) => number) {
  const pts: [number, number][] = []
  for (let i = 0; i <= 160; i++) {
    const t = i / 160
    const wig = 0.025 * Math.sin(t * 47) + 0.015 * Math.sin(t * 113)
    pts.push([x0 + t * (x1 - x0), base + (low - base) * Math.min(1.08, Math.max(-0.15, g(t) + wig))])
  }
  return linePath(pts)
}
const bump = (t: number, s: number, e: number) => (t <= s || t >= e ? 0 : Math.pow(Math.sin((Math.PI * (t - s)) / (e - s)), 0.6))
const smooth = (a: number, b: number, t: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

export function CoursePatterns() {
  const lanes = [
    { title: 'Single episode', sub: 'onset, then recovery', g: (t: number) => bump(t, 0.22, 0.6), labels: [] as { t: number; text: string }[] },
    {
      title: 'Recurrent episodes',
      sub: 'over half have another',
      g: (t: number) => bump(t, 0.06, 0.3) + bump(t, 0.42, 0.62) + bump(t, 0.76, 0.95),
      labels: [
        { t: 0.18, text: 'melancholic features' },
        { t: 0.52, text: 'atypical features' },
        { t: 0.855, text: 'melancholic again' },
      ],
    },
    {
      title: 'Persistent',
      sub: 'low mood most days for ≥ 2 years',
      g: (t: number) => 0.78 * smooth(0.04, 0.14, t) * (1 - smooth(0.93, 1, t)) + 0.12 * Math.sin(t * 21) * smooth(0.04, 0.14, t),
      labels: [],
    },
  ]
  return (
    <Fig h={350} label="Schematic mood over time for three courses: a single episode, recurrent episodes whose features change between episodes, and persistent depressive disorder.">
      {lanes.map((l, i) => {
        const top = 12 + i * 100
        const base = top + 20
        const thr = top + 52
        const low = top + 74
        return (
          <g key={l.title}>
            <Text x={10} y={top + 34} size={12} weight={600}>
              {l.title}
            </Text>
            <Para x={10} y={top + 50} text={l.sub} chars={20} size={10} color={K.dim} />
            <line x1={150} y1={thr} x2={550} y2={thr} stroke={K.rose} strokeDasharray="4 4" strokeOpacity={0.7} />
            {i === 0 && (
              <Text x={550} y={thr - 5} size={9.5} anchor="end" color={K.rose}>
                diagnostic threshold
              </Text>
            )}
            {i === 0 && (
              <Text x={150} y={top + 8} size={9.5} color={K.dim}>
                ↑ better mood
              </Text>
            )}
            <path d={moodPath(150, 550, base, low, l.g)} fill="none" stroke={K.accent} strokeWidth={2} />
            {l.labels.map((lb) => (
              <Text key={lb.text} x={150 + lb.t * 400} y={top + 92} size={9.5} anchor="middle" color={K.violet}>
                {lb.text}
              </Text>
            ))}
          </g>
        )
      })}
      <Footnote y={312} text="Schematic shapes, not data. Features often change from one episode to the next, which is one argument against treating subtypes as separate diseases." />
    </Fig>
  )
}

/* ---------- Regions and the kind of evidence behind each ---------- */

const BRAIN =
  'M70 150 C52 108 72 58 122 40 C168 22 226 24 270 42 C318 62 348 100 344 146 C341 176 322 194 296 200 C288 214 272 222 254 220 L262 252 L244 254 L236 222 C214 226 196 222 182 214 C158 212 132 206 112 196 C90 186 76 170 70 150 Z'

export function RegionsEvidence() {
  const cat = { human: K.green, animal: K.amber, corr: K.blue }
  const regions: { x: number; y: number; c: keyof typeof cat; label: string; lx: number; ly: number; a?: 'start' | 'end' | 'middle' }[] = [
    { x: 104, y: 74, c: 'human', label: 'dlPFC', lx: 112, ly: 70 },
    { x: 82, y: 136, c: 'human', label: 'vmPFC', lx: 74, ly: 126, a: 'end' },
    { x: 162, y: 92, c: 'corr', label: 'dACC', lx: 170, ly: 88 },
    { x: 116, y: 152, c: 'corr', label: 'sgACC', lx: 108, ly: 158, a: 'end' },
    { x: 140, y: 172, c: 'animal', label: 'NAcc', lx: 132, ly: 186, a: 'end' },
    { x: 200, y: 132, c: 'corr', label: 'insula', lx: 208, ly: 128 },
    { x: 166, y: 186, c: 'corr', label: 'hypothal.', lx: 160, ly: 202, a: 'end' },
    { x: 186, y: 204, c: 'corr', label: 'amygdala', lx: 182, ly: 220, a: 'end' },
    { x: 222, y: 150, c: 'animal', label: 'LHb', lx: 230, ly: 150 },
    { x: 230, y: 184, c: 'corr', label: 'hippocampus', lx: 238, ly: 178 },
    { x: 238, y: 206, c: 'animal', label: 'VTA', lx: 246, ly: 204 },
    { x: 252, y: 226, c: 'corr', label: 'raphe', lx: 262, ly: 230 },
    { x: 246, y: 244, c: 'corr', label: 'LC', lx: 236, ly: 252, a: 'end' },
  ]
  const legend = [
    { c: cat.human, t: 'Causal evidence in humans', n: 'stimulation (dlPFC, the TMS target) or lesions (vmPFC)' },
    { c: cat.animal, t: 'Causal in animals; little human data', n: 'NAcc, VTA, lateral habenula' },
    { c: cat.corr, t: 'Correlational in humans', n: 'group differences only; direction of cause unknown' },
  ]
  return (
    <Fig h={340} label="A schematic brain with thirteen regions coloured by the kind of evidence linking each to depression: causal in humans, causal only in animals, or correlational.">
      <g transform="translate(-36,-6) scale(1.13)">
        <path d={BRAIN} fill="color-mix(in srgb, var(--accent) 5%, transparent)" stroke={K.line2} strokeWidth={1.4} />
        {regions.map((r) => (
          <g key={r.label}>
            <circle cx={r.x} cy={r.y} r={8} fill={cat[r.c]} opacity={0.2} />
            <circle cx={r.x} cy={r.y} r={4.2} fill={cat[r.c]} />
            <Text x={r.lx} y={r.ly + 3} size={9} anchor={r.a ?? 'start'} color={K.ink2}>
              {r.label}
            </Text>
          </g>
        ))}
      </g>
      {legend.map((l, i) => (
        <g key={l.t}>
          <circle cx={384} cy={34 + i * 58} r={6} fill={l.c} />
          <Text x={396} y={38 + i * 58} size={11} weight={600}>
            {l.t.split(';')[0]}
          </Text>
          <Para x={396} y={54 + i * 58} text={(l.t.includes(';') ? l.t.split(';')[1].trim() + ': ' : '') + l.n} chars={28} size={9.5} color={K.dim} />
        </g>
      ))}
      <rect x={378} y={200} width={172} height={74} rx={8} fill="color-mix(in srgb, var(--amber) 10%, var(--surface-2))" stroke={K.amber} />
      <Para x={388} y={218} text="A group difference could be a cause, a consequence, a compensation or a confound." chars={30} size={10.5} color={K.ink} />
      <Footnote y={296} text="Schematic medial view. Lateral regions (dlPFC, insula) are projected onto it and all positions are approximate. Open the brain explorer for the real anatomy." />
    </Fig>
  )
}

/* ---------- Functional connectivity: correlation, and three ways to get it ---------- */

export function ConnectivityFigure() {
  const rnd = seeded(7)
  const n = 90
  const shared: number[] = []
  let s = 0
  for (let i = 0; i < n; i++) {
    s = 0.82 * s + (rnd() - 0.5)
    shared.push(s)
  }
  const mk = () => {
    let e = 0
    return shared.map((v) => {
      e = 0.6 * e + (rnd() - 0.5) * 0.9
      return v + e
    })
  }
  const a = mk()
  const b = mk()
  const mean = (x: number[]) => x.reduce((p, c) => p + c, 0) / x.length
  const ma = mean(a)
  const mb = mean(b)
  let num = 0
  let da = 0
  let db = 0
  for (let i = 0; i < n; i++) {
    num += (a[i] - ma) * (b[i] - mb)
    da += (a[i] - ma) ** 2
    db += (b[i] - mb) ** 2
  }
  const r = num / Math.sqrt(da * db)
  const trace = (x: number[], y0: number) => linePath(x.map((v, i) => [40 + (i / (n - 1)) * 340, y0 - v * 14]))
  const mini = [
    { cx: 95, title: 'Direct connection' },
    { cx: 280, title: 'Shared input' },
    { cx: 465, title: 'Shared artefact' },
  ]
  return (
    <Fig h={330} label={`Two synthetic BOLD signals that rise and fall together, correlation r = ${r.toFixed(2)}, and three different situations that produce such a correlation: a direct connection, a shared input, or a shared artefact.`}>
      <Markers id="fc" colors={{ accent: K.accent, amber: K.amber, dim: K.dim }} />
      <Text x={40} y={22} size={10.5} color={K.dim}>
        Region A
      </Text>
      <path d={trace(a, 52)} fill="none" stroke={K.accent} strokeWidth={1.7} />
      <Text x={40} y={92} size={10.5} color={K.dim}>
        Region B
      </Text>
      <path d={trace(b, 122)} fill="none" stroke={K.violet} strokeWidth={1.7} />
      <Text x={380} y={160} size={10} anchor="end" color={K.dim}>
        time →
      </Text>
      <Text x={470} y={70} size={22} anchor="middle" weight={700} color={K.accent}>
        r = {r.toFixed(2)}
      </Text>
      <Para x={470} y={92} text='reported as "functionally connected"' chars={20} size={10.5} anchor="middle" color={K.ink2} />
      <Text x={470} y={130} size={9.5} anchor="middle" color={K.dim} italic>
        synthetic signals
      </Text>
      <Heading x={10} y={190}>
        THE SAME CORRELATION CAN ARISE THREE WAYS
      </Heading>
      {mini.map((m, i) => (
        <g key={m.title}>
          <Text x={m.cx} y={290} size={11} anchor="middle" weight={600}>
            {m.title}
          </Text>
          <circle cx={m.cx - 40} cy={260} r={14} fill={K.panel} stroke={K.accent} />
          <Text x={m.cx - 40} y={264} size={10.5} anchor="middle">
            A
          </Text>
          <circle cx={m.cx + 40} cy={260} r={14} fill={K.panel} stroke={K.violet} />
          <Text x={m.cx + 40} y={264} size={10.5} anchor="middle">
            B
          </Text>
          {i === 0 && <Arrow x1={m.cx - 24} y1={260} x2={m.cx + 24} y2={260} m="fc-accent" color={K.accent} both />}
          {i === 1 && (
            <>
              <circle cx={m.cx} cy={216} r={14} fill={K.panel} stroke={K.line2} />
              <Text x={m.cx} y={220} size={10.5} anchor="middle">
                C
              </Text>
              <Arrow x1={m.cx - 10} y1={227} x2={m.cx - 30} y2={248} m="fc-dim" />
              <Arrow x1={m.cx + 10} y1={227} x2={m.cx + 30} y2={248} m="fc-dim" />
            </>
          )}
          {i === 2 && (
            <>
              <rect x={m.cx - 52} y={203} width={104} height={24} rx={12} fill="color-mix(in srgb, var(--amber) 12%, transparent)" stroke={K.amber} />
              <Text x={m.cx} y={219} size={10} anchor="middle" color={K.amber}>
                breathing, head motion
              </Text>
              <Arrow x1={m.cx - 16} y1={228} x2={m.cx - 32} y2={247} m="fc-amber" color={K.amber} dashed />
              <Arrow x1={m.cx + 16} y1={228} x2={m.cx + 32} y2={247} m="fc-amber" color={K.amber} dashed />
            </>
          )}
        </g>
      ))}
      <Footnote y={302} text="Synthetic signals with a built-in shared component. The correlation shown is computed from them. Connectivity is correlation over time, not a wire." />
    </Fig>
  )
}

/* ---------- Ketamine: the proposed mechanism and the time course ---------- */

export function KetamineMechanism() {
  const steps = [
    { t: 'Ketamine blocks NMDA receptors', n: 'preferentially on GABA interneurons', tone: 'violet' as const },
    { t: 'Interneurons fall quiet', n: 'less inhibition of pyramidal cells' },
    { t: 'Glutamate burst', n: 'pyramidal cells disinhibited' },
    { t: 'AMPA receptors activated', n: '' },
    { t: 'BDNF → TrkB → mTORC1', n: 'growth signalling' },
    { t: 'New synaptic proteins and spines', n: 'prefrontal cortex, within hours', tone: 'accent' as const },
  ]
  const pos = [
    [14, 14],
    [200, 14],
    [386, 14],
    [386, 98],
    [200, 98],
    [14, 98],
  ]
  const curve: [number, number][] = []
  for (let i = 0; i <= 200; i++) {
    const t = (i / 200) * 14
    const e = t < 0.2 ? t / 0.2 : Math.exp(-(t - 0.2) / 4)
    curve.push([50 + (t / 14) * 490, 296 - e * 66])
  }
  return (
    <Fig h={352} label="Proposed mechanism of ketamine's rapid antidepressant effect in six steps, from NMDA receptor blockade on interneurons to new synapses, followed by a schematic time course: onset within hours, fading over one to two weeks.">
      <Markers id="ket" colors={{ dim: K.dim }} />
      {steps.map((s, i) => (
        <Box key={s.t} x={pos[i][0]} y={pos[i][1]} w={160} h={56} title={s.t} note={s.n || undefined} tone={s.tone ?? 'plain'} size={11} />
      ))}
      <Arrow x1={176} y1={42} x2={198} y2={42} m="ket-dim" />
      <Arrow x1={362} y1={42} x2={384} y2={42} m="ket-dim" />
      <Arrow x1={466} y1={72} x2={466} y2={96} m="ket-dim" />
      <Arrow x1={384} y1={126} x2={362} y2={126} m="ket-dim" />
      <Arrow x1={198} y1={126} x2={176} y2={126} m="ket-dim" />
      <Text x={280} y={178} size={10.5} anchor="middle" color={K.amber}>
        Blocking AMPA receptors, BDNF or mTOR prevents the effect — shown in rodents, not humans.
      </Text>
      <Heading x={10} y={206}>
        AFTER A SINGLE INFUSION
      </Heading>
      <line x1={50} y1={296} x2={540} y2={296} stroke={K.line2} />
      {[0, 3, 7, 14].map((d) => (
        <g key={d}>
          <line x1={50 + (d / 14) * 490} y1={296} x2={50 + (d / 14) * 490} y2={301} stroke={K.line2} />
          <Text x={50 + (d / 14) * 490} y={313} size={9.5} anchor="middle" color={K.dim}>
            {d === 0 ? 'infusion' : `day ${d}`}
          </Text>
        </g>
      ))}
      <path d={linePath(curve)} fill="none" stroke={K.accent} strokeWidth={2.2} />
      <Text x={66} y={226} size={10.5} color={K.accent}>
        effect within hours
      </Text>
      <Text x={330} y={262} size={10.5} color={K.ink2}>
        most people relapse within 1–2 weeks
      </Text>
      <Footnote y={322} text="Mechanism as proposed, mostly from rodent work. The time course is a schematic shape, not trial data." />
    </Fig>
  )
}

/* ---------- Plasticity: what stress does to dendrites, and the BDNF cascade ---------- */

function Dendrite({ y, len, spacing, branches, label, sub, color }: { y: number; len: number; spacing: number; branches?: boolean; label: string; sub: string; color: string }) {
  const spines = []
  for (let x = 38, k = 0; x < 30 + len - 6; x += spacing, k++) {
    const up = k % 2 === 0
    spines.push(
      <g key={x}>
        <line x1={x} y1={y} x2={x + 2} y2={y + (up ? -9 : 9)} stroke={color} strokeWidth={1.3} />
        <circle cx={x + 2} cy={y + (up ? -11 : 11)} r={2.6} fill={color} />
      </g>,
    )
  }
  return (
    <g>
      <Text x={30} y={y - 22} size={11} weight={600}>
        {label}
      </Text>
      <Text x={30 + 0} y={y + 30} size={9.5} color={K.dim}>
        {sub}
      </Text>
      <line x1={30} y1={y} x2={30 + len} y2={y} stroke={color} strokeWidth={3} strokeLinecap="round" />
      {branches && (
        <>
          <path d={`M110 ${y} Q130 ${y - 14} 160 ${y - 18}`} fill="none" stroke={color} strokeWidth={2} />
          <path d={`M170 ${y} Q190 ${y + 14} 222 ${y + 18}`} fill="none" stroke={color} strokeWidth={2} />
        </>
      )}
      {spines}
    </g>
  )
}

export function StressSpines() {
  return (
    <Fig h={322} label="Schematic dendrites: under chronic stress, rodent hippocampal and prefrontal dendrites are shorter with fewer spines while amygdala dendrites branch more; beside it, the BDNF–TrkB signalling cascade.">
      <Markers id="sp" colors={{ dim: K.dim }} />
      <Heading x={30} y={16}>
        DENDRITES IN RODENTS
      </Heading>
      <Dendrite y={64} len={220} spacing={12} label="Unstressed" sub="" color={K.accent} />
      <Dendrite y={146} len={140} spacing={24} label="Chronic stress: hippocampus, mPFC" sub="shorter, fewer spines; recovers in young animals" color={K.rose} />
      <Dendrite y={232} len={220} spacing={14} branches label="Chronic stress: amygdala" sub="more branching; recovers less readily" color={K.amber} />
      <Heading x={300} y={16}>
        THE NEUROTROPHIC CASCADE
      </Heading>
      <Box x={360} y={26} w={140} h={32} title="BDNF" tone="violet" />
      <Arrow x1={430} y1={58} x2={430} y2={74} m="sp-dim" />
      <Box x={360} y={76} w={140} h={32} title="TrkB receptor" tone="violet" />
      {['PLCγ', 'PI3K–Akt–mTOR', 'MAPK–ERK'].map((c, i) => (
        <g key={c}>
          <Arrow x1={430} y1={108} x2={330 + i * 92} y2={132} m="sp-dim" />
          <Box x={290 + i * 90} y={134} w={84} h={40} title={c} size={10} />
          <Arrow x1={332 + i * 90} y1={174} x2={430} y2={196} m="sp-dim" />
        </g>
      ))}
      <Box x={330} y={198} w={200} h={44} title="CREB-driven transcription and local protein synthesis" size={10.5} />
      <Arrow x1={430} y1={242} x2={430} y2={256} m="sp-dim" />
      <Text x={430} y={270} size={10.5} anchor="middle" color={K.accent} weight={600}>
        synapses maintained and grown
      </Text>
      <Footnote y={284} text="Rodent findings. That the same process happens in people with depression, and that treatment reverses it, is graded a hypothesis: the human evidence is indirect." />
    </Fig>
  )
}

/* ---------- Adult neurogenesis: the 2018 disagreement ---------- */

export function NeurogenesisDispute() {
  const chart = (x0: number, kind: 'decline' | 'flat') => {
    const pts: [number, number][] = []
    const startAge = kind === 'flat' ? 14 : 0
    for (let a = startAge; a <= 80; a += 1) {
      const v = kind === 'decline' ? Math.exp(-a / 3.2) : 0.55 + 0.03 * Math.sin(a / 6)
      pts.push([x0 + (a / 80) * 200, 268 - v * 70])
    }
    return pts
  }
  return (
    <Fig h={350} label="Rodent evidence linking neurogenesis to antidepressant action, then two 2018 human studies with opposite conclusions about whether adult hippocampal neurogenesis occurs.">
      <Markers id="ng" colors={{ dim: K.dim }} />
      <Heading x={10} y={16}>
        IN MICE: A CAUSAL RESULT
      </Heading>
      <Box x={10} y={26} w={160} h={46} title="Chronic stress" note="fewer new neurons" />
      <Box x={200} y={26} w={160} h={46} title="Antidepressants" note="more new neurons" />
      <Box x={390} y={26} w={160} h={46} title="Block neurogenesis" note="drug's behavioural effect abolished" tone="accent" />
      <Text x={280} y={102} size={12} anchor="middle" weight={600} color={K.amber}>
        Does the adult human hippocampus make new neurons at all?
      </Text>
      {[
        { x: 30, kind: 'decline' as const, who: 'Sorrells et al., 2018 (Nature)', what: 'No immature neurons found in adults; 37 post-mortem and 22 surgical samples', tone: K.rose },
        { x: 310, kind: 'flat' as const, who: 'Boldrini et al., 2018 (Cell Stem Cell)', what: 'Similar numbers of immature neurons from age 14 to 79; 28 samples', tone: K.green },
      ].map((p) => (
        <g key={p.who}>
          <line x1={p.x} y1={268} x2={p.x + 200} y2={268} stroke={K.line2} />
          <line x1={p.x} y1={268} x2={p.x} y2={186} stroke={K.line2} />
          <Text x={p.x - 4} y={194} size={9} anchor="end" color={K.dim}>
            new
          </Text>
          {[0, 20, 40, 60, 80].map((a) => (
            <Text key={a} x={p.x + (a / 80) * 200} y={280} size={9} anchor="middle" color={K.dim}>
              {a}
            </Text>
          ))}
          <Text x={p.x + 204} y={272} size={9} color={K.dim}>
            age
          </Text>
          <path d={linePath(chart(p.x, p.kind))} fill="none" stroke={p.tone} strokeWidth={2.2} />
          <Text x={p.x} y={130} size={11} weight={600}>
            {p.who}
          </Text>
          <Para x={p.x} y={146} text={p.what} chars={44} size={10} color={K.ink2} />
        </g>
      ))}
      <Footnote y={294} text="Curves show each paper's conclusion in schematic form, not its data. The disagreement turns on tissue fixation delay, antibody choice, what counts as an immature neuron, and how to read absent staining." />
    </Fig>
  )
}

/* ---------- Early adversity and kindling ---------- */

export function AdversityKindling() {
  const steps = [
    { t: 'Low maternal care', tone: 'plain' as const },
    { t: 'More methylation at the GR promoter', tone: 'amber' as const },
    { t: 'Fewer glucocorticoid receptors', tone: 'plain' as const },
    { t: 'Weaker cortisol feedback', tone: 'plain' as const },
    { t: 'Amplified stress responses for life', tone: 'rose' as const },
  ]
  const pts: [number, number][] = []
  for (let e = 1; e <= 9; e++) pts.push([320 + ((e - 1) / 8) * 220, 230 - (0.12 + 0.88 * Math.exp(-(e - 1) / 2.6)) * 160])
  return (
    <Fig h={330} label="Left: the rodent pathway from low maternal care through glucocorticoid receptor methylation to amplified stress responses. Right: a schematic of the kindling finding that life stress predicts each successive episode less strongly.">
      <Markers id="ad" colors={{ dim: K.dim }} />
      <Heading x={10} y={16}>
        A CANDIDATE MECHANISM (RATS)
      </Heading>
      {steps.map((s, i) => (
        <g key={s.t}>
          <Box x={10} y={26 + i * 50} w={220} h={36} title={s.t} tone={s.tone} size={10.5} />
          {i < steps.length - 1 && <Arrow x1={120} y1={62 + i * 50} x2={120} y2={74 + i * 50} m="ad-dim" />}
        </g>
      ))}
      <Text x={236} y={84} size={9.5} color={K.violet}>
        reversed by
      </Text>
      <Text x={236} y={96} size={9.5} color={K.violet}>
        an HDAC
      </Text>
      <Text x={236} y={108} size={9.5} color={K.violet}>
        inhibitor
      </Text>
      <Heading x={300} y={16}>
        KINDLING (KENDLER ET AL., TWIN SAMPLE)
      </Heading>
      <line x1={320} y1={234} x2={545} y2={234} stroke={K.line2} />
      <line x1={320} y1={234} x2={320} y2={50} stroke={K.line2} />
      <Text x={328} y={44} size={9.5} color={K.dim}>
        ↑ how strongly life stress predicts onset
      </Text>
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={4} fill={K.accent} />
          <Text x={x} y={248} size={9.5} anchor="middle" color={K.dim}>
            {i + 1}
          </Text>
        </g>
      ))}
      <path d={linePath(pts)} fill="none" stroke={K.accent} strokeWidth={1.6} />
      <Text x={432} y={266} size={10} anchor="middle" color={K.dim}>
        episode number
      </Text>
      <Footnote y={286} text="Both panels are schematic. Human adversity research is mostly retrospective and confounded; prospective designs give smaller estimates." />
    </Fig>
  )
}
