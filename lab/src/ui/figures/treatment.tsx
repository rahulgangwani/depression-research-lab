/** Lecture figures for the treatment and frontier modules (13–15), plus synthesis lessons. */
import { Arrow, Box, Fig, Footnote, Heading, K, Markers, Para, PathArrow, Text, linePath } from '../figkit'

/* ---------- Drug versus placebo ---------- */

export function DrugPlacebo() {
  const base = 230
  const pl = 150
  const extra = 26
  const hist = (x0: number, kind: 'most' | 'few') => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 100; i++) {
      const t = i / 100
      const v =
        kind === 'most'
          ? Math.exp(-(((t - 0.3) / 0.11) ** 2))
          : 0.95 * Math.exp(-(((t - 0.08) / 0.06) ** 2)) + 0.4 * Math.exp(-(((t - 0.78) / 0.08) ** 2))
      pts.push([x0 + t * 220, -v * 46])
    }
    return pts
  }
  return (
    <Fig h={322} label="Schematic: most of the improvement in the drug arm is also seen in the placebo arm, with a drug-specific difference of about 2 Hamilton points. Right: the same average difference could come from a small benefit for most people or a large benefit for a few; individual-participant data fit the first.">
      <Heading x={10} y={16}>
        IMPROVEMENT ON THE HAMILTON SCALE
      </Heading>
      <line x1={20} y1={base} x2={230} y2={base} stroke={K.line2} />
      <rect x={50} y={base - pl} width={60} height={pl} rx={4} fill={K.line2} />
      <rect x={140} y={base - pl} width={60} height={pl} rx={4} fill={K.line2} />
      <rect x={140} y={base - pl - extra} width={60} height={extra} rx={4} fill={K.accent} />
      <Text x={80} y={base + 16} size={10.5} anchor="middle">
        placebo
      </Text>
      <Text x={170} y={base + 16} size={10.5} anchor="middle">
        drug
      </Text>
      <Para x={80} y={base - pl / 2} text="improvement seen with placebo" chars={12} size={9.5} anchor="middle" color={K.ink} />
      <line x1={206} y1={base - pl - extra} x2={206} y2={base - pl} stroke={K.accent} />
      <Text x={212} y={base - pl - 8} size={11} weight={700} color={K.accent}>
        ≈ 2 pts
      </Text>
      <Heading x={290} y={16}>
        SAME AVERAGE, TWO STORIES
      </Heading>
      {[
        { y: 0, kind: 'most' as const, t: 'A small benefit for most people', c: K.accent },
        { y: 0, kind: 'few' as const, t: 'A large benefit for a few, none for the rest', c: K.violet },
      ].map((s, i) => {
        const x0 = 310
        const off = i * 110
        const pts = hist(x0, s.kind).map(([x, y]) => [x, y + 100 + off] as [number, number])
        return (
          <g key={s.t}>
            <Text x={x0} y={42 + off} size={10.5} weight={600} color={s.c}>
              {s.t}
            </Text>
            <line x1={x0} y1={100 + off} x2={x0 + 220} y2={100 + off} stroke={K.line2} />
            <path d={linePath(pts)} fill="none" stroke={s.c} strokeWidth={2} />
          </g>
        )
      })}
      <Text x={420} y={226} size={9.5} anchor="middle" color={K.dim}>
        individual benefit beyond placebo →
      </Text>
      <Para x={310} y={244} text="Stone et al.'s individual-participant analysis fits A better." chars={46} size={10} color={K.ink2} />
      <Footnote y={274} text="Schematic. The only figure taken from the lesson is the ≈ 2-point average drug–placebo difference; bar heights are otherwise not to scale." />
    </Fig>
  )
}

/* ---------- Transporter occupancy and the onset delay ---------- */

