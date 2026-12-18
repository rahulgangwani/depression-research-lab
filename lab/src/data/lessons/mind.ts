import type { Lesson } from '../types'

const REVIEWED = '2026-12-16'

/** Modules 9–11: psychological mechanisms, biomarkers and detection, prevention. */
export const MIND_LESSONS: Lesson[] = [
  {
    id: 'cognitive-models',
    module: 9,
    title: 'Cognitive and behavioural models',
    summary: 'Beck\'s negative triad, rumination, avoidance and reinforcement — the mechanisms at the level where depression is lived, and the awkward question of which way the causation runs.',
    minutes: 24,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Describe Beck\'s cognitive model and the evidence for negative processing biases',
      'Explain rumination and what distinguishes brooding from reflection',
      'Describe the behavioural account of the activity–mood spiral',
      'Evaluate whether cognitive biases cause depression or follow from it',
    ],
    lecture: [
      {
        kind: 'p',
        html: 'Beck proposed that depression is maintained by negative beliefs about the self, the world and the future — the negative triad — operating through schemas that bias how information is attended to, interpreted and remembered. The model was formulated clinically and generated a treatment before it generated mechanistic evidence, which is unusual and consequential.',
      },
      {
        kind: 'figure',
        figure: 'cognitive-loop',
        caption: 'The negative triad biases what is noticed, how it is read and what is remembered; low mood then seems to confirm the beliefs.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'Depression is associated with biases in attention, interpretation and memory favouring negative material.',
          evidence: 'established',
          source: 'human-observational',
          refs: ['gotlib2010', 'disner2011'],
        },
      },
      {
        kind: 'table',
        head: ['Bias', 'How it is measured', 'What is found'],
        rows: [
          ['Attention', 'Dot-probe, eye-tracking, emotional Stroop', 'Sustained attention to negative stimuli and reduced attention to positive ones, with longer presentation times needed to see the effect than in anxiety'],
          ['Interpretation', 'Ambiguous scenario tasks, homophone tasks', 'Ambiguous information resolved negatively'],
          ['Memory', 'Free recall of word lists, autobiographical memory tasks', 'Better recall of negative material; overgeneral autobiographical memory, which predicts course'],
          ['Face processing', 'Emotion recognition tasks', 'Neutral faces misidentified as sad; a single SSRI dose reverses this within hours'],
        ],
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'The finding that reframed antidepressant action',
        html: 'Harmer and colleagues showed that a single dose of an SSRI shifts emotional processing toward positive stimuli within hours, in both patients and healthy volunteers, long before any mood change. Their cognitive neuropsychological model proposes that the drug changes the input stream, and mood follows as the person gradually re-learns from different experience. This predicts the therapeutic delay without needing a deficiency — and it makes a testable prediction that early processing change should forecast later clinical response.',
      },
      {
        kind: 'levels',
        title: 'Rumination',
        levels: {
          intuitive:
            'Going over the same thoughts about why you feel bad and what it means about you. It feels like problem-solving and it is not: it makes the mood worse and produces no decisions.',
          scientific:
            'Nolen-Hoeksema\'s response-styles theory defines rumination as repetitive, passive focus on symptoms of distress and their causes and consequences. It prospectively predicts the onset, severity and duration of depressive episodes, and accounts for part of the sex difference in prevalence.',
          advanced:
            'Factor analyses of the Ruminative Responses Scale separate brooding ("why do I always react this way") from reflective pondering ("I analyse recent events to understand why I am depressed"), and the predictive relationship with depression attaches largely to brooding. Watkins\' work adds a cross-cutting distinction between abstract-evaluative and concrete-experiential processing modes, with experimental inductions showing that only the abstract mode maintains low mood. This is the rationale for concreteness training, and it explains why "stop thinking about it" is poor advice while "what is the next specific action" is better.',
        },
      },
      {
        kind: 'p',
        html: 'The behavioural account runs in parallel and is simpler. Lewinsohn proposed that depression follows a reduction in response-contingent positive reinforcement. Low mood reduces activity; reduced activity reduces contact with reinforcement; reduced reinforcement lowers mood. Avoidance, which brings short-term relief, maintains the loop by removing the experiences that would correct it.',
      },
    ],
    deepDive: [
      {
        kind: 'hypotheses',
        items: [
          {
            name: 'Cognitive biases cause depression',
            idea: 'Dysfunctional schemas are a vulnerability that, activated by stress, produce the episode.',
            support: 'Biases predict later episodes in some prospective studies; cognitive therapy that targets them works; experimental bias modification produces small mood effects.',
            against: 'Many biases normalise with recovery, implying they are state-dependent; cognitive bias modification trials have been mostly disappointing at clinical scale.',
            evidence: 'emerging',
          },
          {
            name: 'Cognitive biases are consequences of low mood',
            idea: 'Mood induction produces the same biases in never-depressed people, so the biases may be downstream.',
            support: 'Experimental mood induction reproduces attention and memory biases; most biases remit with the episode.',
            against: 'Does not explain prospective prediction in remitted individuals under challenge, or the familial aggregation of biases.',
            evidence: 'emerging',
          },
          {
            name: 'Both, in a loop',
            idea: 'Biases and mood maintain each other; neither has temporal priority in general, though either can start an episode.',
            support: 'Fits the network view of symptoms; accounts for prospective and state-dependence findings simultaneously.',
            against: 'Difficult to falsify, and loop models are hard to estimate from the data usually collected.',
            evidence: 'emerging',
          },
        ],
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Cognitive therapy works; its proposed mechanism is less certain',
        html: 'The treatment evidence is strong. The mechanistic evidence is weaker than the treatment\'s popularity implies: component analyses have found behavioural activation alone performs comparably to full cognitive therapy, mediation studies often fail to show that belief change precedes symptom change, and some of the sudden-gains literature suggests improvement can precede the cognitive work. A therapy can work for reasons other than the ones its manual gives.',
      },
    ],
    experiment: {
      lab: 'cognition',
      preset: 'rumination',
      intro:
        'Run the rumination loop with no strategy and watch it feed itself, then compare interruption strategies. Then move to the behavioural activation view and try to raise mood with activity selection alone, before turning scheduling on.',
      tasks: [
        { id: 'brooding', text: 'Run the loop at high and low brooding tendency' },
        { id: 'strategy', text: 'Compare at least two interruption strategies' },
        { id: 'scheduled', text: 'In the activation view, compare scheduling on and off' },
      ],
    },
    checks: ['cog-c1', 'cog-c2'],
    practical: {
      scenario:
        'A simulated participant reports: "I did not go to my friend\'s birthday. I knew I would be bad company and ruin it for everyone. Afterwards I felt relieved for an hour, then worse than before, and now I am sure they are annoyed with me."',
      questions: ['cog-p1', 'cog-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Negative biases in attention, interpretation and memory are reliably observed in depression.',
      'A single SSRI dose shifts emotional processing within hours, long before mood changes.',
      'Brooding, not reflective pondering, carries the predictive relationship with depression.',
      'The behavioural account explains the activity–mood spiral without reference to beliefs at all.',
      'Whether biases cause depression or follow from it is unresolved, and both directions have support.',
    ],
    refs: ['gotlib2010', 'disner2011', 'peckham2010', 'nolenhoeksema2008', 'harmer2009', 'harmer2017', 'dimidjian2006', 'hofmann2012'],
    quiz: ['cog-q1', 'cog-q2', 'cog-q3', 'cog-q4'],
    concepts: ['cognitive-model', 'rumination', 'behavioural-model', 'causal-direction'],
  },

  {
    id: 'anhedonia-and-cognition',
    module: 9,
    title: 'Anhedonia taken apart, and the cognitive symptoms',
    summary: 'Not enjoying things, not wanting things and not learning what is worth doing are three different problems. Plus the memory and concentration difficulties that often outlast the mood.',
    minutes: 20,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'Distinguish liking, wanting and learning as components of reward processing',
      'Explain what reinforcement-learning models add to behavioural measurement',
      'Describe the cognitive deficits associated with depression and their persistence',
      'Explain why dopamine is not the pleasure chemical',
    ],
    lecture: [
      {
        kind: 'levels',
        title: 'Three things anhedonia could be',
        levels: {
          intuitive:
            'You can fail to enjoy something, fail to want it in the first place, or fail to notice that it was worth having. These feel similar from outside and are not the same.',
          scientific:
            'Berridge\'s dissociation separates hedonic impact (liking), incentive salience (wanting) and reinforcement learning. Dopaminergic manipulation in rodents changes wanting dramatically while leaving liking reactions intact. Treadway and Zald argued the depression literature conflated these, and that effort-based decision making captures the motivational component better than self-reported pleasure.',
          advanced:
            'Computational work decomposes task behaviour into parameters: reward sensitivity scales the subjective value of outcomes, learning rate governs how fast value estimates update, effort cost discounts outcomes requiring work, and inverse temperature governs how tightly choices follow values. Huys and colleagues\' pooled analysis of probabilistic reward task data found anhedonia tracked reward sensitivity rather than learning rate. The parameters are not independently identifiable from behaviour alone, which is a live methodological problem: the same choice pattern can be produced by different parameter combinations.',
        },
      },
      {
        kind: 'claim',
        claim: {
          text: 'Phasic dopamine signals reward prediction error — the difference between expectation and outcome — not pleasure.',
          evidence: 'established',
          source: 'animal',
          refs: ['schultz1997'],
        },
      },
      {
        kind: 'p',
        html: 'Schultz and colleagues recorded midbrain dopamine neurons in monkeys. A fully predicted reward produces no burst. The burst migrates backward to the earliest cue predicting the reward. An expected reward that fails to arrive produces a pause below baseline. So the neuron reports surprise, not enjoyment — and the popular description of dopamine as the pleasure chemical contradicts rather than simplifies the finding.',
      },
      {
        kind: 'figure',
        figure: 'anhedonia-rpe',
        caption: 'Three separable things anhedonia could be, and what dopamine neurons actually signal: surprise, not pleasure.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'What that implies for anhedonia',
        html: 'If the teaching signal is weak, or the values it updates are compressed, the world loses its ability to teach you that things are worth doing. That is a different complaint from not enjoying them — and it predicts a specific, measurable behavioural signature rather than a general flatness.',
      },
      {
        kind: 'p',
        html: 'Cognitive symptoms are the other under-attended part of this module. Rock and colleagues\' meta-analysis found moderate deficits in executive function, attention and memory during episodes, with smaller but detectable deficits persisting in remission. These predict functional outcome — returning to work, managing a household — more strongly than mood symptoms do, and they are rarely the target of treatment.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'A note on how to interpret cognitive-deficit findings. Performance on a cognitive test during a depressive episode is affected by effort, motivation, sleep, medication and anxiety about being tested, all of which differ systematically between groups. Measured deficits are therefore an upper bound on any capacity difference. The persistence of smaller deficits in remission is more informative, because those confounds are reduced, though medication and residual symptoms remain.',
      },
      {
        kind: 'callout',
        title: 'Why this matters for treatment evaluation',
        html: 'Most antidepressant trials measure mood symptoms only. A drug that improves mood while leaving concentration and memory unchanged has not restored function, and may be experienced by the person as a partial response at best. Vortioxetine was specifically studied for cognitive outcomes; most agents have not been.',
      },
    ],
    experiment: {
      lab: 'reward',
      preset: 'compare',
      intro:
        'Compare five agents whose behaviour looks similarly unmotivated. Watch which of the two summary numbers — trials to criterion and late rich-choice rate — moves for each mechanism. That pair of numbers is what distinguishes the three kinds of anhedonia.',
      tasks: [
        { id: 'profile', text: 'Run at least three parameter profiles' },
        { id: 'view-rpe', text: 'Inspect the prediction-error trace and see it shrink as learning converges' },
      ],
    },
    checks: ['anh-c1', 'anh-c2'],
    keyPoints: [
      'Liking, wanting and learning dissociate; depression research has often conflated them.',
      'Phasic dopamine encodes prediction error, not pleasure.',
      'Reward sensitivity, learning rate and effort cost produce similar behavioural summaries and different mechanisms.',
      'Cognitive deficits are moderate in episode, smaller in remission, and predict function better than mood does.',
      'Test performance during an episode is confounded by effort and motivation, so it bounds rather than measures capacity.',
    ],
    refs: ['schultz1997', 'treadway2011', 'huys2013', 'pizzagalli2014', 'rock2014', 'hikosaka2010'],
    quiz: ['anh-q1', 'anh-q2', 'anh-q3'],
    concepts: ['anhedonia', 'reward-learning', 'dopamine', 'cognition'],
  },

  {
    id: 'biomarker-logic',
    module: 10,
    title: 'What a biomarker has to do',
    summary: 'The arithmetic that decides whether a test is useful, and the reason a real, replicated group difference can be worthless for identifying individuals. The most important lesson here.',
    minutes: 26,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Distinguish diagnostic, prognostic, predictive and monitoring biomarkers',
      'Compute and interpret sensitivity, specificity and predictive values',
      'Explain why positive predictive value collapses at low prevalence',
      'Explain the relationship between effect size and classification accuracy',
    ],
    lecture: [
      {
        kind: 'table',
        head: ['Type', 'Question it answers', 'Example attempt in depression'],
        rows: [
          ['Diagnostic', 'Does this person have the condition?', 'Dexamethasone suppression test — failed'],
          ['Prognostic', 'What course will this take regardless of treatment?', 'Baseline severity and number of prior episodes — modest, and clinical rather than biological'],
          ['Predictive', 'Which treatment will work for this person?', 'Baseline CRP for infliximab response — promising, unreplicated'],
          ['Monitoring', 'Is the condition changing?', 'Symptom scales; no biological measure in use'],
          ['Susceptibility', 'What is the risk before onset?', 'Polygenic scores — research use only'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'The sentence to carry away from this module',
        html: 'No biomarker is currently validated for diagnosing depression, predicting its course, or selecting treatment in routine clinical practice. Not one. Everything in this module is either a research tool or a candidate.',
      },
      {
        kind: 'levels',
        title: 'The arithmetic',
        levels: {
          intuitive:
            'A test that catches most cases can still be wrong most of the time it says yes — if the condition is rare. The rarer the thing, the more of the positives are mistakes.',
          scientific:
            'Sensitivity is the proportion of true cases the test identifies. Specificity is the proportion of non-cases it correctly clears. Positive predictive value is the proportion of positive results that are true, and it depends on prevalence as well as on the test. At 50% prevalence a test with 80% sensitivity and 80% specificity has a PPV of 80%; at 5% prevalence the same test has a PPV of about 17%.',
          advanced:
            'For a normally distributed marker with equal variances, the maximum achievable area under the ROC curve is Φ(d/√2), where d is Cohen\'s d. A d of 0.3 — typical for inflammatory markers in depression — gives a maximum AUC of about 0.58, barely above chance. A d of 1.0 gives about 0.76, which is still a poor diagnostic test. Reaching an AUC of 0.90 requires a d of about 1.8, which does not exist anywhere in the depression biomarker literature. This is why the gap between "statistically significant group difference" and "clinically useful test" is not a matter of refinement but of orders of magnitude.',
        },
      },
      {
        kind: 'figure',
        figure: 'ppv-icons',
        caption: 'The worked example from the arithmetic above, drawn as 100 people. The test does not change; only how common the condition is.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'A statistically significant group difference with a small effect size cannot classify individuals, however large the study that found it.',
          evidence: 'established',
          source: 'computational',
          refs: ['schmaal2016', 'osimo2019'],
        },
      },
      {
        kind: 'p',
        html: 'A larger sample makes a small difference more certain; it does not make it bigger. This is the single most common error in reporting on biomarker research, and once you have seen it you will see it constantly: "scientists identify blood marker for depression" almost always describes a group difference with a d around 0.3.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Three further problems compound the arithmetic.',
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Spectrum bias: a marker validated in severe inpatients against healthy controls will perform far worse in primary care, where the comparison is with people who are anxious, exhausted or physically unwell rather than well.',
          'The reference standard is itself imperfect. A structured interview has limited test-retest reliability; the field trials for DSM-5 reported a kappa around 0.28 for major depressive disorder. A biomarker cannot exceed the reliability of the thing it is being validated against.',
          'Overfitting: a model fitted and evaluated in the same sample reports optimism rather than accuracy, and the amount of optimism grows with the number of candidate predictors.',
        ],
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'What would an actually useful biomarker look like?',
        html: 'Probably not a diagnostic. The most plausible near-term use is predictive: a measure that identifies who will benefit from a specific treatment, where even a modest AUC can be clinically valuable because the decision is a coin-flip otherwise. Baseline CRP for anti-inflammatory response is the template. Note that predictive biomarkers need randomised trials with a treatment-by-marker interaction to validate, not case-control comparisons.',
      },
    ],
    experiment: {
      lab: 'biomarker',
      preset: 'prevalence',
      intro:
        'Build a model from several markers, then move the prevalence slider from a research cohort to a general population and watch the positive predictive value collapse. Work the 10,000-person arithmetic through by hand once.',
      tasks: [
        { id: 'build-model', text: 'Build a model from at least three markers' },
        { id: 'threshold', text: 'Move the decision threshold and watch sensitivity trade against specificity' },
        { id: 'prevalence', text: 'Take prevalence from 50% to 5% and read the predictive value' },
      ],
    },
    checks: ['bio-c1', 'bio-c2'],
    practical: {
      scenario:
        'A simulated screening programme proposes testing all 10,000 employees of a company annually with a blood panel reported to have 82% sensitivity and 79% specificity for depression. Annual incidence in this population is about 4%.',
      questions: ['bio-p1', 'bio-p2'],
      synthetic: true,
    },
    keyPoints: [
      'No biomarker is validated for diagnosis, prognosis or treatment selection in depression.',
      'Positive predictive value depends on prevalence, and collapses when a test moves from a research cohort to a population.',
      'The maximum AUC achievable from an effect size of d = 0.3 is about 0.58.',
      'Larger samples make small effects more certain, not larger.',
      'The most plausible near-term use is treatment prediction, which requires randomised interaction evidence.',
    ],
    refs: ['schmaal2016', 'osimo2019', 'raison2013', 'chekroud2024', 'widge2019'],
    quiz: ['bio-q1', 'bio-q2', 'bio-q3', 'bio-q4', 'bio-q5'],
    concepts: ['biomarkers', 'predictive-value', 'effect-size', 'validation'],
  },

  {
    id: 'biomarker-candidates',
    module: 10,
    title: 'Every serious candidate, assessed',
    summary: 'Inflammatory, hormonal, imaging, electrophysiological, molecular and digital markers — what each measures, what the evidence is, and exactly why each falls short.',
    minutes: 24,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Assess each biomarker class against a consistent checklist',
      'State the main limitation of each candidate',
      'Identify which candidates are confounded rather than merely weak',
      'Explain why digital phenotyping raises problems beyond accuracy',
    ],
    lecture: [
      {
        kind: 'p',
        html: 'Each candidate below is assessed on eight points: what is physically measured, the proposed mechanism, the evidence that it differs, the effect size, the confounds, whether it has been independently replicated, what it would be used for, and whether it is in clinical use. The biomarker lab carries the same information per marker, with the generated distributions attached.',
      },
      {
        kind: 'table',
        head: ['Candidate', 'Measures', 'Effect size', 'Main limitation'],
        rows: [
          ['CRP', 'Hepatic acute-phase protein responding to IL-6', 'd ≈ 0.35, subgroup-driven', 'Not remotely specific; strongly confounded by BMI, smoking and infection'],
          ['IL-6', 'Circulating cytokine from immune and fat cells', 'd ≈ 0.4', 'Short half-life, diurnal variation, assay differences between labs'],
          ['Cortisol awakening response', 'Salivary cortisol rise after waking', 'd ≈ 0.3 in melancholic samples', 'Requires precisely timed home sampling that participants get wrong'],
          ['Hippocampal volume', 'Structural MRI volumetry', 'd ≈ −0.14 in ENIGMA', 'Far too small for individual classification; confounded by illness duration'],
          ['Heart rate variability', 'Beat-to-beat variation, vagal tone index', 'd ≈ −0.38', 'Confounded by medication — particularly tricyclics — fitness, smoking and BMI'],
          ['Serum BDNF', 'Neurotrophin in serum, mostly platelet-derived', 'd ≈ −0.3, shrinking', 'Peripheral-to-central relationship unestablished; publication bias documented'],
          ['REM latency', 'Time from sleep onset to first REM', 'd ≈ −0.45', 'Real and replicable, and present in several other conditions'],
          ['Frontal alpha asymmetry', 'Relative EEG alpha power across frontal electrodes', 'Inconsistent', 'Large registered studies failed to replicate; sensitive to reference and artifact choices'],
          ['Insulin resistance (HOMA-IR)', 'Fasting glucose and insulin', 'd ≈ 0.3, atypical subgroup', 'Shares its causal field with obesity and inactivity'],
          ['Actigraphy', 'Wrist-worn movement counts', 'd ≈ −0.4', 'Measures behaviour, not biology; sensitive to occupation and setting'],
          ['Speech and typing features', 'Acoustic and keystroke dynamics', 'Varies widely by study', 'Models rarely validated out of sample; language, device and context dependent'],
          ['TSPO PET binding', 'Translocator protein, used as a microglial marker', 'Moderate in some samples', 'Expensive, genotype-dependent binding, not specific to microglia'],
        ],
        caption: 'Effect sizes are approximate, taken from the meta-analyses cited in each marker record in the biomarker lab.',
      },
      {
        kind: 'figure',
        figure: 'biomarker-effects',
        caption: 'Every candidate with a pooled effect size, and the best diagnostic accuracy that effect size could ever allow.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Notice the pattern',
        html: 'The best effect sizes in the table are around 0.4 to 0.45, which caps achievable AUC around 0.62. And several of the larger effects — heart rate variability, actigraphy, insulin resistance — are at least partly consequences of being depressed, or of its treatment, rather than causes. A marker can be both statistically reliable and causally downstream, which makes it useless for anything except confirming what you already knew.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Digital phenotyping deserves separate treatment because its problems are not mainly statistical. Saeb and colleagues showed that smartphone GPS and usage features correlated with depression severity in a small sample, and the field has grown quickly, extending to speech features such as pitch variability, speech rate and pause length, where findings vary considerably across datasets and recording conditions. The accuracy question is the familiar one. The additional questions are about consent, surveillance and who sees the output.',
      },
      {
        kind: 'list',
        items: [
          'Passive sensing collects data continuously, so meaningful consent has to cover uses nobody has thought of yet.',
          'The data are far more identifying than a blood test: location traces are effectively unique to a person.',
          'Models built on one population transfer poorly, and the features are confounded by employment, caring responsibilities, physical health and whether someone drives.',
          'An employer or insurer with access to the output would have a mental-health inference nobody consented to produce.',
        ],
      },
      {
        kind: 'callout',
        tone: 'rose',
        title: 'A standard worth applying',
        html: 'Before believing any biomarker claim, check: was the model validated in an independent sample collected separately; was the comparison group clinically realistic rather than healthy volunteers; is the effect size reported alongside the p-value; and is the marker plausibly upstream of the condition rather than downstream of it? Most published claims fail at least two of these.',
      },
    ],
    experiment: {
      lab: 'biomarker',
      preset: 'single',
      intro:
        'Work through the markers one at a time. For each, read what it measures and what confounds it, then look at the scatter against BMI with subtypes revealed. Several of these markers are measuring adiposity.',
      tasks: [
        { id: 'pick-marker', text: 'Inspect at least four different markers' },
        { id: 'reveal', text: 'Reveal subtypes and find a marker whose effect is subgroup-driven' },
        { id: 'reseed', text: 'Redraw the sample and see how much the observed effect size moves' },
      ],
    },
    checks: ['can-c1', 'can-c2'],
    keyPoints: [
      'The strongest candidate effect sizes are around d = 0.4, capping AUC near 0.62.',
      'Several reliable markers are consequences of depression or its treatment rather than causes.',
      'Frontal alpha asymmetry is a cautionary tale: decades of positive reports, failed registered replication.',
      'Digital phenotyping raises consent and surveillance problems that accuracy improvements do not address.',
      'Independent validation, realistic comparison groups, reported effect sizes and causal direction are the four checks to apply.',
    ],
    refs: ['osimo2019', 'dowlati2010', 'schmaal2016', 'kemp2010', 'molendijk2014', 'saeb2015', 'cummins2015', 'setiawan2015', 'widge2019'],
    quiz: ['can-q1', 'can-q2', 'can-q3'],
    concepts: ['biomarkers', 'confounding', 'digital-phenotyping', 'replication'],
  },

  {
    id: 'prediction-and-ml',
    module: 10,
    title: 'Machine learning and the precision-psychiatry promise',
    summary: 'Why prediction models look brilliant in the paper that introduces them and ordinary everywhere else — and what the few honest successes have in common.',
    minutes: 20,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'Explain overfitting and why internal validation overstates accuracy',
      'Describe what happened to the 2017 biotypes finding',
      'State what treatment-response prediction has actually achieved',
      'Identify the design features that distinguish a credible prediction study',
    ],
    lecture: [
      {
        kind: 'p',
        html: 'A model fitted to a dataset will always perform better on that dataset than on new data, because some of what it learned was noise specific to those people. The gap is called optimism, and it grows with the number of candidate predictors relative to the number of participants. In psychiatric datasets — hundreds of participants, thousands of imaging features — the gap can be enormous.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'Reported accuracies from internally validated psychiatric prediction models are systematically inflated relative to external validation.',
          evidence: 'established',
          source: 'computational',
          refs: ['dinga2019', 'chekroud2024'],
        },
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'The case to study: biotypes',
        html: 'Drysdale and colleagues reported in 2017 that resting-state functional connectivity clustered patients into four biotypes with distinct symptom profiles and differential TMS response, classifying individuals with accuracies in the eighties. Dinga and colleagues reanalysed the same data in 2019, applying stricter cluster-validation criteria and testing whether the clusters were separable from a single continuous distribution. They were not. The original finding has not been independently replicated.',
      },
      {
        kind: 'figure',
        figure: 'optimism-gap',
        caption: 'Why internally validated accuracy overstates real-world accuracy, and the biotypes finding as a worked case.',
      },
      {
        kind: 'p',
        html: 'This is not a story about dishonesty. It is a story about a methodology that produces convincing-looking structure from noise, published in a field that wanted the result to be true. Chekroud and colleagues\' later work across many trials found that models predicting treatment outcome generalise poorly across trials even when they perform well within one, which is the same lesson at a larger scale.',
      },
      {
        kind: 'table',
        head: ['Design feature', 'Why it matters'],
        rows: [
          ['External validation in an independently collected sample', 'The only real test; internal cross-validation on one sample is weaker and often still optimistic'],
          ['Preregistration of the analysis plan', 'Constrains the thousands of defensible analytic choices'],
          ['Reporting calibration, not just discrimination', 'A model can rank people well and still give badly wrong probabilities'],
          ['A clinically realistic comparison', 'Beating chance is not the bar; beating a simple clinical predictor such as baseline severity is'],
          ['Reporting the full model and code', 'Lets others check and reuse it'],
          ['Pre-specified clinical decision it would change', 'Accuracy without a decision it affects is not utility'],
        ],
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'What has actually worked? The honest answer is: modest things with simple inputs. Clinical variables — baseline severity, chronicity, number of prior episodes, comorbid anxiety, childhood adversity — predict outcome about as well as imaging or genomic features, and are free to collect. Several studies have found that adding expensive biological features to a clinical model improves it little or not at all.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'What precision psychiatry would require',
        html: 'Three things that do not currently exist: a reliable phenotype to predict, a measure that captures something upstream of it, and a treatment choice that actually depends on the measure. Without the third, even a perfect prediction changes nothing — if every patient would be offered the same first-line treatment anyway, predicting who responds has no clinical consequence. This is why treatment-selection biomarkers matter more than diagnostic ones.',
      },
      {
        kind: 'p',
        html: 'There is one genuinely encouraging development: large, pooled, individual-participant datasets with preregistered analyses and held-out test sets. They tend to produce smaller, more honest estimates — which look less exciting and are much more likely to survive.',
      },
    ],
    experiment: {
      lab: 'biomarker',
      preset: 'model',
      intro:
        'Build a model and watch the two AUC numbers: one from the half it was fitted on, one from the half it was not. Add markers one at a time and watch the gap between them widen. That gap is optimism, and it is the whole lesson.',
      tasks: [
        { id: 'build-model', text: 'Add markers one at a time and watch training versus held-out accuracy' },
        { id: 'reseed', text: 'Change the seed and see how much the held-out number moves' },
      ],
    },
    checks: ['ml-c1', 'ml-c2'],
    practical: {
      scenario:
        'A simulated paper reports a machine-learning model predicting antidepressant response from 1,200 imaging and clinical features in 180 patients, with 10-fold cross-validated accuracy of 87%. No external validation set was used. Feature selection was performed on the full dataset before cross-validation.',
      questions: ['ml-p1', 'ml-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Internal validation overstates accuracy; the gap grows with the number of candidate features.',
      'The 2017 biotypes result did not survive stricter reanalysis and has not been independently replicated.',
      'Models predicting treatment outcome generalise poorly across trials.',
      'Clinical variables predict about as well as expensive biological ones.',
      'Prediction has no utility unless a treatment decision actually depends on it.',
    ],
    refs: ['drysdale2017', 'dinga2019', 'chekroud2016', 'chekroud2024', 'wu2020', 'widge2019'],
    quiz: ['ml-q1', 'ml-q2', 'ml-q3'],
    concepts: ['machine-learning', 'overfitting', 'validation', 'precision-psychiatry'],
  },

  {
    id: 'risk-and-prevention',
    module: 11,
    title: 'Risk factors and whether prevention works',
    summary: 'Prevention has the best public-health case in the field and the least attention. What is modifiable, what the trials show, and what Mendelian randomisation adds.',
    minutes: 20,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Distinguish universal, selective and indicated prevention',
      'State what prevention trials have achieved',
      'Explain how Mendelian randomisation identifies modifiable causes',
      'Separate risk factors that are modifiable from those that are merely predictive',
    ],
    lecture: [
      {
        kind: 'table',
        head: ['Approach', 'Who receives it', 'Evidence'],
        rows: [
          ['Universal', 'Everyone in a population, regardless of risk', 'Small effects; large numbers needed to treat; cost-effectiveness depends on delivery cost'],
          ['Selective', 'People with elevated risk but no symptoms, e.g. children of depressed parents', 'Better effect sizes than universal; the most promising category'],
          ['Indicated', 'People with subthreshold symptoms not meeting criteria', 'The strongest evidence: van Zoonen and colleagues found roughly a 21% reduction in incidence'],
        ],
      },
      {
        kind: 'claim',
        claim: {
          text: 'Psychological prevention programmes reduce the incidence of new depressive episodes by roughly a fifth.',
          evidence: 'strong',
          source: 'human-interventional',
          refs: ['vanzoonen2014'],
        },
      },
      {
        kind: 'figure',
        figure: 'prevention-tiers',
        caption: 'Who each kind of prevention reaches, what the best-evidenced programmes achieve, and which risk factors could even in principle be changed.',
      },
      {
        kind: 'p',
        html: 'That is a real effect from randomised trials, and it is modest. It is also the only intervention category in this entire course that reduces the number of people who become depressed rather than treating those who already are. For a condition with this prevalence, a 21% reduction in incidence is a large absolute number of people.',
      },
      {
        kind: 'callout',
        title: 'Modifiable versus merely predictive',
        html: 'Female sex, family history and age are strong risk factors and cannot be changed. Insomnia, physical inactivity, loneliness, obesity, smoking and childhood adversity are risk factors that are, in principle, modifiable — and whether modifying them reduces incidence is a separate empirical question from whether they predict it. Confusing prediction with modifiability is the most common error in public discussion of prevention.',
      },
      {
        kind: 'levels',
        title: 'How Mendelian randomisation helps',
        levels: {
          intuitive:
            'Genetic variants are allocated at conception, before any of life\'s confounders apply. If a variant that raises BMI also raises depression risk, that is evidence BMI matters causally rather than just travelling with it.',
          scientific:
            'Genetic variants associated with an exposure are used as instrumental variables. Because alleles are randomly assorted at meiosis, the design approximates randomisation with respect to confounders fixed after conception, and reverse causation is excluded by temporal order.',
          advanced:
            'Validity requires three assumptions: the instrument is associated with the exposure; it affects the outcome only through the exposure (no horizontal pleiotropy); and it is independent of confounders. Pleiotropy is the serious threat in psychiatric genetics, where variants are highly pleiotropic by construction, and sensitivity analyses — MR-Egger, weighted median, multivariable MR — probe it without eliminating it. Choi and colleagues used the design for physical activity and depression and found support for a protective effect of accelerometer-measured activity, with weaker evidence in the reverse direction.',
        },
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Three risk factors are worth singling out because the evidence is unusually good and the implications are practical.',
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Insomnia. Prospectively doubles risk, and treating it with CBT for insomnia improves depressive symptoms in randomised trials — one of the few places where a modifiable risk factor has been successfully modified with measured downstream benefit.',
          'Physical inactivity. Mendelian randomisation supports a protective effect of activity, and the prospective cohort evidence is consistent; Schuch and colleagues found physical activity protective against incident depression across 49 cohorts.',
          'Loneliness and social isolation. Strong, consistent prospective associations; interventions are harder to design and test, and trial evidence is weaker than the observational case.',
        ],
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'The structural point that usually gets left out',
        html: 'The largest population-level risk factors — poverty, unemployment, insecure housing, discrimination, caring burden — are not individually modifiable at all, and the interventions that would address them are economic and political rather than clinical. A prevention literature that concentrates on individual behaviour change is studying what it can randomise, not what matters most.',
      },
    ],
    experiment: {
      lab: 'circadian',
      preset: 'processes',
      intro:
        'Insomnia is the best-evidenced modifiable risk factor here. Use the circadian lab to see how sleep pressure and circadian phase interact, and what happens when they are pushed out of alignment.',
      tasks: [{ id: 'phase', text: 'Create a misalignment between sleep pressure and circadian phase' }],
    },
    checks: ['pre-c1'],
    keyPoints: [
      'Indicated prevention has the strongest evidence, reducing incidence by roughly a fifth.',
      'Prediction and modifiability are different: a strong risk factor may not be a useful target.',
      'Mendelian randomisation strengthens causal inference about modifiable exposures, subject to pleiotropy assumptions.',
      'Insomnia, inactivity and isolation are the best-evidenced modifiable targets.',
      'The largest population risk factors are socioeconomic and not addressable by individual intervention.',
    ],
    refs: ['vanzoonen2014', 'cuijpers2020', 'baglioni2011', 'harvey2018', 'schuch2018', 'choi2019'],
    quiz: ['pre-q1', 'pre-q2', 'pre-q3'],
    concepts: ['prevention', 'risk-factors', 'mendelian-randomization', 'modifiability'],
  },

  {
    id: 'lifestyle-evidence',
    module: 11,
    title: 'Exercise, diet and the quality of the evidence',
    summary: 'Exercise works, probably. Diet might. The interesting part is how much the apparent effect shrinks as the studies get better, and why that is predictable.',
    minutes: 18,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Summarise the exercise evidence and its risk-of-bias problems',
      'Explain why blinding is impossible for behavioural interventions and what follows',
      'Assess the nutritional psychiatry evidence honestly',
      'Explain why effect sizes shrink as trial quality improves',
    ],
    lecture: [
      {
        kind: 'claim',
        claim: {
          text: 'Exercise reduces depressive symptoms, with effect sizes in network meta-analysis comparable to or larger than those of psychotherapy and medication.',
          evidence: 'strong',
          source: 'human-interventional',
          refs: ['noetel2024', 'schuch2018'],
        },
      },
      {
        kind: 'p',
        html: 'Noetel and colleagues pooled 218 randomised trials with over 14,000 participants and found walking or jogging, yoga and strength training all effective, with larger effects at higher intensity. The confidence rating attached to nearly all of these comparisons was low, which the paper states plainly and the coverage generally did not.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Why low confidence, given 218 trials?',
        html: 'Because quantity does not fix structural bias. Participants know whether they are exercising; so do the people rating them. Control groups are usually waitlist or usual care, which control for nothing except the passage of time. Many trials are small, few preregistered, and publication bias in this literature is well documented. Trials with active, time-matched, attention-matched comparators produce substantially smaller effects.',
      },
      {
        kind: 'figure',
        figure: 'design-vs-effect',
        caption: 'The stronger the comparison group, the smaller the apparent effect — the pattern behind a low-confidence rating despite 218 trials.',
      },
      {
        kind: 'p',
        html: 'This pattern — large effects in weak designs, smaller effects in strong ones — is not specific to exercise. It appears in psychotherapy research, in light therapy, in the microbiome literature, and anywhere an intervention cannot be blinded. It is predictable, and the appropriate response is to weight by design quality rather than by study count.',
      },
      {
        kind: 'table',
        head: ['Intervention', 'Best evidence', 'Honest status'],
        rows: [
          ['Aerobic exercise', 'Large network meta-analysis; many RCTs', 'Effective, with low certainty from bias; a reasonable recommendation on general health grounds alone'],
          ['Strength training', 'Included in the same network meta-analysis', 'Comparable effect; fewer trials'],
          ['Yoga', 'Included; moderate effect', 'Effective in trials; heterogeneous interventions under one label'],
          ['Mediterranean-style diet', 'SMILES trial (n = 67) and a handful of others', 'Promising and under-powered; the key trial was unblinded with differential attention'],
          ['Omega-3 supplementation', 'Multiple meta-analyses with conflicting results', 'Possible small benefit for EPA-predominant formulations; inconsistent'],
          ['Vitamin D supplementation', 'Large randomised supplementation trials', 'No convincing effect on depression incidence in people without deficiency'],
          ['Probiotics', 'Small, heterogeneous trials', 'Not established'],
        ],
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'A fair question: if exercise trials are biased, why recommend exercise? Because the decision calculus differs from a drug. The intervention has independent benefits for cardiovascular health, metabolic health, sleep and mortality; its harms are minor and well characterised; and the cost of being wrong about the mood effect is small. A recommendation can be reasonable on an expected-value basis while the specific antidepressant claim remains uncertain.',
      },
      {
        kind: 'callout',
        tone: 'rose',
        title: 'What is not reasonable',
        html: 'Presenting exercise or diet as an alternative to treatment for moderate or severe depression, or implying that someone who is not exercising is failing to do the obvious thing. Anhedonia and fatigue are symptoms of the condition: telling a person whose defining complaint is an inability to initiate activity that the answer is to initiate activity is, at minimum, unhelpful. Behavioural activation exists precisely because that gap needs structured support to cross.',
      },
    ],
    experiment: {
      lab: 'cognition',
      preset: 'activation',
      intro:
        'Use the behavioural activation view to see the difficulty directly. Choose high-reward, high-effort activities and leave scheduling off: watch how rarely they happen when mood is low. That is the gap any exercise recommendation has to cross.',
      tasks: [
        { id: 'schedule', text: 'Choose a set of activities and run it with scheduling off' },
        { id: 'scheduled', text: 'Turn scheduling on and compare the trajectory' },
      ],
    },
    checks: ['lif-c1'],
    keyPoints: [
      'Exercise reduces depressive symptoms, with effect sizes comparable to established treatments and low certainty of evidence.',
      'Behavioural interventions cannot be blinded, so expectancy contributes an unknown amount.',
      'Effect sizes shrink predictably as comparators become active and attention-matched.',
      'Nutritional psychiatry rests on small, mostly unblinded trials.',
      'Recommending exercise can be justified on expected value while the specific antidepressant claim stays uncertain.',
    ],
    refs: ['noetel2024', 'schuch2018', 'jacka2017', 'choi2019', 'cuijpers2020'],
    quiz: ['lif-q1', 'lif-q2', 'lif-q3'],
    concepts: ['exercise', 'risk-of-bias', 'blinding', 'nutrition'],
  },
]
