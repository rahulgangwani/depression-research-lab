import { useMemo, useState } from 'react'
import { DEFAULT_GENETICS, GWAS_MILESTONES, gxeGrid, liability, methylation, riskByPrs, simulateGwas, type GeneticsParams } from '../sim/genetics'
import { BarChart, LineChart, ScatterChart } from '../ui/charts'
import { Callout, ModelCard, Readout, RefList, Segmented, Slider, SyntheticFlag, Toggle } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

type View = 'liability' | 'gxe' | 'gwas' | 'epigenetics'

export function GeneticsLab({ preset, tasks }: LabProps) {
  const [view, setView] = useState<View>((preset as View) || 'liability')
  const lab = useLabTasks('genetics', tasks)

  const [p, setP] = useState<GeneticsParams>({ ...DEFAULT_GENETICS })
  const [sampleSize, setSampleSize] = useState(480359)
  const [caregiving, setCaregiving] = useState(1)
  const [days, setDays] = useState(10)
  const [reversal, setReversal] = useState(0)

  const res = useMemo(() => liability(p), [p])
  const prsCurve = useMemo(() => riskByPrs(p), [p])
  const grid = useMemo(() => gxeGrid(p), [p])
  const gwas = useMemo(() => simulateGwas({ nVariants: 4000, sampleSize, seed: 5 }), [sampleSize])
  const meth = useMemo(() => methylation({ caregiving, days, reversal }), [caregiving, days, reversal])

  const hits = gwas.filter((v) => v.real).length
  const maxOr = Math.max(...gwas.filter((v) => v.real).map((v) => v.or), 1)

  const set = (patch: Partial<GeneticsParams>) => setP({ ...p, ...patch })

  return (
    <LabFrame
      title="Genetics and epigenetics laboratory"
      subtitle="Why heritability is high, no single gene matters, and the most famous gene–environment finding in psychiatry did not replicate."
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
            { value: 'liability', label: 'Liability threshold' },
            { value: 'gxe', label: 'Gene × environment' },
            { value: 'gwas', label: 'Simulated GWAS' },
            { value: 'epigenetics', label: 'Methylation' },
          ]}
        />
      }
      controls={
        <>
          {(view === 'liability' || view === 'gxe') && (
            <>
              <h4>Genetic liability</h4>
              <Slider label="Polygenic score" value={p.prsZ} min={-3} max={3} step={0.1} onChange={(v) => (set({ prsZ: v }), lab.complete('prs'))} format={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1)} SD`} hint="Where this person sits in the population distribution" />
              <Slider label="Heritability assumed" value={p.heritability} min={0.1} max={0.7} step={0.01} onChange={(v) => set({ heritability: v })} format={(v) => `${(v * 100).toFixed(0)}%`} hint="Twin studies give ≈37%; molecular (SNP) heritability is lower" />

              <h4>Environment</h4>
              <Slider label="Childhood adversity" value={p.adversity} min={0} max={4} step={0.5} onChange={(v) => (set({ adversity: v }), lab.complete('adversity'))} format={(v) => v.toFixed(1)} hint="ACE-like count" />
              <Slider label="Recent life events" value={p.recentStress} min={0} max={3} step={0.25} onChange={(v) => set({ recentStress: v })} format={(v) => v.toFixed(2)} />
              <Slider label="Protective factors" value={p.protective} min={0} max={3} step={0.25} onChange={(v) => set({ protective: v })} format={(v) => v.toFixed(2)} hint="Support, activity, sleep" />
              <Toggle label="Allow gene × environment interaction" checked={p.interaction} onChange={(v) => (set({ interaction: v }), lab.complete('interaction'))} hint="Turn it off to see the purely additive model" />
            </>
          )}

          {view === 'gwas' && (
            <>
              <h4>Study size</h4>
              <Slider label="Sample size" value={sampleSize} min={10000} max={1600000} step={10000} onChange={(v) => (setSampleSize(v), lab.complete('samplesize'))} format={(v) => v.toLocaleString()} hint="Drag it through the real milestones below" />
              <div className="stack" style={{ marginTop: 10 }}>
                {GWAS_MILESTONES.map((m) => (
                  <button key={m.year} className="btn small ghost" onClick={() => (setSampleSize(m.n), lab.complete('milestone'))}>
                    {m.year}: n = {m.n.toLocaleString()}
                  </button>
                ))}
              </div>
            </>
          )}

          {view === 'epigenetics' && (
            <>
              <h4>Early environment</h4>
              <Slider label="Quality of early caregiving" value={caregiving} min={0} max={2} step={0.1} onChange={(v) => (setCaregiving(v), lab.complete('caregiving'))} format={(v) => (v < 0.7 ? 'low' : v < 1.4 ? 'intermediate' : 'high')} />
              <Slider label="Postnatal days elapsed" value={days} min={0} max={20} step={1} onChange={setDays} format={(v) => `${v} d`} hint="The pattern is established in the first week in rats" />
              <Slider label="HDAC-inhibitor-like reversal in adulthood" value={reversal} min={0} max={1} step={0.05} onChange={(v) => (setReversal(v), lab.complete('reversal'))} format={(v) => `${(v * 100).toFixed(0)}%`} />
            </>
          )}
          {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
        </>
      }
      foot="A liability-threshold model: the standard way quantitative genetics turns a continuous liability into a binary diagnosis. It is a statistical abstraction, not a biological pathway."
    >
      {view === 'liability' && (
        <>
          <LineChart
            series={[{ name: 'Lifetime risk', points: prsCurve, color: 'var(--accent)', width: 2.4 }]}
            xLabel="Polygenic score (SD from population mean)"
            yLabel="Lifetime risk (%)"
            alt={`Lifetime risk against polygenic score under the current environmental settings; at ${p.prsZ.toFixed(1)} SD the modelled risk is ${(res.risk * 100).toFixed(1)} percent.`}
            markers={[{ x: p.prsZ, label: 'this person' }]}
            hLines={[{ y: res.baselineRisk * 100, label: 'population baseline', color: 'var(--muted)' }]}
            legend={false}
            height={260}
          />
          <Readout
            items={[
              { label: 'Genetic liability', value: res.geneticLiability.toFixed(2) },
              { label: 'Environmental liability', value: res.environmentalLiability.toFixed(2) },
              { label: 'Interaction term', value: res.interactionTerm.toFixed(2) },
              { label: 'Total liability', value: res.totalLiability.toFixed(2) },
              { label: 'Modelled lifetime risk', value: `${(res.risk * 100).toFixed(1)}%`, tone: res.risk > 0.4 ? 'bad' : res.risk > 0.25 ? 'warn' : 'ok' },
              { label: 'Population baseline', value: `${(res.baselineRisk * 100).toFixed(0)}%` },
            ]}
          />
          <Callout title="What a polygenic score can and cannot tell you">
            <p>
              Drag the score to +3 SD — the top fraction of a percent of the population — and watch the risk. It rises, substantially. It does not approach certainty. Meanwhile people at −3 SD still carry meaningful risk, because most of the liability in this
              model is not genetic at all.
            </p>
            <p style={{ margin: 0 }}>
              That is the correct picture. Twin studies put heritability around 37%, which is high enough to matter and far below conditions like schizophrenia or height. Polygenic scores derived from current GWAS explain only a few percent of variance in
              liability — much less than the twin estimate, the "missing heritability" gap. They are useful for research on groups and close to useless for predicting one person, which is why no clinical use is recommended.
            </p>
          </Callout>
          <RefList ids={['sullivan2000', 'wray2018', 'howard2019']} />
        </>
      )}

      {view === 'gxe' && (
        <>
          <LineChart
            series={[
              { name: 'Low genetic liability (−1.5 SD)', points: grid.map((g) => [g.adversity, g.lowPrs] as [number, number]), color: 'var(--blue)', dash: '6 4' },
              { name: 'High genetic liability (+1.5 SD)', points: grid.map((g) => [g.adversity, g.highPrs] as [number, number]), color: 'var(--accent)', width: 2.4 },
            ]}
            xLabel="Childhood adversity (ACE-like count)"
            yLabel="Lifetime risk (%)"
            alt="Risk against adversity at low and high genetic liability. With interaction enabled the lines diverge; with it disabled they stay parallel."
            height={260}
          />
          <Readout
            items={[
              { label: 'Interaction', value: p.interaction ? 'enabled' : 'disabled (additive)' },
              { label: 'Risk gap at no adversity', value: `${(grid[0].highPrs - grid[0].lowPrs).toFixed(1)} points` },
              { label: 'Risk gap at maximum adversity', value: `${(grid[grid.length - 1].highPrs - grid[grid.length - 1].lowPrs).toFixed(1)} points` },
            ]}
          />
          <Callout tone="violet" title="The most instructive failure in psychiatric genetics">
            <p>
              Toggle the interaction switch and watch the lines. When interaction is on, genetic liability barely matters in a benign environment and matters a great deal in a harsh one. That shape — a fan, not two parallel lines — is exactly what Caspi and
              colleagues reported in 2003 for the serotonin transporter promoter polymorphism (5-HTTLPR): the short allele predicted depression only among people who had experienced stressful life events.
            </p>
            <p>
              It became one of the most cited findings in psychiatry, taught as settled, and it did not survive. Border and colleagues tested 5-HTTLPR and 17 other candidate genes in samples of hundreds of thousands and found no support for the main effects or
              the interactions, including under the specific analytic choices of the original reports. The candidate-gene era's results largely did not replicate: the samples were far too small for effects of the size that actually exist.
            </p>
            <p style={{ margin: 0 }}>
              So is there no gene–environment interaction? That is not the conclusion either. Polygenic-score-by-adversity interactions are still studied, with mixed results, and the question is live. What is settled is that no single common variant
              interacts with stress strongly enough to be found in a sample of a few hundred people — and that a plausible mechanism plus a significant p-value in a small study is not evidence of much.
            </p>
          </Callout>
          <RefList ids={['caspi2003', 'border2019', 'kendler1999', 'nanni2012']} />
        </>
      )}

      {view === 'gwas' && (
        <>
          <SyntheticFlag what="Simulated association statistics, not real GWAS results" />
          <ScatterChart
            groups={[
              { name: 'Null variants', points: gwas.filter((v) => !v.real).map((v) => ({ x: v.chromosome + v.position, y: v.logP })), symbol: 'circle' },
              { name: 'Genome-wide significant', points: gwas.filter((v) => v.real).map((v) => ({ x: v.chromosome + v.position, y: v.logP })), symbol: 'triangle', color: 'var(--accent)' },
            ]}
            xLabel="Chromosome"
            yLabel="−log₁₀(p)"
            alt={`Manhattan-style plot for a simulated sample of ${sampleSize.toLocaleString()}, showing ${hits} genome-wide significant associations.`}
            threshold={{ y: 7.3, label: 'p = 5 × 10⁻⁸' }}
            height={300}
          />
          <Readout
            items={[
              { label: 'Simulated sample size', value: sampleSize.toLocaleString() },
              { label: 'Significant associations', value: String(hits), tone: hits === 0 ? 'bad' : 'ok' },
              { label: 'Largest odds ratio among hits', value: maxOr.toFixed(3) },
              { label: 'Variance each hit explains', value: '< 0.1%' },
            ]}
          />
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th>Year</th>
                  <th className="num">Sample size</th>
                  <th className="num">Loci found</th>
                  <th>What happened</th>
                </tr>
              </thead>
              <tbody>
                {GWAS_MILESTONES.map((m) => (
                  <tr key={m.year}>
                    <td>{m.year}</td>
                    <td className="num">{m.n.toLocaleString()}</td>
                    <td className="num">{m.hits}</td>
                    <td className="small muted">{m.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Callout title="Nothing changed except the sample size">
            <p>
              Set the slider to 18,759 — the size of an early Psychiatric Genomics Consortium analysis — and you get nothing. Not because the genetics were not there, but because the effects are tiny: odds ratios of about 1.02 to 1.05 per allele. At that effect
              size you need hundreds of thousands of people before anything crosses the genome-wide significance line, and the line is strict (5 × 10⁻⁸) precisely because a million tests are being run.
            </p>
            <p style={{ margin: 0 }}>
              Push the slider upward and the hits appear: 44, then 102, then hundreds. The biology did not change between 2013 and 2025; the statistical power did. This is also why the candidate-gene literature was doomed from the start — it was looking for
              effects a hundred times larger than the ones that exist.
            </p>
          </Callout>
          <RefList ids={['wray2018', 'howard2019', 'adams2025']} />
        </>
      )}

      {view === 'epigenetics' && (
        <>
          <BarChart
            categories={['Promoter methylation', 'GR expression', 'Stress response magnitude']}
            groups={[{ name: 'Modelled value (relative)', values: [meth.methylation, meth.grExpression, meth.stressResponse] }]}
            yLabel="Relative units"
            alt={`Modelled methylation, glucocorticoid receptor expression and stress response at the current caregiving and reversal settings.`}
            height={240}
          />
          <Readout
            items={[
              { label: 'Promoter methylation', value: `${(meth.methylation * 100).toFixed(0)}%`, tone: meth.methylation > 0.5 ? 'warn' : 'ok' },
              { label: 'GR expression', value: meth.grExpression.toFixed(2) },
              { label: 'Stress response', value: meth.stressResponse.toFixed(2), tone: meth.stressResponse > 1.4 ? 'warn' : 'ok' },
              { label: 'Reversal applied', value: `${(reversal * 100).toFixed(0)}%` },
            ]}
          />
          <Callout tone="violet" title="A mechanism for how experience becomes biology — in rats">
            <p>
              Weaver and colleagues showed that rat pups receiving less licking and grooming developed more methylation at a glucocorticoid receptor promoter in the hippocampus, expressed less receptor, and mounted larger stress responses as adults. Then they
              did the part that makes it a mechanism rather than a correlation: a histone deacetylase inhibitor given in adulthood reversed the methylation, the expression and the behaviour. Move the reversal slider and watch all three move together.
            </p>
            <p>
              McGowan and colleagues later reported the same promoter pattern in post-mortem hippocampus from suicide decedents with a history of childhood abuse, compared with controls. That is a striking parallel and it is also a small post-mortem
              case-control study, cross-sectional by necessity, in tissue collected after death.
            </p>
            <p style={{ margin: 0 }}>
              Be careful about what transfers. The rat work is causal, in rats, at one promoter. The human work is correlational. Most human epigenetic studies measure blood rather than brain, and the relationship between methylation in blood and in neurons is
              inconsistent and site-specific. "Childhood adversity gets written into the epigenome and causes adult depression" is a hypothesis with strong animal mechanism behind it, not an established human finding.
            </p>
          </Callout>
          <RefList ids={['weaver2004', 'mcgowan2009', 'heim2001', 'felitti1998']} />
        </>
      )}

      <ModelCard
        variables={[
          'Polygenic score, assumed heritability, childhood adversity, recent events and protective factors',
          'Whether genetic and environmental liability are allowed to interact',
          'GWAS sample size; early-caregiving quality and reversal in the methylation model',
        ]}
        assumptions={[
          'A liability-threshold model: an unobserved continuous liability, normally distributed, with diagnosis above a threshold set to a 20% lifetime prevalence.',
          'Genetic liability scales as the polygenic score times the square root of heritability — the standard decomposition, which assumes additive effects and no gene–environment correlation.',
          'The interaction term is a simple product, chosen to illustrate the shape of a G×E effect rather than to estimate its size.',
          'The simulated GWAS draws null variants from a uniform p-value distribution with no linkage disequilibrium, no population structure and no real genomic coordinates.',
          'The methylation model reproduces the direction and reversibility reported in rodents; the numbers are illustrative, not measured percentages.',
        ]}
        modelled={[
          'Nothing here is fitted to genotype data. Risks are produced by a formula from the parameters you set.',
          'Variant labels and positions are synthetic. They are not rsIDs and correspond to no real locus.',
          'The relationship between polygenic score and risk in this model is smoother and stronger than any real polygenic score achieves.',
        ]}
        notInferable={[
          'Any individual risk of depression, from a polygenic score or anything else',
          'That a particular gene or variant causes depression',
          'That epigenetic changes seen in rodents operate the same way in people',
        ]}
        refs={['sullivan2000', 'wray2018', 'border2019', 'weaver2004']}
      />
    </LabFrame>
  )
}