export function OccupancyCurve() {
  const x0 = 50
  const x1 = 310
  const Y = (o: number) => 230 - (o / 100) * 200
  const X = (d: number) => x0 + (d / 3) * (x1 - x0)
  const occ = (d: number) => (88 * d) / (d + 0.1)
  const pts: [number, number][] = []
  for (let i = 0; i <= 150; i++) {
    const d = (i / 150) * 3
    pts.push([X(d), Y(occ(d))])
  }
  const steps = [
    { t: 'Hours', n: 'transporter ≈ 80% blocked', tone: 'accent' as const },
    { t: '1–3 weeks', n: '5-HT1A autoreceptors desensitise', tone: 'plain' as const },
    { t: 'Weeks', n: 'plasticity; emotional re-learning', tone: 'plain' as const },
    { t: 'Clinical change', n: '', tone: 'violet' as const },
  ]
  return (
    <Fig h={318} label="An illustrative hyperbolic dose–occupancy curve: about 80 percent transporter occupancy at a standard dose and only a few points more at double the dose. Right: the chemical change takes hours, the clinical change weeks.">
      <Markers id="oc" colors={{ dim: K.dim }} />
      <line x1={x0} y1={230} x2={x1} y2={230} stroke={K.line2} />
      <line x1={x0} y1={230} x2={x0} y2={24} stroke={K.line2} />
      {[0, 50, 100].map((o) => (
        <Text key={o} x={x0 - 6} y={Y(o) + 4} size={9.5} anchor="end" color={K.dim}>
          {o}%
        </Text>
      ))}
      {[0, 1, 2, 3].map((d) => (
        <Text key={d} x={X(d)} y={244} size={9.5} anchor="middle" color={K.dim}>
          {d === 0 ? '0' : `${d}×`}
        </Text>
      ))}
      <Text x={(x0 + x1) / 2} y={258} size={10} anchor="middle" color={K.dim}>
        dose, multiples of a standard dose
      </Text>
      <path d={linePath([[X(0), Y(0)], [X(3), Y(70)]])} fill="none" stroke={K.rose} strokeWidth={1.8} strokeDasharray="5 4" />
      <Text x={X(3)} y={Y(70) - 8} size={10} anchor="end" color={K.rose}>
        exposure, side effects
      </Text>
      <path d={linePath(pts)} fill="none" stroke={K.accent} strokeWidth={2.4} />
      <Text x={X(0.2)} y={Y(96)} size={10.5} color={K.accent} weight={600}>
        transporter occupancy
      </Text>
      {[1, 2].map((d) => (
        <g key={d}>
          <line x1={X(d)} y1={Y(occ(d))} x2={X(d)} y2={230} stroke={K.line} strokeDasharray="3 3" />
          <circle cx={X(d)} cy={Y(occ(d))} r={4.5} fill={K.accent} />
          <Text x={X(d) - 6} y={Y(occ(d)) - 8} size={10} anchor="end" weight={600}>
            {Math.round(occ(d))}%
          </Text>
        </g>
      ))}
      <Heading x={350} y={16}>
        WHY ONSET TAKES WEEKS
      </Heading>
      {steps.map((s, i) => (
        <g key={s.t}>
          <Box x={350} y={26 + i * 56} w={200} h={42} title={s.t} note={s.n || undefined} tone={s.tone} size={11} />
          {i < steps.length - 1 && <Arrow x1={450} y1={68 + i * 56} x2={450} y2={80 + i * 56} m="oc-dim" />}
        </g>
      ))}
      <Footnote y={272} text="Illustrative hyperbolic curve passing through about 80% at a standard dose, as measured with PET (Meyer et al.); it is not fitted to their data. The onset steps are the three current explanations, not a settled sequence." />
    </Fig>
  )
}

/* ---------- Stimulation: depth, targeting and the THREE-D trial ---------- */

