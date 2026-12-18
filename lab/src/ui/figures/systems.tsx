/** Lecture figures for the systems-biology modules (5–8) and epigenetics. */
import { Arrow, Box, Fig, Footnote, Heading, K, Markers, Para, Text, linePath } from '../figkit'

/* ---------- Inflammation: CRP distributions and routes into the brain ---------- */

export function CrpDistribution() {
  const x0 = 50
  const x1 = 530
  const lmin = Math.log(0.1)
  const lmax = Math.log(30)
  const X = (v: number) => x0 + ((Math.log(v) - lmin) / (lmax - lmin)) * (x1 - x0)
  const base = 150
  const dens = (l: number, mu: number) => Math.exp(-((l - mu) ** 2) / 2)
  const curve = (mu: number) => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 200; i++) {
      const l = lmin + (i / 200) * (lmax - lmin)
      pts.push([x0 + (i / 200) * (x1 - x0), base - dens(l, mu) * 110])
    }
    return pts
  }
  // Depressed group: median ≈ 1.5 mg/L, σ = 1 on the log scale, giving ≈ 25% above 3 mg/L.
  const dep = curve(0.42)
  const ctl = curve(0.1)
  const shade = dep.filter(([x]) => x >= X(3))
  const area = `M${X(3)} ${base} ` + shade.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ` L${x1} ${base} Z`
  const routes = ['vagal nerve signalling', 'leaky barrier at circumventricular organs', 'active transport across the barrier', 'signals relayed by blood-vessel lining']
  return (
    <Fig h={352} label="Synthetic CRP distributions for people with and without depression on a log scale, with about a quarter of the depressed group above the 3 mg/L low-grade-inflammation threshold; below, four routes by which peripheral inflammation signals reach the brain.">
      <Markers id="crp" colors={{ dim: K.dim }} />
      <path d={area} fill="color-mix(in srgb, var(--rose) 30%, transparent)" />
      <path d={linePath(ctl)} fill="none" stroke={K.blue} strokeWidth={2} />
      <path d={linePath(dep)} fill="none" stroke={K.rose} strokeWidth={2} />
      <line x1={x0} y1={base} x2={x1} y2={base} stroke={K.line2} />
      {[0.1, 0.3, 1, 3, 10, 30].map((v) => (
        <g key={v}>
          <line x1={X(v)} y1={base} x2={X(v)} y2={base + 4} stroke={K.line2} />
          <Text x={X(v)} y={base + 16} size={9.5} anchor="middle" color={K.dim}>
            {v}
          </Text>
        </g>
      ))}
      <Text x={x1} y={base + 30} size={9.5} anchor="end" color={K.dim}>
        CRP, mg/L (log scale)
      </Text>
      <line x1={X(3)} y1={20} x2={X(3)} y2={base} stroke={K.amber} strokeDasharray="4 3" />
      <Text x={X(3) + 6} y={28} size={10} color={K.amber}>
        3 mg/L: low-grade inflammation
      </Text>
      <Para x={X(9)} y={70} text="about 1 in 4 people with depression" chars={18} size={10.5} color={K.rose} />
      <line x1={50} y1={26} x2={68} y2={26} stroke={K.blue} strokeWidth={2} />
      <Text x={74} y={30} size={10.5} color={K.blue}>
        without depression
      </Text>
      <line x1={50} y1={44} x2={68} y2={44} stroke={K.rose} strokeWidth={2} />
      <Text x={74} y={48} size={10.5} color={K.rose}>
        with depression
      </Text>
      <Heading x={10} y={208}>
        HOW A SIGNAL IN THE BODY REACHES THE BRAIN
      </Heading>
      <Box x={10} y={222} w={140} h={86} title="Circulating cytokines" note="IL-6, TNF-α, IL-1β" tone="rose" />
      <Box x={410} y={222} w={140} h={86} title="Brain" note="microglia, neurons, mood and fatigue" tone="violet" />
      {routes.map((r, i) => (
        <g key={r}>
          <Arrow x1={154} y1={232 + i * 22} x2={406} y2={232 + i * 22} m="crp-dim" />
          <rect x={176} y={224 + i * 22} width={208} height={15} fill="var(--surface)" />
          <Text x={280} y={235 + i * 22} size={9.5} anchor="middle" color={K.ink2}>
            {r}
          </Text>
        </g>
      ))}
      <Footnote y={318} text="Distributions are synthetic, shaped to match the lesson's 'about a quarter above 3 mg/L'. They are not patient data and the control curve is illustrative." />
    </Fig>
  )
}

/* ---------- Heritability and GWAS ---------- */

