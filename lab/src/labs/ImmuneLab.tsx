import { useMemo, useState } from 'react'
import { DEFAULT_IMMUNE, challengeTimeCourse, crpCategory, solveImmune, type ImmuneParams } from '../sim/immune'
import { BarChart, LineChart } from '../ui/charts'
import { Callout, ModelCard, Readout, RefList, Segmented, Slider, SyntheticFlag } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

export function ImmuneLab({ preset, tasks }: LabProps) {
  const [p, setP] = useState<ImmuneParams>({ ...DEFAULT_IMMUNE })
  const [view, setView] = useState<'state' | 'challenge' | 'subgroup'>((preset as 'state') || 'state')
  const lab = useLabTasks('immune', tasks)
  const s = useMemo(() => solveImmune(p), [p])
  const course = useMemo(() => challengeTimeCourse({ ...p, challenge: Math.max(1.5, p.challenge) }), [p])
  const cat = crpCategory(s.crp)

  // Subgroup comparison: the same whole-group mean can come from very different mixtures.
  const subgroups = useMemo(() => {
    const inflamed = solveImmune({ ...DEFAULT_IMMUNE, challenge: 1.6, adiposity: 1.5 })
    const notInflamed = solveImmune({ ...DEFAULT_IMMUNE, challenge: 0, adiposity: 0.4 })
    const control = solveImmune({ ...DEFAULT_IMMUNE, challenge: 0, adiposity: 0.6 })
    return { inflamed, notInflamed, control }
  }, [])

  return (
    <LabFrame
      title="Neuroimmune laboratory"
      subtitle="Follow an immune signal from the periphery to neurotransmitter metabolism, and see why it matters for only a subgroup."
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
            { value: 'state', label: 'Signalling cascade' },
            { value: 'challenge', label: 'Immune challenge' },
            { value: 'subgroup', label: 'Who is inflamed?' },
          ]}
        />
      }
      controls={
        <>
          <h4>Peripheral drivers</h4>
          <Slider
            label="Immune challenge"
            value={p.challenge}
            min={0}
            max={3}
            step={0.1}
            onChange={(v) => {
              setP({ ...p, challenge: v })
              if (v > 2) lab.complete('challenge')
            }}
            format={(v) => (v === 0 ? 'none' : v < 1 ? 'mild' : v < 2 ? 'moderate' : 'cytokine therapy level')}
          />
          <Slider label="Adiposity" value={p.adiposity} min={0} max={2} step={0.05} onChange={(v) => setP({ ...p, adiposity: v })} format={(v) => `${(v * 100).toFixed(0)}%`} hint="Adipose tissue secretes IL-6: the main confounder in CRP studies" />
          <Slider label="Chronic psychological stress" value={p.stress} min={0} max={2} step={0.05} onChange={(v) => setP({ ...p, stress: v })} format={(v) => `${(v * 100).toFixed(0)}%`} />

          <h4>Brain interface</h4>
          <Slider label="Blood–brain barrier permeability" value={p.bbb} min={0.5} max={2} step={0.05} onChange={(v) => setP({ ...p, bbb: v })} format={(v) => `${(v * 100).toFixed(0)}%`} />
          <Slider label="Microglial priming" value={p.microgliaPriming} min={0} max={2} step={0.05} onChange={(v) => setP({ ...p, microgliaPriming: v })} format={(v) => `${(v * 100).toFixed(0)}%`} hint="Primed microglia react more strongly to the same signal" />

          <h4>Tryptophan metabolism</h4>
          <Slider label="IDO activity" value={p.ido} min={0} max={2} step={0.05} onChange={(v) => setP({ ...p, ido: v })} format={(v) => `${(v * 100).toFixed(0)}%`} hint="Diverts tryptophan from serotonin to kynurenine" />
          <Slider
            label="Neuroprotective branch (kynurenic acid)"
            value={p.kynurenicShunt}
            min={0}
            max={1}
            step={0.05}
            onChange={(v) => {
              setP({ ...p, kynurenicShunt: v })
              lab.complete('branch')
            }}
            format={(v) => `${(v * 100).toFixed(0)}% of flux`}
          />

          <h4>Treatment</h4>
          <Slider
            label="Anti-inflammatory treatment"
            value={p.antiInflammatory}
            min={0}
            max={1}
            step={0.05}
            onChange={(v) => {
              setP({ ...p, antiInflammatory: v })
              if (v > 0.5) lab.complete('treatment')
            }}
            format={(v) => `${(v * 100).toFixed(0)}% cytokine suppression`}
          />

          <button className="btn small ghost" style={{ marginTop: 10 }} onClick={() => setP({ ...DEFAULT_IMMUNE })}>
            Reset
          </button>
          {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
        </>
      }
      foot="Cytokine and CRP values are on an illustrative scale loosely anchored to clinical reference ranges. Symptom indices are a teaching device, not a measurement."
    >
      {view === 'state' && (
        <>
          <Readout
            items={[
              { label: 'IL-6', value: s.il6.toFixed(2) + ' pg/mL' },
              { label: 'TNF-α', value: s.tnf.toFixed(2) + ' pg/mL' },
              { label: 'CRP', value: s.crp.toFixed(2) + ' mg/L', tone: cat.tone },
              { label: 'Central signal', value: s.centralSignal.toFixed(2) },
              { label: 'Microglial activation', value: s.microglia.toFixed(2), tone: s.microglia > 1 ? 'warn' : undefined },
            ]}
          />
          <p className="small muted" style={{ margin: 0 }}>
            CRP category: <b style={{ color: cat.tone === 'bad' ? 'var(--bad)' : cat.tone === 'warn' ? 'var(--amber)' : 'var(--ok)' }}>{cat.label}</b>. In meta-analysis, roughly a quarter of people with depression are above 3 mg/L.
          </p>

          <BarChart
            categories={['Tryptophan to serotonin', 'Kynurenine total', 'Kynurenic acid', 'Quinolinic acid']}
            groups={[{ name: 'Relative flux', values: [s.serotoninPrecursor * 10, s.kynurenine, s.kynurenic, s.quinolinic], color: 'var(--accent)' }]}
            yLabel="Relative amount (a.u.)"
            alt={`Tryptophan metabolism: serotonin precursor availability ${(s.serotoninPrecursor * 10).toFixed(2)}, kynurenine ${s.kynurenine.toFixed(2)}, kynurenic acid ${s.kynurenic.toFixed(2)}, quinolinic acid ${s.quinolinic.toFixed(2)}.`}
            height={210}
          />

          <div className="grid g2">
            <div className="card tight">
              <h4 style={{ fontSize: 14 }}>Downstream consequences in the model</h4>
              <Readout
                items={[
                  { label: 'Tryptophan diverted', value: (s.tryptophanDiversion * 100).toFixed(0) + '%' },
                  { label: 'Serotonin precursor', value: (s.serotoninPrecursor * 100).toFixed(0) + '%', tone: s.serotoninPrecursor < 0.6 ? 'warn' : undefined },
                  { label: 'NMDA balance', value: (s.nmdaBalance > 0 ? '+' : '') + s.nmdaBalance.toFixed(2), tone: s.nmdaBalance > 0.2 ? 'bad' : undefined },
                ]}
              />
            </div>
            <div className="card tight">
              <h4 style={{ fontSize: 14 }}>
                Illustrative symptom profile <SyntheticFlag what="modelled" />
              </h4>
              <BarChart
                categories={['Fatigue', 'Anhedonia', 'Slowing', 'Low mood']}
                groups={[{ name: 'Index', values: [s.symptoms.fatigue, s.symptoms.anhedonia, s.symptoms.slowing, s.symptoms.mood], color: 'var(--rose)' }]}
                yLabel="0–1"
                yDomain={[0, 1]}
                alt={`Modelled symptom indices: fatigue ${s.symptoms.fatigue.toFixed(2)}, anhedonia ${s.symptoms.anhedonia.toFixed(2)}, slowing ${s.symptoms.slowing.toFixed(2)}, low mood ${s.symptoms.mood.toFixed(2)}.`}
                height={180}
              />
            </div>
          </div>

          <Callout tone="violet" title="Notice which symptoms move">
            <p style={{ margin: 0 }}>
              As you raise the challenge, fatigue, anhedonia and psychomotor slowing rise faster than low mood. That asymmetry is deliberate and it matches the literature: inflammation is most consistently associated with this "sickness behaviour" cluster rather than
              with sadness or guilt. It is also why some researchers argue that inflammation-related depression may be a distinct presentation needing different treatment.
            </p>
          </Callout>

          {p.adiposity > 1.2 && p.challenge < 0.3 && (
            <Callout tone="warn" title="The confound, visible">
              <p style={{ margin: 0 }}>
                You now have a raised CRP with no immune challenge at all: adiposity alone did it. This is the single biggest problem in interpreting inflammation studies in depression. Depression is associated with higher BMI, higher BMI raises IL-6 and CRP, and so
                an association between CRP and depression can appear without any direct immune-to-brain effect. Studies that adjust for BMI usually find smaller effects, and the adjustment is itself imperfect.
              </p>
            </Callout>
          )}
        </>
      )}

      {view === 'challenge' && (
        <>
          <LineChart
            series={[
              { name: 'IL-6', points: course.map((c) => [c.day, c.il6 / 6]), color: 'var(--amber)' },
              { name: 'CRP', points: course.map((c) => [c.day, c.crp / 12]), color: 'var(--blue)', dash: '5 4' },
              { name: 'Fatigue / sickness behaviour', points: course.map((c) => [c.day, c.fatigue]), color: 'var(--accent)' },
              { name: 'Depressed mood', points: course.map((c) => [c.day, c.mood]), color: 'var(--rose)', width: 2.4 },
            ]}
            xLabel="Days after immune challenge"
            yLabel="Normalised level"
            alt="After an immune challenge, IL-6 rises first, CRP follows, fatigue appears early, and depressed mood develops later."
            height={260}
            yDomain={[0, 1]}
          />
          <Callout title="Two timescales, two symptom sets">
            <p>
              Cytokines rise within hours. Sickness behaviour, fatigue, loss of appetite and social withdrawal follow almost immediately: this is an adaptive conserved response to infection, not a disorder. Depressed mood, when it appears, develops over weeks.
            </p>
            <p style={{ margin: 0 }}>
              The clearest human evidence comes from interferon-α treatment for melanoma. In a randomised trial, 45% of patients given placebo developed major depression during treatment, compared with 11% of those pretreated with paroxetine. That is an
              interventional design: immune activation preceded the depression, and an antidepressant prevented it. It is some of the strongest causal evidence in the whole inflammation literature, and it comes from a very specific population given a very large
              immune stimulus.
            </p>
          </Callout>
          <RefList ids={['musselman2001', 'miller2016', 'felger2013']} />
        </>
      )}

      {view === 'subgroup' && (
        <>
          <BarChart
            categories={['CRP (mg/L)', 'IL-6 (pg/mL)', 'Anhedonia index ×5', 'Fatigue index ×5']}
            groups={[
              { name: 'Inflamed subgroup (~25%)', values: [subgroups.inflamed.crp, subgroups.inflamed.il6, subgroups.inflamed.symptoms.anhedonia * 5, subgroups.inflamed.symptoms.fatigue * 5], color: 'var(--rose)' },
              { name: 'Non-inflamed depression (~75%)', values: [subgroups.notInflamed.crp, subgroups.notInflamed.il6, subgroups.notInflamed.symptoms.anhedonia * 5, subgroups.notInflamed.symptoms.fatigue * 5], color: 'var(--blue)' },
              { name: 'No depression', values: [subgroups.control.crp, subgroups.control.il6, subgroups.control.symptoms.anhedonia * 5, subgroups.control.symptoms.fatigue * 5], color: 'var(--muted)' },
            ]}
            yLabel="Value"
            alt="Comparison of inflammatory markers and symptom indices between an inflamed depression subgroup, a non-inflamed depression subgroup, and people without depression."
            height={250}
          />
          <Callout tone="rose" title="Why the average misleads, and why it matters for treatment">
            <p>
              If about a quarter of people with depression have meaningfully raised inflammation and three quarters do not, then averaging across everyone dilutes the effect roughly fourfold. A real, large effect in a subgroup appears as a small effect in the group.
              That is one reason effect sizes in this literature are modest.
            </p>
            <p>
              It also has a direct clinical consequence. In the infliximab trial for treatment-resistant depression, the drug did not beat placebo overall. But in patients with baseline CRP above 5 mg/L it did, and in those with low CRP the placebo arm actually did
              better. Averaging the two groups together produced "no effect", which is almost the opposite of the truth for both of them.
            </p>
            <p style={{ margin: 0 }}>
              This is the strongest single argument for biomarker-stratified trials, and it is why Module 10 spends so long on what a biomarker must do before it can be used that way.
            </p>
          </Callout>
          <RefList ids={['osimo2019', 'raison2013', 'lamers2013', 'kohlerforsberg2019', 'setiawan2015']} />
        </>
      )}

      <ModelCard
        variables={['Immune challenge, adiposity and chronic stress', 'Blood–brain barrier permeability and microglial priming', 'IDO activity and the kynurenine branch ratio', 'Anti-inflammatory treatment strength']}
        assumptions={[
          'The model is algebraic (steady state) rather than dynamic, except in the challenge view, where simple exponential kinetics are imposed.',
          'Cytokines are collapsed into a single "central signal" reaching the brain, ignoring the distinct vagal, transporter, leaky-region and cell-trafficking routes.',
          'CRP is generated from IL-6 with an exponential relationship plus an adiposity term, reproducing the direction and skew of real data but not its values.',
        ]}
        modelled={[
          'The mapping from metabolites to symptom indices is invented for teaching. No equation of this kind exists in the literature.',
          'The 25% / 75% split between inflamed and non-inflamed depression is taken from CRP meta-analysis and applied here as a fixed assumption.',
        ]}
        notInferable={[
          'Whether any individual\'s depression involves inflammation',
          'Whether anti-inflammatory treatment would help any individual',
          'That inflammation causes depression: the strongest causal evidence is from interferon therapy and is specific to that context',
        ]}
        refs={['miller2016', 'dowlati2010', 'osimo2019', 'savitz2020', 'felger2013']}
      />
    </LabFrame>
  )
}