export function StimulationDepth() {
  const x0 = 50
  const x1 = 270
  const X = (d: number) => x0 + (d / 6) * (x1 - x0)
  const Y = (v: number) => 210 - v * 170
  const curve = (len: number, amp: number) => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 100; i++) {
      const d = (i / 100) * 6
      pts.push([X(d), Y(amp * Math.exp(-d / len))])
    }
    return pts
  }
  return (
    <Fig h={330} label="Schematic field strength falling with depth for a focal figure-of-eight coil and a deeper H-coil; the deep subgenual cingulate is reached indirectly through the dorsolateral prefrontal site most anticorrelated with it; and the THREE-D trial's response rates of about 49 percent for theta burst and 47 percent for 10 Hz rTMS.">
      <Markers id="st" colors={{ dim: K.dim, violet: K.violet }} />
      <Heading x={10} y={16}>
        FIELD STRENGTH WITH DEPTH
      </Heading>
      <line x1={x0} y1={210} x2={x1} y2={210} stroke={K.line2} />
      <line x1={x0} y1={210} x2={x0} y2={30} stroke={K.line2} />
      <line x1={x0} y1={Y(0.3)} x2={x1} y2={Y(0.3)} stroke={K.amber} strokeDasharray="4 3" />
      <Text x={x1} y={Y(0.3) - 5} size={9.5} anchor="end" color={K.amber}>
        enough to fire neurons (illustrative)
      </Text>
      <path d={linePath(curve(1.0, 1))} fill="none" stroke={K.accent} strokeWidth={2.2} />
      <path d={linePath(curve(2.4, 0.75))} fill="none" stroke={K.violet} strokeWidth={2.2} />
      <Text x={X(0.6)} y={Y(0.82)} size={10.5} color={K.accent} weight={600}>
        figure-of-eight: focal, shallow
      </Text>
      <Text x={X(2.3)} y={Y(0.62)} size={10.5} color={K.violet} weight={600}>
        H-coil: deeper, much broader
      </Text>
      <Text x={(x0 + x1) / 2} y={226} size={10} anchor="middle" color={K.dim}>
        depth below the scalp →
      </Text>
      <Heading x={300} y={16}>
        REACHING A DEEP TARGET INDIRECTLY
      </Heading>
      <path d="M300 60 Q425 20 550 60" fill="none" stroke={K.line2} strokeWidth={2} />
      <Text x={540} y={48} size={9} anchor="end" color={K.dim}>
        scalp
      </Text>
      <rect x={392} y={30} width={66} height={14} rx={4} fill={K.accent} />
      <Text x={425} y={41} size={9} anchor="middle" color="var(--bg)" weight={700}>
        coil
      </Text>
      <Box x={360} y={70} w={130} h={40} title="dlPFC" note="accessible" tone="accent" size={11} />
      <Box x={360} y={156} w={130} h={40} title="Subgenual cingulate" note="too deep to reach" tone="rose" size={11} />
      <Arrow x1={425} y1={112} x2={425} y2={152} m="st-violet" color={K.violet} both dashed />
      <Para x={498} y={128} text="anticorrelated at rest" chars={12} size={9.5} color={K.violet} />
      <Heading x={10} y={256}>
        THREE-D TRIAL (N = 414): RESPONSE RATE
      </Heading>
      {[
        { t: 'iTBS, ~3 minutes', v: 49, c: K.accent },
        { t: '10 Hz rTMS, ~37 minutes', v: 47, c: K.violet },
      ].map((b, i) => (
        <g key={b.t}>
          <Text x={10} y={276 + i * 20} size={10.5}>
            {b.t}
          </Text>
          <rect x={170} y={266 + i * 20} width={b.v * 3.4} height={13} rx={3} fill={b.c} />
          <Text x={176 + b.v * 3.4} y={276 + i * 20} size={10.5} weight={700}>
            ≈ {b.v}%
          </Text>
        </g>
      ))}
      <Text x={550} y={286} size={9.5} anchor="end" color={K.dim}>
        no sham arm: equivalence, not efficacy
      </Text>
      <Footnote y={302} text="Depth curves are schematic shapes. Targeting idea from Fox et al.; trial figures from the lesson." />
    </Fig>
  )
}

/* ---------- ECT and DBS ---------- */

