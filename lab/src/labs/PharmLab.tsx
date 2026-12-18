import { useMemo, useState } from 'react'
import { DRUG_PK, PK_BY_ID, TRIAL_OUTCOMES, occupancyCurve, simulatePk, steadyStateOccupancy, taperSchedule, type TaperKind } from '../sim/pharm'
import { BarChart, LineChart } from '../ui/charts'
import { Callout, ModelCard, Readout, RefList, Segmented, Slider, Toggle } from '../ui/primitives'
import { LabFrame, useLabTasks } from './LabFrame'
import type { LabProps } from './registry'

type View = 'pk' | 'occupancy' | 'taper' | 'trials'

export function PharmLab({ preset, tasks }: LabProps) {
  const [view, setView] = useState<View>((preset as View) || 'pk')
  const lab = useLabTasks('pharm', tasks)

  const [drugId, setDrugId] = useState('citalopram')
  const [dose, setDose] = useState(20)
  const [missedDose, setMissedDose] = useState(false)
  const [compareId, setCompareId] = useState('fluoxetine')
  const [taperKind, setTaperKind] = useState<TaperKind>('linear')
  const [taperSteps, setTaperSteps] = useState(6)

  const drug = PK_BY_ID[drugId]
  const other = PK_BY_ID[compareId]

  const doses = useMemo(() => {
    const out: { hour: number; mg: number }[] = []
    for (let day = 0; day < 14; day++) {
      if (missedDose && day >= 8 && day <= 10) continue
      out.push({ hour: day * 24 + 8, mg: dose })
    }
    return out
  }, [dose, missedDose])

  const pk = useMemo(() => simulatePk(drug, doses, 336, 0.5), [drug, doses])
  const pkOther = useMemo(() => simulatePk(other, doses, 336, 0.5), [other, doses])

  const curve = useMemo(() => occupancyCurve(drug), [drug])
  const ss = steadyStateOccupancy(drug, dose)
  const taper = useMemo(() => taperSchedule(drug, dose, taperSteps, taperKind), [drug, dose, taperSteps, taperKind])
  const worstDrop = Math.max(...taper.map((t) => t.dropPoints))

  return (
    <LabFrame
      title="Pharmacology laboratory"
      subtitle="Dose, blood level and target occupancy for nine agents — and the non-linear relationship between them that explains most of what is confusing about these drugs."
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
            { value: 'pk', label: 'Blood levels' },
            { value: 'occupancy', label: 'Dose and occupancy' },
            { value: 'taper', label: 'Stopping' },
            { value: 'trials', label: 'Trial outcomes' },
          ]}
        />
      }
      controls={
        view === 'trials' ? (
          <>
            <h4>About this view</h4>
            <p className="tiny muted">
              Eight headline results from trials in the research database. Each bar is a real published number. Putting them on one axis is a deliberate mistake, and the point of the exercise is to be able to say why.
            </p>
            {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
          </>
        ) : (
          <>
            <h4>Drug</h4>
            <select value={drugId} onChange={(e) => (setDrugId(e.currentTarget.value), setDose(PK_BY_ID[e.currentTarget.value].usualDose), lab.complete('pick-drug'))} aria-label="Drug">
              {DRUG_PK.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.klass})
                </option>
              ))}
            </select>
            <Slider label="Daily dose" value={dose} min={drug.doseRange[0]} max={drug.doseRange[1]} step={Math.max(1, Math.round(drug.doseRange[1] / 40))} onChange={(v) => (setDose(v), lab.complete('dose'))} format={(v) => `${v} mg`} />

            {view === 'pk' && (
              <>
                <h4>Compare with</h4>
                <select value={compareId} onChange={(e) => (setCompareId(e.currentTarget.value), lab.complete('compare'))} aria-label="Comparison drug">
                  {DRUG_PK.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <Toggle label="Miss three days of doses" checked={missedDose} onChange={(v) => (setMissedDose(v), lab.complete('missed'))} hint="Watch which drug's level collapses and which barely moves" />
              </>
            )}

            {view === 'taper' && (
              <>
                <h4>Taper shape</h4>
                <Segmented
                  value={taperKind}
                  onChange={(v) => {
                    setTaperKind(v)
                    lab.complete('taper-' + v)
                  }}
                  options={[
                    { value: 'linear', label: 'Linear' },
                    { value: 'halving', label: 'Halving' },
                    { value: 'hyperbolic', label: 'Hyperbolic' },
                  ]}
                />
                <Slider label="Number of steps" value={taperSteps} min={2} max={16} step={1} onChange={setTaperSteps} format={(v) => String(v)} />
              </>
            )}
            {lab.node && <div style={{ marginTop: 18 }}>{lab.node}</div>}
          </>
        )
      }
      foot="A one-compartment pharmacokinetic model with population-average parameters. Real blood levels vary several-fold between people at the same dose, largely through CYP2D6 and CYP2C19 metabolism."
    >
      <Callout tone="rose" title="This lab cannot be used to choose or adjust a medication">
        <p style={{ margin: 0 }}>
          It models average pharmacokinetics to teach why these drugs behave as they do. It contains no information about any individual, does not model side effects, interactions, or response, and must not be used to plan a dose, a switch or a withdrawal.
          Those are clinical decisions that require a qualified prescriber who knows the person.
        </p>
      </Callout>

      {view === 'pk' && (
        <>
          <LineChart
            series={[
              { name: `${drug.name} ${dose} mg`, points: pk.filter((_, i) => i % 2 === 0).map((s) => [s.hour / 24, s.plasma] as [number, number]), color: 'var(--accent)', width: 2 },
              { name: `${other.name} ${dose} mg`, points: pkOther.filter((_, i) => i % 2 === 0).map((s) => [s.hour / 24, s.plasma] as [number, number]), color: 'var(--violet)', dash: '6 4' },
            ]}
            xLabel="Day"
            yLabel="Plasma level (dose-equivalent mg)"
            alt={`Plasma levels over two weeks of daily dosing for ${drug.name} and ${other.name}${missedDose ? ', with three doses missed on days 9 to 11' : ''}.`}
            height={250}
            bands={missedDose ? [{ from: 8, to: 11, label: 'doses missed' }] : undefined}
          />
          <Readout
            items={[
              { label: `${drug.name} half-life`, value: `${drug.halfLifeH} h` },
              { label: 'Active metabolite', value: drug.metaboliteHalfLifeH ? `${drug.metaboliteHalfLifeH} h` : 'none modelled' },
              { label: 'Time to steady state (≈5 half-lives)', value: `${((5 * drug.halfLifeH) / 24).toFixed(1)} days` },
              { label: `${other.name} half-life`, value: `${other.halfLifeH} h` },
              { label: 'Steady-state occupancy at this dose', value: `${(ss * 100).toFixed(0)}%` },
            ]}
          />
          <Callout title="Half-life decides almost everything practical about these drugs">
            <p>
              Set the comparison to fluoxetine against paroxetine and miss three days. Fluoxetine's level barely dips: the parent drug has a half-life of days and its active metabolite norfluoxetine lasts a week or more, so it tapers itself. Paroxetine's level
              falls off a cliff, which is why it has the worst reputation for discontinuation symptoms and why missed doses are noticed.
            </p>
            <p style={{ margin: 0 }}>
              The same number explains the delay before steady state. Nothing reaches a stable level before roughly five half-lives, so a dose change is not fully expressed for days to weeks. That is a separate delay from the weeks-long delay in clinical
              response — and confusing the two is one reason the simple "it takes six weeks to fill up the serotonin" story survives.
            </p>
          </Callout>
          <RefList ids={[...drug.refs]} />
        </>
      )}

      {view === 'occupancy' && (
        <>
          <LineChart
            series={[{ name: `${drug.name}: transporter occupancy`, points: curve, color: 'var(--accent)', width: 2.4 }]}
            xLabel="Daily dose (mg)"
            yLabel="Target occupancy (%)"
            yDomain={[0, 100]}
            alt={`Occupancy against dose for ${drug.name}: the curve rises steeply at low doses and flattens well before the top of the licensed range.`}
            markers={[{ x: dose, label: `${dose} mg` }]}
            hLines={[{ y: 80, label: '≈80%, the level reached at usual clinical doses', color: 'var(--ok)' }]}
            legend={false}
            height={260}
          />
          <Readout
            items={[
              { label: 'Dose', value: `${dose} mg` },
              { label: 'Modelled occupancy', value: `${(ss * 100).toFixed(0)}%`, tone: ss > 0.75 ? 'ok' : 'warn' },
              { label: 'Dose for 50% occupancy', value: `${drug.ec50Mg.toFixed(1)} mg` },
              { label: 'Usual dose', value: `${drug.usualDose} mg` },
              { label: 'Licensed maximum', value: `${drug.doseRange[1]} mg` },
            ]}
          />
          <p className="small">
            <b>Target:</b> {drug.targets}. {drug.notes}
          </p>
          <Callout tone="violet" title="Why 'more mg' so often does nothing">
            <p>
              The curve is hyperbolic, not straight. For most SSRIs the minimum effective dose already produces around 80% serotonin transporter occupancy — Meyer and colleagues established this with PET imaging. Doubling the dose from there moves occupancy by
              a handful of percentage points, because there is almost nothing left to occupy.
            </p>
            <p style={{ margin: 0 }}>
              This is a strong argument against routinely pushing SSRI doses upward, and the dose–response meta-analyses broadly agree: benefit plateaus at or near the low end of the licensed range while side effects keep climbing. It is also the single fact
              that makes sense of the withdrawal problem, which is the next view.
            </p>
          </Callout>
          <RefList ids={['meyer2004', 'henssler2024', ...drug.refs]} />
        </>
      )}

      {view === 'taper' && (
        <>
          <div className="split">
            <LineChart
              series={[
                { name: 'Dose', points: taper.map((t) => [t.step, (t.mg / Math.max(1, dose)) * 100] as [number, number]), color: 'var(--violet)', dash: '6 4' },
                { name: 'Occupancy', points: taper.map((t) => [t.step, t.occupancy * 100] as [number, number]), color: 'var(--accent)', width: 2.4 },
              ]}
              xLabel="Taper step"
              yLabel="% of starting value"
              yDomain={[0, 105]}
              alt={`A ${taperKind} taper in ${taperSteps} steps: dose as a percentage of the start, against modelled occupancy.`}
              height={250}
            />
            <BarChart
              categories={taper.slice(1).map((t) => `Step ${t.step}`)}
              groups={[{ name: 'Occupancy lost at this step (percentage points)', values: taper.slice(1).map((t) => Number(t.dropPoints.toFixed(1))), color: 'var(--rose)' }]}
              yLabel="Percentage points"
              alt={`Occupancy lost at each step of a ${taperKind} taper. The largest single drop is ${worstDrop.toFixed(1)} percentage points.`}
              height={250}
            />
          </div>
          <Readout
            items={[
              { label: 'Taper shape', value: taperKind },
              { label: 'Steps', value: String(taperSteps) },
              { label: 'Largest single occupancy drop', value: `${worstDrop.toFixed(1)} points`, tone: worstDrop > 25 ? 'bad' : worstDrop > 12 ? 'warn' : 'ok' },
              { label: 'Final step, from', value: `${taper[taper.length - 2]?.mg ?? 0} mg to 0` },
            ]}
          />
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th>Step</th>
                  <th className="num">Dose (mg)</th>
                  <th className="num">Occupancy</th>
                  <th className="num">Lost at this step</th>
                </tr>
              </thead>
              <tbody>
                {taper.map((t) => (
                  <tr key={t.step}>
                    <td>{t.step}</td>
                    <td className="num">{t.mg}</td>
                    <td className="num">{(t.occupancy * 100).toFixed(1)}%</td>
                    <td className="num">{t.step === 0 ? '—' : `${t.dropPoints.toFixed(1)} pts`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Callout tone="warn" title="The last few milligrams are the biggest step">
            <p>
              Run a linear taper and look at the red bars. Each step cuts the same number of milligrams, and the early steps barely move occupancy at all — then the final step, from a small dose to nothing, drops it by a huge margin. The drug is doing the most
              per milligram exactly where the usual advice says the taper is nearly over.
            </p>
            <p>
              Now switch to hyperbolic. The steps become equal in <em>occupancy</em> rather than in milligrams, which means they get smaller and smaller in dose terms. Horowitz and Taylor made this argument from the PET occupancy data, and it changed practice:
              recent guidance, including NICE, now recommends slow, proportional reductions, often needing doses smaller than the available tablets.
            </p>
            <p style={{ margin: 0 }}>
              What this does not settle is how common severe withdrawal is. Estimates vary widely with how it is measured, and a systematic review distinguishing withdrawal from relapse found lower incidence figures than the most-cited reviews. The shape of the
              curve is solid pharmacology; the epidemiology of withdrawal is still contested.
            </p>
          </Callout>
          <RefList ids={['horowitz2019', 'meyer2004', 'henssler2024']} />
        </>
      )}

      {view === 'trials' && (
        <>
          <BarChart
            categories={TRIAL_OUTCOMES.map((t) => t.label)}
            groups={[
              { name: 'Active arm', values: TRIAL_OUTCOMES.map((t) => t.rate * 100) },
              { name: 'Comparator arm', values: TRIAL_OUTCOMES.map((t) => t.comparatorRate * 100), color: 'var(--muted)' },
            ]}
            yLabel="Rate (%)"
            alt="Headline response or remission rates from eight trials, each next to its comparator arm. The rates are not comparable with one another."
            horizontal
            height={420}
          />
          <div className="stack">
            {TRIAL_OUTCOMES.map((t) => (
              <div className="panel" key={t.id}>
                <div className="panel-head">
                  <h4 style={{ margin: 0 }}>{t.label}</h4>
                  <span className="tiny muted">n = {t.n.toLocaleString()}</span>
                </div>
                <div className="panel-body stack">
                  <p className="small" style={{ margin: 0 }}>
                    <b>
                      {t.arm}: {(t.rate * 100).toFixed(0)}%
                    </b>
                    {t.comparator !== '—' && <> vs {t.comparator}: {(t.comparatorRate * 100).toFixed(0)}%</>} · {t.measure}
                  </p>
                  <p className="small" style={{ margin: 0 }}>
                    <b>Why you cannot read this off the chart:</b> {t.caveat}
                  </p>
                  <RefList ids={[...t.refs]} title="Source" />
                </div>
              </div>
            ))}
          </div>
          <Callout tone="rose" title="The chart above is a trap, and reading it correctly is the exercise">
            <p>
              Every number is accurately transcribed from a published trial. The chart is still close to meaningless as a ranking, because the bars measure different things: response versus remission, three weeks versus ten, sham-controlled versus
              active-controlled versus uncontrolled, treatment-resistant populations versus first-line ones, blinded versus visibly unblinded.
            </p>
            <p style={{ margin: 0 }}>
              Notice what happens with comparators. Esketamine's 69% looks enormous until you see that placebo spray plus a new oral antidepressant achieved 52%. Psilocybin's 37% was against a 1 mg comparator that most participants could tell apart from the
              active dose. The DBS trial's 20% was barely above sham. The honest summary of a trial is almost always the <em>difference</em> between arms in <em>that</em> trial — and even that only transfers to people like the ones enrolled.
            </p>
          </Callout>
          <RefList ids={['cipriani2018', 'stone2022', 'kirsch2008', 'fournier2010']} />
        </>
      )}

      <ModelCard
        variables={['Drug, daily dose, dosing schedule and missed doses', 'Taper shape and number of steps']}
        assumptions={[
          'A one-compartment model with first-order absorption and elimination, using population-average half-lives from the product literature.',
          'Occupancy follows a Hill curve fitted to published PET occupancy estimates, mainly for serotonin transporter binding. Occupancy for agents acting at several targets is simplified to their primary one.',
          'Plasma level is expressed in dose-equivalent units so it can be fed to the occupancy curve: it is not a concentration in ng/mL.',
          'No pharmacogenomic variation, no drug interactions, no age or hepatic adjustment, no protein binding.',
        ]}
        modelled={[
          'Occupancy is a real measurable quantity; the link between occupancy and clinical benefit is not a simple one and is not modelled here at all.',
          'The lab shows no simulated symptom response to any drug, deliberately: no model can predict who will respond.',
          'Taper curves show pharmacology, not symptoms. Whether a given step produces withdrawal symptoms is not predicted.',
        ]}
        notInferable={[
          'A dose, a schedule or a taper for any person',
          'Which drug is better than which',
          'Whether stopping is advisable, or how fast it can safely be done',
        ]}
        refs={['meyer2004', 'horowitz2019', 'cipriani2018', 'henssler2024']}
      />
    </LabFrame>
  )
}
