import type { Lesson } from '../types'

const REVIEWED = '2026-12-16'

/** Modules 12–15: medication, neuromodulation, psychotherapy, frontier. */
export const TREATMENT_LESSONS: Lesson[] = [
  {
    id: 'antidepressant-efficacy',
    module: 12,
    title: 'Do antidepressants work? The argument, properly stated',
    summary: 'They outperform placebo. The average difference is small. Both of those are true, and the disagreement is about what follows from them.',
    minutes: 28,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'State what the major efficacy analyses found and where they agree',
      'Explain the difference between an average effect and an individual effect',
      'Describe publication bias and what correcting for it changed',
      'Explain why response-rate differences and mean differences can seem to conflict',
    ],
    lecture: [
      {
        kind: 'claim',
        claim: {
          text: 'All 21 antidepressants examined in the largest network meta-analysis were more effective than placebo for acute treatment of major depression in adults.',
          evidence: 'established',
          source: 'human-interventional',
          refs: ['cipriani2018'],
        },
      },
      {
        kind: 'claim',
        claim: {
          text: 'The average drug–placebo difference is around 2 points on the Hamilton scale, below conventional thresholds for a clinically noticeable difference.',
          evidence: 'established',
          source: 'human-interventional',
          refs: ['kirsch2008', 'cipriani2018'],
        },
      },
      {
        kind: 'p',
        html: 'Both statements are correct, drawn from overlapping evidence, and the apparent conflict between them is the whole debate. Cipriani and colleagues pooled 522 trials with over 116,000 participants; odds ratios against placebo ranged from about 1.37 to 2.13. Kirsch and colleagues, using data including unpublished FDA submissions, found the mean difference small and larger in more severe depression — mostly because placebo response was lower there, not because drug response was higher.',
      },
      {
        kind: 'figure',
        figure: 'drug-placebo',
        caption: 'Where the ≈ 2-point difference sits, and two very different distributions that would both produce it.',
      },
      {
        kind: 'hypotheses',
        items: [
          {
            name: 'The average is the effect: antidepressants are barely better than placebo',
            idea: 'A 2-point mean difference is not clinically meaningful; the apparent benefit is largely expectancy plus unblinding from side effects.',
            support: 'Mean differences fall below clinical-significance thresholds; active placebos narrow the gap; blinding is imperfect because side effects are noticeable.',
            against: 'Means can hide heterogeneity; response and remission rate differences translate into substantial numbers needed to treat; the effect is consistent across hundreds of trials.',
            evidence: 'controversial',
          },
          {
            name: 'The average hides a subgroup with a large benefit',
            idea: 'A minority respond substantially and the rest not at all, so the mean understates what happens to responders.',
            support: 'Clinically familiar pattern; some individual-participant analyses suggest heterogeneity of response.',
            against: 'Stone and colleagues analysed individual participant data from FDA trials and found the distribution of improvement consistent with a small benefit for most, not a large benefit for a few; separating true heterogeneity from measurement noise requires repeated crossover designs that are rarely done.',
            evidence: 'controversial',
          },
          {
            name: 'The measurement is the problem',
            idea: 'The Hamilton scale is insensitive to the changes that matter, so a small score difference understates the clinical difference.',
            support: 'Item weighting is uneven; symptom-level analyses show differential response; functional outcomes are rarely measured.',
            against: 'Equally consistent with the effect genuinely being small; this argument is not independently testable with existing trial data.',
            evidence: 'hypothesis',
          },
        ],
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'Stone and colleagues, 2022 — the analysis that moved the argument on',
        html: 'Using individual participant data from 232 placebo-controlled FDA trials, they examined the distribution of symptom change rather than the means. They found a small group with a large drug-specific response, a larger group with a minimal one, and concluded the overall pattern was dominated by a modest benefit broadly distributed rather than a dramatic benefit concentrated in responders. That undercuts the convenient assumption that the average conceals a strong signal for the right patients.',
      },
      {
        kind: 'p',
        html: 'Publication bias is a settled part of this story. Turner and colleagues (2008) showed that nearly all FDA-registered trials with positive results were published, while most with negative results either were not published or were published in a way that presented a negative outcome as positive. Correcting for this reduced the apparent effect size substantially. The modern analyses incorporate unpublished data for exactly this reason.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'How can a mean difference of 2 points coexist with response rates of 50% versus 38%? Because dichotomising a continuous outcome at a threshold amplifies small shifts in distribution. Shifting the whole distribution slightly leftward moves everyone near the threshold across it. This is a statistical artefact of dichotomisation, not extra information — which means response-rate differences should not be read as independent confirmation of a mean difference.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'What the number needed to treat means here',
        html: 'With response rates around 50% versus 38%, the NNT is roughly 8: eight people treated for one additional responder attributable to the drug. That is unimpressive next to many treatments in general medicine and entirely ordinary next to many others. Whether it justifies treatment depends on the alternative, the severity, the side-effect burden and the person\'s preferences — which is a clinical judgement, not a fact extractable from the meta-analysis.',
      },
      {
        kind: 'p',
        html: 'STAR*D deserves a mention as the largest pragmatic study of sequential treatment. It reported a cumulative remission rate of around 67% across four treatment steps, a figure that circulated widely. Pigott and colleagues\' protocol-faithful reanalysis reported a substantially lower figure, arguing that the original analysis included patients and outcome measures that the protocol excluded. It had no placebo arm, so it tells you about outcomes under sequential treatment, not about drug efficacy.',
      },
    ],
    experiment: {
      lab: 'pharm',
      preset: 'trials',
      intro:
        'Look at the trial comparison chart. Every number is accurately transcribed and the chart is still close to meaningless as a ranking. Work out for each pair why the two bars cannot be compared.',
      tasks: [
        { id: 'view-trials', text: 'Read the caveat attached to each trial' },
        { id: 'view-occupancy', text: 'Switch to the occupancy view and find the dose at which the curve flattens' },
      ],
    },
    checks: ['eff-c1', 'eff-c2'],
    practical: {
      scenario:
        'A simulated patient asks: "I read that antidepressants do not work better than placebo. I have been taking one for three months and I think it has helped. Was I imagining it?"',
      questions: ['eff-p1', 'eff-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Antidepressants outperform placebo in the largest analyses; the average difference is around 2 Hamilton points.',
      'Publication bias inflated the apparent effect, and correcting for it reduced it substantially.',
      'Individual-participant analysis suggests a modest broadly distributed benefit rather than a large benefit in a few.',
      'Response-rate differences are an artefact of dichotomisation, not independent evidence.',
      'Whether the benefit justifies treatment is a clinical judgement that the meta-analysis cannot settle.',
    ],
    refs: ['cipriani2018', 'kirsch2008', 'turner2008', 'fournier2010', 'stone2022', 'taylor2006', 'rush2006', 'pigott2023'],
    quiz: ['eff-q1', 'eff-q2', 'eff-q3', 'eff-q4', 'eff-q5'],
    concepts: ['efficacy', 'publication-bias', 'effect-size', 'number-needed-to-treat'],
  },

  {
    id: 'practical-pharmacology',
    module: 12,
    title: 'Occupancy, onset, switching and stopping',
    summary: 'What follows from the pharmacology: why more milligrams usually does nothing, why onset takes weeks, and why the last few milligrams are the hardest part of coming off.',
    minutes: 24,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Explain the hyperbolic relationship between dose and transporter occupancy',
      'Give the competing explanations for delayed onset',
      'Explain why hyperbolic tapering follows from the occupancy curve',
      'Distinguish withdrawal from relapse',
    ],
    lecture: [
      {
        kind: 'claim',
        claim: {
          text: 'Standard SSRI doses already produce approximately 80% serotonin transporter occupancy; higher doses add little occupancy.',
          evidence: 'established',
          source: 'human-interventional',
          refs: ['meyer2004'],
        },
      },
      {
        kind: 'p',
        html: 'Meyer and colleagues measured this directly with PET. The dose–occupancy relationship is hyperbolic: it rises steeply at low doses and flattens well below the top of the licensed range. Doubling a standard dose moves occupancy by a few percentage points while roughly doubling exposure to side effects — which is why dose–response analyses find benefit plateauing near the low end of the licensed range.',
      },
      {
        kind: 'figure',
        figure: 'occupancy-curve',
        caption: 'Why doubling a dose adds little transporter occupancy, and the gap between the chemical change and the clinical one.',
      },
      {
        kind: 'levels',
        title: 'Why onset takes weeks',
        levels: {
          intuitive:
            'The chemical change happens in hours. The clinical change takes weeks. Something slow must sit between them, and there are several candidates.',
          scientific:
            'Three explanations are current. Autoreceptor desensitisation: acute reuptake blockade activates 5-HT1A autoreceptors and suppresses raphe firing, which recovers over one to three weeks. Plasticity: chronic treatment increases BDNF-TrkB and downstream signalling, with structural change taking weeks. Cognitive-neuropsychological: emotional processing shifts within hours, and mood follows as the person re-learns from a changed stream of experience over weeks.',
          advanced:
            'These make distinguishable predictions. The autoreceptor account predicts that pindolol, a 5-HT1A antagonist, should accelerate response — trials have been inconsistent. The plasticity account predicts that the environment during treatment should matter, supported mainly in rodents. The cognitive account predicts that early processing change should forecast later clinical response, which has some support. Ketamine refutes any account that treats a multi-week delay as inherent, since it acts in hours; a complete explanation now needs a fast route and a slow route.',
        },
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'This lesson is not a dosing guide',
        html: 'The pharmacology here is general and population-average. Metabolism varies several-fold between individuals through CYP2D6 and CYP2C19, interactions are common, and dose, switching and stopping decisions require a prescriber who knows the person. The simulations exist to explain why the drugs behave as they do, not to plan anyone\'s treatment.',
      },
      {
        kind: 'p',
        html: 'Stopping follows directly from the occupancy curve. Reducing by equal milligram steps produces accelerating occupancy drops, because the curve is steepest at the bottom: the final step from a small dose to zero removes more occupancy than all the preceding steps combined. Horowitz and Taylor argued from this that tapering should be hyperbolic — equal steps in occupancy, which means geometrically shrinking steps in dose, often requiring doses below the smallest available tablet.',
      },
    ],
    deepDive: [
      {
        kind: 'table',
        head: ['Feature', 'Withdrawal', 'Relapse'],
        rows: [
          ['Timing', 'Within days of a reduction, often hours for short half-life drugs', 'Typically weeks to months later'],
          ['Character', 'Often includes dizziness, electric-shock sensations, nausea, sweating — symptoms not typical of depression', 'Resembles the original episode'],
          ['Response to reinstatement', 'Resolves within hours to a day', 'Takes weeks, as at initial treatment'],
          ['Relationship to half-life', 'Strongly dependent — worst with paroxetine and venlafaxine, minimal with fluoxetine', 'Not related to half-life'],
        ],
        caption: 'The distinction is clinically important and frequently missed, because withdrawal misread as relapse leads to indefinite continuation.',
      },
      {
        kind: 'callout',
        title: 'What is contested here',
        html: 'The shape of the occupancy curve is settled pharmacology. How common severe or protracted withdrawal is remains contested: estimates vary from a small minority to around half, depending heavily on definition, ascertainment and whether relapse is distinguished. Henssler and colleagues\' systematic review, which attempted that distinction, produced lower incidence estimates than the most widely cited reviews. Both the pharmacological argument for slow tapering and the uncertainty about frequency are part of the honest picture.',
      },
      {
        kind: 'p',
        html: 'On switching and augmentation: the evidence base is thin relative to how often these decisions are made. STAR*D found diminishing remission rates at each successive step. Augmentation with lithium, atypical antipsychotics or thyroid hormone has randomised support of varying quality; adverse-effect burden rises with each addition, and the comparison between switching and augmenting has rarely been made directly in adequately powered trials.',
      },
    ],
    experiment: {
      lab: 'pharm',
      preset: 'taper',
      intro:
        'Run a linear taper and look at the occupancy lost at each step. Then switch to hyperbolic and watch the step sizes change shape. Then go to the blood-level view, compare fluoxetine with paroxetine, and miss three doses.',
      tasks: [
        { id: 'taper-linear', text: 'Run a linear taper and find the largest single occupancy drop' },
        { id: 'taper-hyperbolic', text: 'Run a hyperbolic taper and compare' },
        { id: 'missed', text: 'In the blood-level view, miss three doses and compare two drugs' },
      ],
    },
    checks: ['prac-c1', 'prac-c2'],
    keyPoints: [
      'Dose and occupancy are related hyperbolically; standard doses already achieve about 80% occupancy.',
      'Three explanations for delayed onset are current, and ketamine shows the delay is not inherent.',
      'Linear tapering produces accelerating occupancy drops; hyperbolic tapering equalises them.',
      'Withdrawal and relapse differ in timing, character, response to reinstatement and dependence on half-life.',
      'How common severe withdrawal is remains genuinely contested.',
    ],
    refs: ['meyer2004', 'harmer2009', 'horowitz2019', 'henssler2024', 'rush2006', 'geddes2003', 'lewis2021'],
    quiz: ['prac-q1', 'prac-q2', 'prac-q3', 'prac-q4'],
    concepts: ['occupancy', 'onset-delay', 'tapering', 'withdrawal'],
  },

  {
    id: 'stimulation-principles',
    module: 13,
    title: 'Stimulation: fields, depth and targets',
    summary: 'What a coil actually does to tissue, why depth and focality trade off, and how the TMS target stopped being a spot on the scalp and became a node in a network.',
    minutes: 24,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Explain how TMS induces current in cortex and what it depolarises',
      'Explain the depth–focality trade-off and why it is unavoidable',
      'Describe how target selection has changed and why',
      'Distinguish approved from investigational modalities',
    ],
    lecture: [
      {
        kind: 'levels',
        title: 'What the coil does',
        levels: {
          intuitive:
            'A rapidly changing magnetic field passes through the skull unimpeded and induces an electric current in the tissue beneath it, strong enough to make neurons fire. Repeated over weeks, something about the circuit changes.',
          scientific:
            'A brief high-current pulse through the coil generates a magnetic field that induces an electric field in conductive tissue by Faraday induction. The induced field preferentially depolarises axons oriented along it, particularly at bends and terminations, so interneurons and horizontal fibres are affected before pyramidal somata. Effects spread trans-synaptically through connected regions.',
          advanced:
            'Field strength falls approximately exponentially with distance from the coil, and the rate of decay depends on coil geometry. A figure-of-eight coil is focal with rapid decay; H-coils reach deeper with a much larger stimulated volume. The trade-off is a consequence of electromagnetism rather than engineering: any field configuration that reaches deeper structures from outside the head necessarily deposits more energy in superficial tissue en route. Theta-burst protocols borrow patterns from hippocampal plasticity research, where bursts at theta frequency induce LTP efficiently; whether prefrontal cortex responds like motor cortex to those patterns is assumed rather than demonstrated.',
        },
      },
      {
        kind: 'figure',
        figure: 'stimulation-depth',
        caption: 'The depth–focality trade-off, how a shallow coil reaches a deep target through a network, and what the THREE-D trial did and did not show.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'Intermittent theta burst stimulation is non-inferior to 10 Hz rTMS, with response rates near 49% versus 47% in a randomised non-inferiority trial.',
          evidence: 'established',
          source: 'human-interventional',
          refs: ['blumberger2018'],
        },
      },
      {
        kind: 'p',
        html: 'The THREE-D trial randomised 414 patients and established iTBS as clinically equivalent, which matters practically because a session takes about three minutes rather than thirty-seven. Note what the trial does not show: with no sham arm, it demonstrates equivalence between two active treatments, not efficacy over placebo. That comes from the earlier sham-controlled literature, including the pivotal trial that narrowly missed its primary endpoint and was supported by secondary analyses.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'The targeting insight',
        html: 'Fox and colleagues found that dlPFC sites associated with better outcomes were those most strongly anticorrelated with the subgenual cingulate at rest. On that account the coil is not treating the cortex under it; it is using an accessible node to influence an inaccessible one. The SAINT/SNT protocol applied this with individualised connectivity-based targeting and ten sessions a day for five days, reporting high remission rates in a small sham-controlled trial that awaits wider replication.',
      },
    ],
    deepDive: [
      {
        kind: 'table',
        head: ['Modality', 'Depth', 'Focality', 'Status for depression'],
        rows: [
          ['Figure-of-eight rTMS / iTBS', '≈ 2–3 cm', 'High', 'Approved; established'],
          ['Deep TMS (H-coil)', '≈ 3–4 cm', 'Low', 'Approved; larger volume stimulated'],
          ['tDCS', 'Superficial, subthreshold', 'Low', 'Beat placebo but failed non-inferiority against escitalopram; not approved in most jurisdictions'],
          ['tACS', 'Superficial, subthreshold', 'Low', 'Investigational'],
          ['ECT', 'Whole brain', 'None', 'Approved; most effective treatment for severe depression'],
          ['DBS', 'Any depth, at the electrode', 'Very high', 'Investigational for depression; approved for other indications'],
          ['VNS', 'Indirect, via brainstem afferents', 'None', 'Approved for treatment-resistant depression in some jurisdictions; slow onset'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Approval is not the same as evidence strength',
        html: 'A modality can be cleared on modest evidence, and an investigational one can have encouraging early data. The two should be tracked separately. tDCS is a good example of the asymmetry: it has randomised evidence of benefit against placebo and is not approved in most places, while some approved devices rest on trials with mixed primary outcomes.',
      },
    ],
    experiment: {
      lab: 'stimulation',
      preset: 'tms',
      intro:
        'Move the coil away from the intended target and watch the field at the target fall. Then compare modalities on depth and focality, and look at what the trade-off costs in each direction.',
      tasks: [
        { id: 'offset', text: 'Move the coil off target and read the field at the target' },
        { id: 'accelerated', text: 'Build an accelerated protocol with multiple sessions per day' },
        { id: 'pick-modality', text: 'Compare at least three modalities on depth and focality' },
      ],
    },
    checks: ['stim-c1', 'stim-c2'],
    keyPoints: [
      'TMS induces current by Faraday induction and depolarises axons, not somata, in the first instance.',
      'Depth and focality trade off as a matter of physics, not engineering.',
      'iTBS is non-inferior to 10 Hz rTMS and far quicker.',
      'Target selection has shifted from scalp landmarks to connectivity-based individualisation.',
      'Regulatory approval and evidence strength are different things and should be read separately.',
    ],
    refs: ['oreardon2007', 'blumberger2018', 'huang2005', 'fox2012', 'cole2022', 'brunoni2017'],
    quiz: ['stim-q1', 'stim-q2', 'stim-q3'],
    concepts: ['tms', 'depth-focality', 'targeting', 'approval-vs-evidence'],
  },

  {
    id: 'ect-dbs',
    module: 13,
    title: 'ECT and DBS: the most effective treatment and the most disappointing',
    summary: 'One is the oldest treatment in psychiatry and still the most effective. The other produced the field\'s most striking open-label results and its most instructive randomised failures.',
    minutes: 22,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'State the efficacy evidence for ECT and its cognitive effects',
      'Explain what modern ECT practice actually involves',
      'Summarise the DBS trial record and the open-label/randomised discrepancy',
      'Explain why that discrepancy is methodologically interesting rather than merely disappointing',
    ],
    lecture: [
      {
        kind: 'claim',
        claim: {
          text: 'ECT is more effective than sham ECT and more effective than pharmacotherapy for depression.',
          evidence: 'established',
          source: 'human-interventional',
          refs: ['ectreview2003'],
        },
      },
      {
        kind: 'p',
        html: 'The UK ECT Review Group\'s systematic review established this, and the conclusion has held. ECT remains the treatment of choice for depression with psychotic features, for catatonia, and where food and fluid refusal or acute suicidal risk makes waiting unsafe. Its mechanism is not understood: proposals include seizure-induced neuroplasticity, anticonvulsant effects on subsequent seizure threshold, neuroendocrine effects and increased neurogenesis, none established in humans.',
      },
      {
        kind: 'table',
        head: ['Belief about ECT', 'Reality of modern practice'],
        rows: [
          ['Convulsions', 'General anaesthesia plus a muscle relaxant; visible movement is minimal'],
          ['Sine-wave current', 'Brief or ultrabrief pulse waveforms, which reduce cognitive effects'],
          ['Always bilateral', 'Right unilateral placement where possible: fewer cognitive effects, sometimes slower response'],
          ['Permanent memory destruction', 'Retrograde autobiographical memory loss around the treatment period is real and sometimes persistent; anterograde effects typically resolve over weeks'],
          ['A last resort only', 'Usually used after other treatments, but indicated first-line in specific presentations'],
        ],
      },
      {
        kind: 'callout',
        title: 'The cognitive effects are real and should not be minimised',
        html: 'Patient reports of persistent autobiographical memory loss have sometimes been dismissed, which was wrong. The balance of benefit and cognitive cost is genuinely difficult and is the central consideration in the decision. Presenting ECT either as barbaric or as cost-free both misrepresent it.',
      },
      {
        kind: 'p',
        html: 'Deep brain stimulation has the opposite profile: an elegant rationale, striking early results and negative randomised trials. Mayberg and colleagues reported sustained response in four of six patients with subcallosal cingulate stimulation in 2005. The randomised sham-controlled BROADEN trial was stopped early for futility at six months — response rates around 20% active versus 17% sham. Ventral capsule/ventral striatum trials have also been negative or inconclusive.',
      },
      {
        kind: 'figure',
        figure: 'ect-dbs',
        caption: 'How the DBS response rate changed once a sham control was added, set against the ECT evidence and its central trade-off.',
      },
      {
        kind: 'hypotheses',
        items: [
          {
            name: 'The open-label results were placebo and natural history',
            idea: 'Dramatic improvement after an invasive, high-expectation procedure, in a fluctuating condition, without controls.',
            support: 'Randomised sham-controlled trials did not confirm; open-label effects of invasive procedures are historically large.',
            against: 'Long-term open follow-up shows improvement sustained over years, which is unusual for placebo; some patients deteriorate reliably when stimulation is interrupted.',
            evidence: 'controversial',
          },
          {
            name: 'The effect is real and six months is too short',
            idea: 'Benefit accrues over a longer period than the trial endpoint allowed.',
            support: 'Open-label extension data show continued improvement; some response trajectories in the trial were still rising at termination.',
            against: 'Unblinded extension data cannot distinguish treatment from time; no randomised trial has yet tested a longer endpoint adequately.',
            evidence: 'emerging',
          },
          {
            name: 'The effect is real in a subgroup nobody can identify in advance',
            idea: 'Only some patients, or only some electrode positions relative to specific tracts, produce benefit.',
            support: 'Tractography-based targeting of specific white-matter bundles has been associated with better outcomes; closed-loop case work suggests individualised biomarkers may matter.',
            against: 'Post hoc; the number of patients is small; this hypothesis is easy to generate and hard to test.',
            evidence: 'preliminary',
          },
        ],
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Scangos and colleagues reported a single case of closed-loop stimulation: a biomarker of the patient\'s depressive state was identified from intracranial recordings, and stimulation was delivered only when that signature appeared. The result was striking and it is one person. Alagapan and colleagues have since worked on identifying stimulation-response biomarkers in cingulate circuits. This line is genuinely promising and genuinely preliminary, and the distinction matters because invasive neurosurgery is being discussed.',
      },
      {
        kind: 'callout',
        tone: 'rose',
        title: 'Why the DBS story is worth studying carefully',
        html: 'It is the clearest demonstration in psychiatry that a mechanistically elegant, strongly supported-by-imaging, open-label-successful intervention can fail when properly controlled. Everyone involved was competent and acting in good faith. If you want one case study in why randomised sham control is not bureaucratic obstruction, this is it.',
      },
    ],
    experiment: {
      lab: 'stimulation',
      preset: 'dbs',
      intro:
        'Compare the three candidate DBS targets, each with its rationale and its trial record. Then look at how the modelled activation volume changes with amplitude — and note that the lab deliberately shows no simulated clinical outcome.',
      tasks: [
        { id: 'dbs-target', text: 'Read the evidence attached to each candidate target' },
        { id: 'dbs-amp', text: 'Vary amplitude and observe the modelled activation extent' },
      ],
    },
    checks: ['ect-c1', 'ect-c2'],
    practical: {
      scenario:
        'A simulated case series of 8 patients receiving an experimental brain stimulation treatment reports 6 responders at 6 months, with before-and-after imaging showing normalisation of a connectivity measure. The authors conclude the treatment is effective and propose wider use.',
      questions: ['ect-p1', 'ect-p2'],
      synthetic: true,
    },
    keyPoints: [
      'ECT is more effective than sham and than pharmacotherapy, and remains first choice in specific severe presentations.',
      'Its cognitive effects are real, concern autobiographical memory around the treatment period, and should not be minimised.',
      'DBS for depression produced striking open-label results and negative randomised trials.',
      'Long-term open improvement and six-month randomised failure are both real; reconciling them is the current problem.',
      'DBS for depression is investigational, not an approved treatment.',
    ],
    refs: ['ectreview2003', 'mayberg2005', 'holtzheimer2017', 'scangos2021', 'alagapan2023', 'rush2005', 'aaronson2017'],
    quiz: ['ect-q1', 'ect-q2', 'ect-q3'],
    concepts: ['ect', 'dbs', 'open-label-bias', 'sham-control'],
  },

  {
    id: 'psychotherapies',
    module: 14,
    title: 'Psychotherapies: what works, and the methodological headache',
    summary: 'They work, they work about equally well, and the trials are harder to run honestly than drug trials. All three facts need holding at once.',
    minutes: 24,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Describe the main modalities and what each targets',
      'State the comparative efficacy evidence',
      'Explain the specific risk-of-bias problems in psychotherapy trials',
      'Describe relapse prevention and where psychotherapy has its clearest advantage',
    ],
    lecture: [
      {
        kind: 'table',
        head: ['Modality', 'What it targets', 'Evidence'],
        rows: [
          ['Cognitive behavioural therapy', 'Appraisals, beliefs and the behaviours they license', 'The largest trial literature; effective against control conditions; comparable to medication'],
          ['Behavioural activation', 'Activity, reinforcement and avoidance, without working on beliefs', 'Comparable to CBT in meta-analysis, and comparable to medication in more severe depression in one major trial'],
          ['Interpersonal therapy', 'Role transitions, disputes, grief and interpersonal deficits', 'Effective; comparable to CBT'],
          ['Psychodynamic therapy', 'Recurrent relational patterns and unconscious conflict', 'Short-term forms non-inferior to CBT in a randomised trial'],
          ['Mindfulness-based cognitive therapy', 'Relating to thoughts as events rather than facts; relapse prevention', 'Reduces relapse compared with usual care; comparable to maintenance antidepressants in some analyses'],
          ['Acceptance and commitment therapy', 'Psychological flexibility and values-based action', 'Effective against controls; not clearly superior to CBT'],
        ],
      },
      {
        kind: 'figure',
        figure: 'therapy-map',
        caption: 'Each therapy names a different target; the outcomes are broadly similar, which is why common factors remain a live explanation.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'The main psychotherapies for depression produce broadly similar outcomes.',
          evidence: 'strong',
          source: 'human-interventional',
          refs: ['cuijpers2020', 'ekers2014', 'driessen2015'],
        },
      },
      {
        kind: 'p',
        html: 'This is the "dodo bird verdict" — everyone has won and all must have prizes. Two readings compete. Either the active ingredient is something common to all of them (a credible rationale, a structured relationship, systematic attention, the expectation of improvement), or each works through its own distinct mechanism to a similar endpoint. The equivalence finding alone cannot distinguish these, and component studies have tended to support the first more than the second.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Why psychotherapy trials are harder than drug trials',
        html: 'Participants always know which arm they are in. Therapist allegiance predicts outcome: trials run by advocates of a modality tend to favour it. Control conditions are weak — waitlist controls make the comparison look much better than active controls do, and waitlist can be actively harmful by inducing a hold on help-seeking. Outcome raters are frequently unblinded. And publication bias is at least as bad as in pharmacology. Cuijpers and colleagues have repeatedly shown that effect sizes fall substantially when analyses are restricted to low-risk-of-bias trials.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'The clearest advantage psychotherapy has is in relapse prevention. The effect of a drug ends when the drug is stopped; the effect of therapy appears to persist, plausibly because skills remain. Kuyken and colleagues\' individual-patient-data meta-analysis found MBCT reduced relapse compared with usual care, with greater benefit in those with more childhood adversity, and comparable outcomes to maintenance antidepressants.',
      },
      {
        kind: 'callout',
        title: 'Combination treatment',
        html: 'Combining psychotherapy with medication outperforms either alone for moderate to severe depression in meta-analysis, with the advantage most apparent in chronic and severe presentations. If the plasticity-window account from Module 4 is right, there may be a mechanistic reason: the drug makes the brain more responsive to the experiences the therapy arranges. That is a hypothesis, and the clinical finding stands independently of it.',
      },
      {
        kind: 'p',
        html: 'Digital and guided self-help deserve honest treatment. Guided interventions — with some human contact — produce effects approaching those of face-to-face therapy. Unguided ones produce much smaller effects and high dropout. The distinction is consistent across meta-analyses and is routinely blurred by products marketed on the evidence for guided interventions while delivering unguided ones.',
      },
    ],
    experiment: {
      lab: 'cognition',
      preset: 'activation',
      intro:
        'Behavioural activation is the easiest modality to model honestly because its claim is concrete. Build a schedule, run it with and without scheduling, and see the mechanism the therapy depends on.',
      tasks: [
        { id: 'schedule', text: 'Build an activity schedule' },
        { id: 'scheduled', text: 'Compare scheduling on and off' },
        { id: 'avoidance', text: 'Vary the avoidance gradient and watch what survives' },
      ],
    },
    checks: ['psy-c1', 'psy-c2'],
    keyPoints: [
      'CBT, behavioural activation, IPT, psychodynamic therapy, MBCT and ACT all have randomised support and broadly similar outcomes.',
      'Equivalence is compatible with common factors or with distinct mechanisms; component studies favour common factors.',
      'Unblinding, therapist allegiance, weak controls and publication bias all inflate psychotherapy effect sizes.',
      'Relapse prevention is where psychotherapy has its clearest advantage.',
      'Guided digital interventions work substantially better than unguided ones.',
    ],
    refs: ['cuijpers2020', 'hofmann2012', 'dimidjian2006', 'ekers2014', 'cuijpers2011ipt', 'driessen2015', 'atjak2015', 'kuyken2016', 'goldberg2018'],
    quiz: ['psy-q1', 'psy-q2', 'psy-q3', 'psy-q4'],
    concepts: ['psychotherapy', 'common-factors', 'risk-of-bias', 'relapse-prevention'],
  },

  {
    id: 'psychedelics-frontier',
    module: 15,
    title: 'Psychedelics and the rest of the frontier',
    summary: 'The most hyped area in psychiatry, assessed on its actual evidence — plus the other things genuinely worth watching, and how to tell the difference.',
    minutes: 22,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'State what psilocybin trials have shown and what their comparators were',
      'Explain why blinding failure is particularly severe here',
      'Assess the mechanistic claims made for psychedelics',
      'Apply a consistent standard to any emerging treatment claim',
    ],
    lecture: [
      {
        kind: 'claim',
        claim: {
          text: 'A single 25 mg dose of psilocybin with psychological support reduced depression scores more than a 1 mg dose at three weeks in treatment-resistant depression.',
          evidence: 'emerging',
          source: 'human-interventional',
          refs: ['goodwin2022'],
        },
      },
      {
        kind: 'p',
        html: 'Goodwin and colleagues randomised 233 participants across three doses. The 25 mg arm had a response rate of about 37% at three weeks against 18% for the 1 mg comparator. The difference was no longer clearly significant at twelve weeks, and suicidal ideation and self-injurious behaviour were reported in all three arms.',
      },
      {
        kind: 'figure',
        figure: 'psilocybin-trial',
        caption: 'The largest psilocybin trial in numbers, and the three things the headline figure leaves out.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'The blinding problem here is not fixable by better design',
        html: 'Participants receiving 25 mg of psilocybin know. So do the therapists sitting with them for six hours. A 1 mg comparator is not an adequate blind, and neither is niacin. In a field where expectancy, therapeutic context and enthusiasm are known to produce large effects, and where participants are often recruited through channels that select for belief in the treatment, the measured effect includes an unknown and probably substantial expectancy component. This is a structural problem, not a criticism of any particular trial.',
      },
      {
        kind: 'p',
        html: 'Carhart-Harris and colleagues compared psilocybin with escitalopram and found no significant difference on the primary outcome — a result often reported as psilocybin matching an SSRI, which is not what a non-significant difference in a trial of that size establishes. The trial was not powered for non-inferiority and had no placebo arm.',
      },
      {
        kind: 'table',
        head: ['Mechanistic claim', 'Status'],
        rows: [
          ['Acts as a 5-HT2A receptor agonist', 'Established pharmacology'],
          ['Produces acute disruption of default mode network activity', 'Replicated imaging finding'],
          ['Promotes structural plasticity: dendritic spine growth', 'Demonstrated in rodents, including for non-hallucinogenic analogues'],
          ['The subjective experience is necessary for the benefit', 'Contested: non-hallucinogenic analogues produce antidepressant-like effects in rodents, but human evidence is absent'],
          ['Produces lasting personality or outlook change that mediates benefit', 'Hypothesis, based largely on self-report measures collected unblinded'],
        ],
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'The rest of the frontier, assessed on the same standard.',
      },
      {
        kind: 'list',
        items: [
          'Rapid-acting agents beyond ketamine: several NMDA-pathway and neuroplasticity-targeted compounds are in trials. The template is established and the specific agents are unproven.',
          'Anti-inflammatory and immunometabolic approaches: the strongest stratified-trial hypothesis in the field, resting on one 60-person trial that needs replication.',
          'Closed-loop neuromodulation: one spectacular case report and early biomarker work. Genuinely novel, genuinely preliminary, and involves neurosurgery.',
          'Computational psychiatry: useful for making theories precise and testable; has not yet produced a clinically applied result.',
          'Psilocybin for treatment-resistant depression: phase 3 programmes ongoing; the blinding problem will remain whatever they find.',
          'Anti-TNF, minocycline and statins as adjuncts: small positive signals, heterogeneous trials, no established indication.',
        ],
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'The standard to apply to anything new',
        html: 'Is there a randomised comparison with a credible control? Could participants tell which arm they were in? Is the primary outcome the one that was pre-registered? Has an independent group replicated it? Is the effect reported as a difference between arms rather than as change from baseline? Is the mechanistic story evidence or narrative? Most emerging-treatment coverage fails at least three of these, and applying them takes about a minute.',
      },
      {
        kind: 'p',
        html: 'A closing thought on precision psychiatry. It requires three things that do not currently exist: a reliable phenotype to predict, a measure upstream of it, and a treatment choice that depends on the measure. Progress on any one without the others changes nothing clinically. The most likely route is not a diagnostic biomarker but stratified trials — enrolling on a mechanism rather than a diagnosis, as the infliximab trial did — and that is a research-design problem as much as a discovery problem.',
      },
    ],
    experiment: {
      lab: 'pharm',
      preset: 'trials',
      intro:
        'Return to the trial comparison with everything you now know. For each trial, identify the comparator, whether blinding was plausible, and what the difference between arms actually was. The psilocybin and esketamine rows are the ones to look at hardest.',
      tasks: [{ id: 'view-trials', text: 'Identify the comparator and blinding problem for every trial listed' }],
    },
    checks: ['fro-c1', 'fro-c2'],
    practical: {
      scenario:
        'A simulated press release: "Breakthrough psychedelic therapy produces remission in 71% of patients with treatment-resistant depression in a new study. Researchers say it could transform psychiatry." The study was open-label, n = 24, with a primary outcome of change from baseline at week 2 and no control group.',
      questions: ['fro-p1', 'fro-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Psilocybin outperformed a 1 mg comparator at three weeks; the difference was not clearly maintained at twelve.',
      'Blinding failure in psychedelic trials is structural and not solvable by better comparator choice.',
      'The plasticity mechanism has rodent support, including for non-hallucinogenic analogues.',
      'Whether the subjective experience is necessary for benefit is an open and important question.',
      'Six questions — control, blinding, pre-registration, replication, between-arm difference, mechanism versus narrative — filter most emerging-treatment claims.',
    ],
    refs: ['carhartharris2021', 'goodwin2022', 'raison2023', 'erritzoe2023', 'anand2023', 'popova2019', 'scangos2021', 'kohlerforsberg2019'],
    quiz: ['fro-q1', 'fro-q2', 'fro-q3', 'fro-q4'],
    concepts: ['psychedelics', 'blinding', 'emerging-evidence', 'critical-appraisal'],
  },

  {
    id: 'putting-it-together',
    module: 15,
    title: 'Putting it together: how to read this field',
    summary: 'The final lesson. No single cause, overlapping mechanisms, subgroups that do not generalise, and a set of habits for reading anything new that appears after this course was written.',
    minutes: 20,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'State the main scientific distinctions this course has insisted on',
      'Integrate mechanisms across modules for a single presentation',
      'Apply the critical-appraisal checklist to an unfamiliar claim',
      'Describe what is genuinely unknown, as distinct from unsettled',
    ],
    lecture: [
      {
        kind: 'list',
        ordered: true,
        items: [
          'There is no single accepted cause. Not a chemical imbalance, not a damaged region, not a gene, not inflammation, not childhood adversity. Any account presenting one as the cause is wrong about the current state of knowledge.',
          'Different people have different contributors. One person\'s depression may be predominantly inflammatory and metabolic, another\'s predominantly stress-reactive, another\'s largely a response to circumstances that any person would find crushing.',
          'Mechanisms overlap and interact. Stress drives inflammation; inflammation diverts tryptophan; sleep loss disrupts the stress axis; inactivity worsens metabolism; rumination sustains all of it. Treating these as competing explanations is the error.',
          'A finding in a subgroup does not generalise to everyone with the diagnosis, and a null result in an unselected sample does not refute a subgroup effect.',
          'Correlation is not causation, and in this field it usually is not. Biological differences may be causes, consequences, compensations or confounds.',
          'Treatments that work do not tell you what went wrong. Aspirin and headaches.',
          'Response varies, and nobody can predict it. No biomarker, no scan, no genetic test currently selects a treatment.',
          'Most biomarkers are not clinically validated. Not one for depression is.',
        ],
      },
      {
        kind: 'figure',
        figure: 'interacting-mechanisms',
        caption: 'Mechanisms named across the course, drawn as one interacting system rather than competing explanations.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'What a good integrated account sounds like',
        html: 'For a person with hypersomnia, weight gain, fatigue, anhedonia, raised CRP and a BMI of 33: an immunometabolic contribution is plausible, inflammation may be reducing striatal dopamine signalling and producing the anhedonia and fatigue specifically, adiposity is both a cause and a consequence of the inflammatory state, inactivity is maintaining both, and none of this identifies a treatment because the stratified trials have not been done. That paragraph contains five mechanisms, three uncertainties and no overclaim, and it is the kind of reasoning this course is for.',
      },
      {
        kind: 'table',
        head: ['Question', 'Why it matters'],
        rows: [
          ['What kind of study is this?', 'Animal, human observational and human interventional support completely different conclusions'],
          ['How many participants?', 'Small samples in a small-effect field produce inflated and unstable estimates'],
          ['What was the comparison group?', 'Healthy controls flatter a marker; waitlist flatters a therapy; an active comparator does neither'],
          ['Could anyone tell which arm they were in?', 'Unblinded trials of anything with noticeable effects include expectancy'],
          ['Is the effect size reported?', 'A p-value without an effect size is uninterpretable'],
          ['Was it pre-registered, and is this the primary outcome?', 'Outcome switching is common and inflates apparent effects'],
          ['Has anyone independently replicated it?', 'A single striking result is a hypothesis'],
          ['Is the marker upstream or downstream?', 'A reliable consequence of being depressed is useless for prediction'],
        ],
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Finally, a list of what is genuinely unknown. Not contested — unknown. Why antidepressants take weeks to work. Whether depression is one condition or several. Whether the biological differences observed are causes or consequences. Why some people respond to one drug and not another with the same mechanism. Whether adult human hippocampal neurogenesis occurs. Whether the subjective experience of a psychedelic is necessary for its effect. What ECT does. Why sleep deprivation works, and why a nap undoes it.',
      },
      {
        kind: 'callout',
        title: 'The appropriate attitude',
        html: 'Not cynicism. The field has established a great deal: that the condition is heritable and polygenic, that inflammation can cause depressive symptoms in humans, that stress remodels neural architecture in animals, that several quite different treatments help, that insomnia predicts onset, that ECT works, and that most of what the public has been told about chemical imbalance is wrong. Those are real achievements. The honest position is to know which claims are which — which is exactly what the evidence grading in this course is for.',
      },
    ],
    checks: ['put-c1', 'put-c2'],
    practical: {
      scenario:
        'A simulated patient summary for integration: 41 years old, nine months of low mood following a redundancy; sleeps 5 hours with early waking; lost 7 kg; cannot concentrate; describes nothing as enjoyable; CRP 0.8 mg/L; BMI 22; morning cortisol at the upper end of the reference range; mother had recurrent depression; drinking has increased.',
      questions: ['put-p1', 'put-p2', 'put-p3'],
      synthetic: true,
    },
    keyPoints: [
      'No single cause; different contributors in different people; mechanisms overlap rather than compete.',
      'Subgroup findings do not generalise, and null results in unselected samples do not refute them.',
      'Treatment efficacy tells you nothing about aetiology.',
      'No biomarker is clinically validated for depression.',
      'Eight appraisal questions will correctly filter most claims you encounter.',
    ],
    refs: ['kotov2017', 'fried2015', 'milaneschi2019', 'raison2013', 'dinga2019', 'moncrieff2022', 'jauhar2023', 'cipriani2018'],
    quiz: ['put-q1', 'put-q2', 'put-q3', 'put-q4'],
    concepts: ['integration', 'critical-appraisal', 'evidence-grading', 'uncertainty'],
  },
]