export function EctDbs() {
  const base = 210
  const H = (v: number) => v * 1.6
  const bars = [
    { t: 'Open-label, 2005', s: '4 of 6 patients', v: 67, c: K.violet },
    { t: 'BROADEN RCT: active', s: 'stopped for futility', v: 20, c: K.accent },
    { t: 'BROADEN RCT: sham', s: 'at six months', v: 17, c: K.line2 },
  ]
  return (
    <Fig h={316} label="Deep brain stimulation response rates: 4 of 6 patients in the 2005 open-label report, against about 20 percent active and 17 percent sham in the randomised BROADEN trial. ECT, by contrast, is superior to sham and to medication, with memory effects as the central trade-off.">
      <Heading x={10} y={16}>
        DBS: RESPONSE RATE DEPENDS ON THE DESIGN
      </Heading>
      <line x1={20} y1={base} x2={320} y2={base} stroke={K.line2} />
      {bars.map((b, i) => (
        <g key={b.t}>
          <rect x={40 + i * 96} y={base - H(b.v)} width={60} height={H(b.v)} rx={4} fill={b.c} />
          <Text x={70 + i * 96} y={base - H(b.v) - 6} size={11} anchor="middle" weight={700}>
            {i === 0 ? '4/6' : `≈ ${b.v}%`}
          </Text>
          <Para x={70 + i * 96} y={base + 16} text={b.t} chars={14} size={10} anchor="middle" color={K.ink} />
          <Text x={70 + i * 96} y={base + 44} size={9} anchor="middle" color={K.dim}>
            {b.s}
          </Text>
        </g>
      ))}
      <Heading x={350} y={16}>
        ECT: THE OPPOSITE PROFILE
      </Heading>
      <Box x={350} y={30} w={200} h={62} title="Superior to sham and to medication" note="established by systematic review" tone="green" size={11} />
      <line x1={450} y1={170} x2={450} y2={140} stroke={K.line2} strokeWidth={2} />
      <line x1={370} y1={140} x2={530} y2={140} stroke={K.ink2} strokeWidth={2} />
      <polygon points="440,170 460,170 450,154" fill={K.line2} />
      <rect x={360} y={124} width={44} height={14} rx={3} fill={K.green} />
      <rect x={496} y={124} width={44} height={14} rx={3} fill={K.rose} />
      <Text x={382} y={116} size={9.5} anchor="middle" color={K.green}>
        benefit
      </Text>
      <Text x={518} y={116} size={9.5} anchor="middle" color={K.rose}>
        memory loss
      </Text>
      <Para x={350} y={196} text="The cognitive cost is real and is the centre of the decision; neither 'barbaric' nor 'cost-free' is accurate." chars={40} size={10} color={K.ink2} />
      <Footnote y={268} text="Figures from the lesson. DBS for depression remains investigational; open-label results are historically inflated for invasive, high-expectation procedures." />
    </Fig>
  )
}

/* ---------- Psychotherapies around a shared core ---------- */

export function TherapyMap() {
  const items = [
    { t: 'CBT', n: 'beliefs and appraisals', x: 14, y: 14 },
    { t: 'Behavioural activation', n: 'activity and reinforcement', x: 396, y: 14 },
    { t: 'Interpersonal therapy', n: 'roles, disputes, grief', x: 8, y: 128 },
    { t: 'Psychodynamic', n: 'recurring relational patterns', x: 402, y: 128 },
    { t: 'Mindfulness-based CT', n: 'thoughts as events; relapse', x: 14, y: 242 },
    { t: 'ACT', n: 'flexibility and values', x: 396, y: 242 },
  ]
  const cx = 280
  const cy = 162
  return (
    <Fig h={348} label="Six psychotherapies, each with its own target, arranged around a shared core of common factors — a credible rationale, a structured relationship, systematic attention and the expectation of improvement. Outcomes are broadly similar across them.">
      {items.map((it) => (
        <line key={it.t} x1={it.x + 75} y1={it.y + 26} x2={cx} y2={cy} stroke={K.line2} strokeDasharray="4 4" />
      ))}
      <circle cx={cx} cy={cy} r={76} fill="color-mix(in srgb, var(--accent) 10%, var(--surface))" stroke={K.accent} />
      <Text x={cx} y={cy - 40} size={12} anchor="middle" weight={700} color={K.accent}>
        Common factors?
      </Text>
      {['a credible rationale', 'a structured relationship', 'systematic attention', 'expecting to improve'].map((f, i) => (
        <Text key={f} x={cx} y={cy - 14 + i * 17} size={10.5} anchor="middle" color={K.ink2}>
          {f}
        </Text>
      ))}
      {items.map((it) => (
        <Box key={it.t} x={it.x} y={it.y} w={150} h={52} title={it.t} note={it.n} size={11} />
      ))}
      <Footnote y={306} text="Outcomes across these therapies are broadly similar (strong evidence). Whether that is because they share active ingredients or reach the same end by different routes is unresolved; component studies lean toward shared ingredients." />
    </Fig>
  )
}