export function GwasGrowth() {
  const studies = [
    { year: '2013', n: '≈ 18,759', loci: 0 },
    { year: '2018', n: '≈ 480,000', loci: 44 },
    { year: '2019', n: '807,553', loci: 102 },
    { year: '2025', n: '> 1,000,000', loci: 697 },
  ]
  const top = 40
  const bottom = 230
  const H = (v: number) => (v / 700) * (bottom - top)
  return (
    <Fig h={318} label="Left: twin heritability of about 37 percent against SNP-based heritability of about 10 percent or less. Right: depression risk loci found rose from 0 to 697 as study samples grew from about 19 thousand to over a million.">
      <Heading x={10} y={16}>
        HOW HERITABLE?
      </Heading>
      {[
        { x: 40, v: 37, label: 'Twin studies', val: '≈ 37%', c: K.violet },
        { x: 120, v: 10, label: 'Common SNPs', val: '≤ ~10%', c: K.accent },
      ].map((b) => (
        <g key={b.label}>
          <rect x={b.x} y={bottom - (b.v / 50) * (bottom - top)} width={50} height={(b.v / 50) * (bottom - top)} rx={4} fill={b.c} opacity={0.85} />
          <Text x={b.x + 25} y={bottom - (b.v / 50) * (bottom - top) - 6} size={11} anchor="middle" weight={700}>
            {b.val}
          </Text>
          <Text x={b.x + 25} y={bottom + 16} size={10} anchor="middle" color={K.dim}>
            {b.label}
          </Text>
        </g>
      ))}
      <line x1={92} y1={bottom - (37 / 50) * (bottom - top)} x2={168} y2={bottom - (37 / 50) * (bottom - top)} stroke={K.amber} strokeDasharray="3 3" />
      <line x1={145} y1={bottom - (37 / 50) * (bottom - top)} x2={145} y2={bottom - (10 / 50) * (bottom - top) - 22} stroke={K.amber} strokeDasharray="3 3" />
      <Para x={176} y={130} text='"missing heritability"' chars={12} size={10} color={K.amber} />
      <Heading x={250} y={16}>
        RISK LOCI FOUND, BY STUDY SIZE
      </Heading>
      <line x1={250} y1={bottom} x2={550} y2={bottom} stroke={K.line2} />
      {studies.map((s, i) => {
        const x = 268 + i * 72
        return (
          <g key={s.year}>
            <rect x={x} y={bottom - Math.max(H(s.loci), 1.5)} width={46} height={Math.max(H(s.loci), 1.5)} rx={4} fill={K.accent} />
            <Text x={x + 23} y={bottom - H(s.loci) - 6} size={11} anchor="middle" weight={700}>
              {s.loci}
            </Text>
            <Text x={x + 23} y={bottom + 16} size={10.5} anchor="middle">
              {s.year}
            </Text>
            <Text x={x + 23} y={bottom + 30} size={9} anchor="middle" color={K.dim}>
              n {s.n}
            </Text>
          </g>
        )
      })}
      <Footnote y={274} text="Figures from the lesson. Each locus carries an odds ratio of roughly 1.02–1.05. The biology did not change across these studies; the sample sizes did." />
    </Fig>
  )
}

/* ---------- Sleep: Borbély's two processes and a night of deprivation ---------- */