/* ---------- Psilocybin trial ---------- */

export function PsilocybinTrial() {
  const base = 196
  return (
    <Fig h={300} label="Psilocybin trial results at three weeks: about 37 percent response with 25 milligrams against 18 percent with 1 milligram, a difference that was no longer clearly significant at twelve weeks, with blinding compromised for both participants and therapists.">
      <Heading x={10} y={16}>
        RESPONSE AT 3 WEEKS (GOODWIN ET AL., N = 233)
      </Heading>
      <line x1={20} y1={base} x2={260} y2={base} stroke={K.line2} />
      {[
        { t: '25 mg', v: 37, c: K.violet },
        { t: '1 mg', v: 18, c: K.line2 },
      ].map((b, i) => (
        <g key={b.t}>
          <rect x={50 + i * 110} y={base - b.v * 4} width={70} height={b.v * 4} rx={4} fill={b.c} />
          <Text x={85 + i * 110} y={base - b.v * 4 - 6} size={12} anchor="middle" weight={700}>
            ≈ {b.v}%
          </Text>
          <Text x={85 + i * 110} y={base + 16} size={11} anchor="middle">
            {b.t}
          </Text>
        </g>
      ))}
      <Text x={140} y={base + 34} size={9.5} anchor="middle" color={K.dim}>
        a 10 mg arm was also run (not shown)
      </Text>
      <Box x={300} y={20} w={250} h={56} title="By 12 weeks" note="the difference was no longer clearly significant" tone="amber" size={11.5} />
      <Box x={300} y={90} w={250} h={56} title="Safety" note="suicidal ideation and self-injury reported in all three arms" tone="rose" size={11.5} />
      <Box x={300} y={160} w={250} h={56} title="Who could tell their dose?" note="participants, and the therapists sitting with them for six hours" tone="plain" size={11.5} />
      <Footnote y={250} text="Figures from the lesson. Graded emerging: an unblindable comparison means the measured effect includes an unknown expectancy component." />
    </Fig>
  )
}

/* ---------- Putting it together: interacting mechanisms ---------- */

export function InteractingMechanisms() {
  const N = {
    stress: { x: 20, y: 30, t: 'Stress', tone: 'amber' as const },
    inflam: { x: 220, y: 20, t: 'Inflammation', tone: 'rose' as const },
    trp: { x: 410, y: 30, t: 'Tryptophan diverted to kynurenine', tone: 'rose' as const },
    sleep: { x: 20, y: 160, t: 'Sleep loss', tone: 'blue' as const },
    inact: { x: 220, y: 230, t: 'Inactivity, metabolic change', tone: 'green' as const },
    rum: { x: 20, y: 270, t: 'Rumination', tone: 'violet' as const },
    mood: { x: 400, y: 170, t: 'Low mood, anhedonia, fatigue', tone: 'accent' as const },
  }
  const W = 140
  const Hh = 48
  const c = (n: { x: number; y: number }) => [n.x + W / 2, n.y + Hh / 2]
  const edge = (a: { x: number; y: number }, b: { x: number; y: number }, color: string, mk: string, dashed?: boolean) => {
    const [ax, ay] = c(a)
    const [bx, by] = c(b)
    const dx = bx - ax
    const dy = by - ay
    const tA = Math.min(W / 2 / Math.abs(dx || 1e-6), Hh / 2 / Math.abs(dy || 1e-6))
    const tB = tA
    return <Arrow x1={ax + dx * tA} y1={ay + dy * tA} x2={bx - dx * tB * 1.05} y2={by - dy * tB * 1.05} m={mk} color={color} dashed={dashed} />
  }
  return (
    <Fig h={372} label="A network of interacting contributors: stress drives inflammation, inflammation diverts tryptophan, sleep loss disrupts the stress axis, inactivity worsens metabolism, which feeds inflammation, and rumination sustains the rest; all converge on low mood, anhedonia and fatigue.">
      <Markers id="ix" colors={{ dim: K.dim, violet: K.violet }} />
      {edge(N.stress, N.inflam, K.dim, 'ix-dim')}
      {edge(N.inflam, N.trp, K.dim, 'ix-dim')}
      {edge(N.sleep, N.stress, K.dim, 'ix-dim')}
      {edge(N.inact, N.inflam, K.dim, 'ix-dim')}
      {edge(N.trp, N.mood, K.dim, 'ix-dim')}
      {edge(N.inflam, N.mood, K.dim, 'ix-dim')}
      {edge(N.inact, N.mood, K.dim, 'ix-dim')}
      {edge(N.rum, N.sleep, K.violet, 'ix-violet', true)}
      {edge(N.rum, N.inact, K.violet, 'ix-violet', true)}
      <PathArrow d="M160 290 C300 330 470 300 470 222" m="ix-violet" color={K.violet} dashed />
      {Object.values(N).map((n) => (
        <Box key={n.t} x={n.x} y={n.y} w={W} h={Hh} title={n.t} tone={n.tone} size={11} />
      ))}
      <Footnote y={330} text="Schematic. Dashed: rumination sustains the rest. The links are those named in the lesson; how much each contributes differs from person to person, and none of this yet identifies a treatment for an individual." />
    </Fig>
  )
}

/* ---------- Epidemiology: no gap at the threshold, and the sex ratio by age ---------- */

export function ThresholdAndSex() {
  const dist: [number, number][] = []
  for (let i = 0; i <= 120; i++) {
    const t = i / 120
    const v = Math.exp(-t * 3.2) * (0.25 + 0.75 * Math.min(1, t * 8))
    dist.push([20 + t * 240, 210 - v * 160])
  }
  const thr = 20 + 0.55 * 240
  const tail = dist.filter(([x]) => x >= thr)
  const area = `M${thr} 210 ` + tail.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' L260 210 Z'
  const sub = dist.filter(([x]) => x >= thr - 50 && x <= thr)
  const subArea = `M${thr - 50} 210 ` + sub.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ` L${thr} 210 Z`
  const ratio: [number, number][] = []
  const RX = (age: number) => 310 + ((age - 5) / 60) * 230
  const RY = (r: number) => 210 - ((r - 0.8) / 2.2) * 160
  for (let a = 5; a <= 65; a += 0.5) {
    const r = 1 + 1.6 * (1 / (1 + Math.exp(-(a - 12.5) * 1.3))) * Math.exp(-Math.max(0, a - 15) / 9) + 0.8 * (1 / (1 + Math.exp(-(a - 14) * 1.2))) * (1 - Math.exp(-Math.max(0, a - 15) / 9))
    ratio.push([RX(a), RY(r)])
  }
  return (
    <Fig h={322} label="Left: depressive symptoms are continuously distributed with no gap at the diagnostic threshold; a subthreshold band lies just below it. Right: the female-to-male ratio is about 1 to 1 before age 12, peaks in adolescence, and settles near 2 to 1 in adulthood.">
      <Heading x={10} y={16}>
        SYMPTOMS IN THE POPULATION
      </Heading>
      <path d={subArea} fill="color-mix(in srgb, var(--amber) 22%, transparent)" />
      <path d={area} fill="color-mix(in srgb, var(--rose) 28%, transparent)" />
      <path d={linePath(dist)} fill="none" stroke={K.accent} strokeWidth={2} />
      <line x1={20} y1={210} x2={262} y2={210} stroke={K.line2} />
      <line x1={thr} y1={40} x2={thr} y2={210} stroke={K.rose} strokeDasharray="4 3" />
      <Text x={thr + 4} y={50} size={10} color={K.rose}>
        diagnostic threshold
      </Text>
      <Text x={thr - 26} y={150} size={9.5} anchor="middle" color={K.amber}>
        subthreshold
      </Text>
      <Text x={thr + 44} y={164} size={9.5} anchor="middle" color={K.rose}>
        diagnosed
      </Text>
      <Text x={140} y={226} size={10} anchor="middle" color={K.dim}>
        symptom severity →
      </Text>
      <Heading x={300} y={16}>
        WOMEN : MEN, BY AGE
      </Heading>
      <line x1={RX(5)} y1={210} x2={RX(65)} y2={210} stroke={K.line2} />
      {[1, 2].map((r) => (
        <g key={r}>
          <line x1={RX(5)} y1={RY(r)} x2={RX(65)} y2={RY(r)} stroke={K.line} strokeDasharray="3 4" />
          <Text x={RX(5) - 4} y={RY(r) + 4} size={9.5} anchor="end" color={K.dim}>
            {r} : 1
          </Text>
        </g>
      ))}
      {[5, 12, 20, 40, 65].map((a) => (
        <Text key={a} x={RX(a)} y={224} size={9.5} anchor="middle" color={K.dim}>
          {a}
        </Text>
      ))}
      <path d={linePath(ratio)} fill="none" stroke={K.violet} strokeWidth={2.2} />
      <Text x={RX(16)} y={RY(2.75)} size={10} color={K.violet}>
        peaks in adolescence
      </Text>
      <Text x={RX(65)} y={238} size={9.5} anchor="end" color={K.dim}>
        age
      </Text>
      <Footnote y={260} text="Both curves are schematic shapes matching the lesson's description, not fitted data. Male suicide rates are higher in most countries despite lower diagnosed depression, so the diagnosis ratio is not the full picture of who is suffering." />
    </Fig>
  )
}