export function TwoProcess() {
  const x0 = 50
  const x1 = 540
  const T = 48
  const X = (t: number) => x0 + (t / T) * (x1 - x0)
  const Y = (v: number) => 230 - v * 180
  const S: [number, number][] = []
  const Sdep: [number, number][] = []
  const wake = (t: number, s0: number) => 1 - (1 - s0) * Math.exp(-t / 18)
  const sleep = (t: number, s0: number) => s0 * Math.exp(-t / 4.2)
  for (let i = 0; i <= 480; i++) {
    const t = (i / 480) * T
    let v: number
    if (t <= 16) v = wake(t, 0.1)
    else if (t <= 24) v = sleep(t - 16, wake(16, 0.1))
    else if (t <= 40) v = wake(t - 24, sleep(8, wake(16, 0.1)))
    else v = sleep(t - 40, wake(16, sleep(8, wake(16, 0.1))))
    S.push([X(t), Y(v)])
  }
  for (let i = 0; i <= 80; i++) {
    const t = 40 + (i / 80) * 8
    Sdep.push([X(t), Y(wake(t - 24, sleep(8, wake(16, 0.1))))])
  }
  const C: [number, number][] = []
  for (let i = 0; i <= 240; i++) {
    const t = (i / 240) * T
    C.push([X(t), Y(0.42 + 0.22 * Math.sin((2 * Math.PI * (t - 4)) / 24))])
  }
  return (
    <Fig h={322} label="Borbély's two-process model over two days: sleep pressure (process S) rises while awake and falls during sleep, the circadian signal (process C) oscillates, and a dashed line shows sleep pressure continuing to rise through a night of sleep deprivation.">
      <rect x={X(16)} y={40} width={X(24) - X(16)} height={190} fill="color-mix(in srgb, var(--violet) 10%, transparent)" />
      <rect x={X(40)} y={40} width={X(48) - X(40)} height={190} fill="color-mix(in srgb, var(--amber) 8%, transparent)" />
      <Text x={(X(16) + X(24)) / 2} y={54} size={10} anchor="middle" color={K.violet}>
        sleep
      </Text>
      <Text x={(X(40) + X(48)) / 2} y={54} size={10} anchor="middle" color={K.amber}>
        slept…
      </Text>
      <line x1={x0} y1={230} x2={x1} y2={230} stroke={K.line2} />
      {[0, 8, 16, 24, 32, 40, 48].map((h) => (
        <Text key={h} x={X(h)} y={244} size={9.5} anchor="middle" color={K.dim}>
          {`${String((7 + h) % 24).padStart(2, '0')}:00`}
        </Text>
      ))}
      <path d={linePath(C)} fill="none" stroke={K.blue} strokeWidth={1.8} strokeDasharray="2 3" />
      <path d={linePath(S)} fill="none" stroke={K.accent} strokeWidth={2.2} />
      <path d={linePath(Sdep)} fill="none" stroke={K.rose} strokeWidth={2.2} strokeDasharray="6 4" />
      <Text x={X(9)} y={Y(0.74)} size={10.5} color={K.accent} weight={600}>
        Process S: sleep pressure
      </Text>
      <Text x={X(26)} y={Y(0.68)} size={10.5} color={K.blue} weight={600}>
        Process C: circadian clock (SCN)
      </Text>
      <Text x={(X(40) + X(48)) / 2} y={68} size={10} anchor="middle" color={K.rose}>
        or kept awake
      </Text>
      <Heading x={x0} y={24}>
        TWO DAYS, WITH THE SECOND NIGHT EITHER SLEPT OR KEPT AWAKE
      </Heading>
      <Footnote y={262} text="Schematic model curves. One night of sleep deprivation improves mood within hours in roughly 40–60% of depressed people; a nap or recovery sleep usually reverses it." />
    </Fig>
  )
}

/* ---------- The immunometabolic cluster ---------- */

export function Immunometabolic() {
  const symptoms = ['hypersomnia', 'increased appetite', 'weight gain', 'leaden paralysis']
  const markers = ['higher BMI', 'CRP', 'IL-6', 'triglycerides', 'insulin']
  return (
    <Fig h={300} label="Depression and obesity or type 2 diabetes each predict the other. Atypical symptoms such as hypersomnia and increased appetite cluster with higher BMI, CRP, IL-6, triglycerides and insulin.">
      <Markers id="im" colors={{ dim: K.dim }} />
      <Heading x={10} y={16}>
        EACH PREDICTS THE OTHER
      </Heading>
      <Box x={10} y={34} w={150} h={50} title="Depression" tone="violet" />
      <Box x={10} y={162} w={150} h={50} title="Obesity, type 2 diabetes" tone="amber" />
      <Arrow x1={60} y1={88} x2={60} y2={158} m="im-dim" />
      <Arrow x1={110} y1={158} x2={110} y2={88} m="im-dim" />
      <Text x={54} y={127} size={9.5} anchor="end" color={K.dim}>
        predicts
      </Text>
      <Text x={116} y={127} size={9.5} color={K.dim}>
        predicts
      </Text>
      <Heading x={210} y={16}>
        CONCENTRATED IN ATYPICAL PRESENTATIONS
      </Heading>
      <rect x={206} y={28} width={344} height={196} rx={12} fill="none" stroke={K.line2} strokeDasharray="5 4" />
      <Text x={290} y={50} size={11} anchor="middle" weight={600} color={K.violet}>
        Symptoms
      </Text>
      <Text x={466} y={50} size={11} anchor="middle" weight={600} color={K.amber}>
        Measures
      </Text>
      {symptoms.map((s, i) => (
        <g key={s}>
          <rect x={222} y={62 + i * 38} width={136} height={28} rx={14} fill="color-mix(in srgb, var(--violet) 12%, transparent)" stroke={K.violet} />
          <Text x={290} y={80 + i * 38} size={10.5} anchor="middle">
            {s}
          </Text>
        </g>
      ))}
      {markers.map((m, i) => (
        <g key={m}>
          <rect x={410} y={60 + i * 31} width={112} height={24} rx={12} fill="color-mix(in srgb, var(--amber) 12%, transparent)" stroke={K.amber} />
          <Text x={466} y={76 + i * 31} size={10.5} anchor="middle">
            {m}
          </Text>
        </g>
      ))}
      {symptoms.map((_, i) =>
        markers.map((__, j) => <line key={`${i}-${j}`} x1={358} y1={76 + i * 38} x2={410} y2={72 + j * 31} stroke={K.line2} strokeWidth={0.8} />),
      )}
      <Footnote y={240} text="A correlated cluster of continuous measures that is not stable within a person across episodes — closer to a dimension than a subtype. Whether it predicts response to anti-inflammatory or metabolic treatment is still being tested." />
    </Fig>
  )
}