/* ---------- Treatment resistance ---------- */

export function TrdPathway() {
  const checks = ['dose and duration adequate?', 'actually taken?', 'bipolar diathesis?', 'anxiety, substances, sleep disorder?', 'medical cause, e.g. thyroid?', 'circumstances maintaining it?']
  const options = [
    { t: 'ECT', c: K.green },
    { t: 'rTMS / theta burst', c: K.green },
    { t: 'Ketamine, esketamine', c: K.accent },
    { t: 'Augmentation', c: K.accent },
    { t: 'Add or switch to psychotherapy', c: K.accent },
    { t: 'DBS (investigational)', c: K.rose },
  ]
  return (
    <Fig h={350} label="The path to a treatment-resistant label: no response, then checks for pseudo-resistance, then failure of two or more adequate trials. Below, the options ordered from strongest evidence (ECT) to investigational (DBS).">
      <Markers id="tr" colors={{ dim: K.dim }} />
      <Box x={10} y={40} w={120} h={60} title="No response to treatment" tone="plain" size={11} />
      <Arrow x1={132} y1={70} x2={152} y2={70} m="tr-dim" />
      <rect x={154} y={10} width={232} height={122} rx={10} fill="color-mix(in srgb, var(--amber) 9%, var(--surface-2))" stroke={K.amber} />
      <Text x={270} y={28} size={11.5} anchor="middle" weight={600} color={K.amber}>
        Pseudo-resistance first
      </Text>
      {checks.map((c, i) => (
        <Text key={c} x={168} y={47 + i * 15} size={10} color={K.ink2}>
          · {c}
        </Text>
      ))}
      <Arrow x1={388} y1={70} x2={408} y2={70} m="tr-dim" />
      <Box x={410} y={32} w={140} h={76} title="≥ 2 adequate trials failed" note="a treatment history, not a biology" tone="violet" size={11} />
      <Heading x={10} y={164}>
        OPTIONS, ORDERED BY STRENGTH OF EVIDENCE
      </Heading>
      {options.map((o, i) => (
        <g key={o.t}>
          <rect x={10 + i * 90} y={176} width={84} height={58} rx={8} fill={`color-mix(in srgb, ${o.c} 14%, var(--surface-2))`} stroke={o.c} />
          <Para x={52 + i * 90} y={o.t.length > 14 ? 198 : 209} text={o.t} chars={13} size={10} anchor="middle" color={K.ink} />
        </g>
      ))}
      <line x1={14} y1={250} x2={546} y2={250} stroke={K.line2} />
      <Text x={14} y={266} size={9.5} color={K.green}>
        strongest
      </Text>
      <Text x={546} y={266} size={9.5} anchor="end" color={K.rose}>
        inside a trial only
      </Text>
      <Footnote y={284} text="From the lesson's table. Each further sequential step helps fewer people than the one before, and without a placebo arm none of those remission figures can be credited to the drugs alone." />
    </Fig>
  )
}