/* ---------- Epigenetics: marks, the rat study, and three inferential leaps ---------- */

function Nucleosomes({ x, y, open }: { x: number; y: number; open: boolean }) {
  const gap = open ? 62 : 38
  const centers = [0, 1, 2].map((i) => x + 30 + i * gap)
  const dna: [number, number][] = []
  const end = centers[2] + 34
  for (let px = x; px <= end; px += 2) dna.push([px, y + Math.sin((px - x) / 6) * 13])
  return (
    <g>
      {centers.map((c) => (
        <circle key={c} cx={c} cy={y} r={15} fill={K.panel3} stroke={K.line2} />
      ))}
      <path d={linePath(dna)} fill="none" stroke={open ? K.green : K.ink2} strokeWidth={1.8} />
      {open
        ? centers.map((c) => (
            <g key={c}>
              <circle cx={c} cy={y - 24} r={7} fill={K.green} />
              <Text x={c} y={y - 21} size={7.5} anchor="middle" color="var(--bg)" weight={700}>
                Ac
              </Text>
            </g>
          ))
        : centers.map((c, i) => (
            <g key={c}>
              <circle cx={c + (i - 1) * 4} cy={y - 24} r={7} fill={K.amber} />
              <Text x={c + (i - 1) * 4} y={y - 21} size={7.5} anchor="middle" color="var(--bg)" weight={700}>
                M
              </Text>
            </g>
          ))}
    </g>
  )
}

export function EpigeneticMarks() {
  const rat = ['More licking and grooming', 'Less GR promoter methylation', 'More glucocorticoid receptors', 'More contained stress response']
  const leaps = [
    { t: 'Species', n: 'rat → human' },
    { t: 'Tissue', n: 'hippocampus → blood or saliva' },
    { t: 'Direction', n: 'did the mark come first?' },
  ]
  return (
    <Fig h={376} label="DNA wrapped around histones: methylated, compact chromatin keeps a gene quiet while acetylated, open chromatin makes it accessible. The rat maternal-care pathway to glucocorticoid receptor expression, and three inferential leaps from that study to human claims.">
      <Markers id="ep" colors={{ dim: K.dim }} />
      <Heading x={10} y={16}>
        MARKS THAT CHANGE ACCESS, NOT SEQUENCE
      </Heading>
      <Nucleosomes x={14} y={66} open={false} />
      <Text x={14} y={106} size={10.5} weight={600}>
        Methylated, compact
      </Text>
      <Text x={14} y={120} size={10} color={K.dim}>
        gene tends to stay quiet
      </Text>
      <Nucleosomes x={14} y={166} open />
      <Text x={14} y={206} size={10.5} weight={600}>
        Acetylated, open
      </Text>
      <Text x={14} y={220} size={10} color={K.dim}>
        gene more accessible
      </Text>
      <Heading x={300} y={16}>
        THE RAT STUDY (WEAVER ET AL.)
      </Heading>
      {rat.map((r, i) => (
        <g key={r}>
          <Box x={300} y={26 + i * 48} w={250} h={34} title={r} size={10.5} tone={i === 1 ? 'amber' : 'plain'} />
          {i < rat.length - 1 && <Arrow x1={425} y1={60 + i * 48} x2={425} y2={72 + i * 48} m="ep-dim" />}
        </g>
      ))}
      <Para x={300} y={222} text="Follows the rearing mother when pups are cross-fostered, and is reversed by a drug." chars={46} size={10} color={K.violet} />
      <Heading x={10} y={262}>
        THREE LEAPS TO "ADVERSITY PROGRAMMES YOUR GENES"
      </Heading>
      {leaps.map((l, i) => (
        <g key={l.t}>
          <path
            d={`M${10 + i * 182} 272 h162 l14 22 l-14 22 h-162 l14 -22 z`}
            fill="color-mix(in srgb, var(--amber) 12%, var(--surface-2))"
            stroke={K.amber}
          />
          <Text x={98 + i * 182} y={290} size={11} anchor="middle" weight={600}>
            {l.t}
          </Text>
          <Text x={98 + i * 182} y={304} size={9} anchor="middle" color={K.ink2}>
            {l.n}
          </Text>
        </g>
      ))}
      <Footnote y={330} text="Schematic. The rat findings are strong animal evidence; human studies measure accessible tissue, cannot randomise the exposure and rarely sample before the outcome." />
    </Fig>
  )
}
