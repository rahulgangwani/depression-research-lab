import type { Lesson } from '../types'

const REVIEWED = '2026-12-16'

/** Modules 1–3: what depression is, where it lives in the brain, and the molecules. */
export const FOUNDATION_LESSONS: Lesson[] = [
  {
    id: 'what-is-depression',
    module: 1,
    title: 'What depression is, and what the word is doing',
    summary: 'Major depressive disorder is a syndrome defined by a list of symptoms, not by a biological test. Everything in this course depends on taking that seriously.',
    minutes: 18,
    difficulty: 1,
    reviewed: REVIEWED,
    objectives: [
      'State the diagnostic criteria and how a diagnosis is actually made',
      'Explain the difference between a syndrome, a disease and a dimension',
      'Give the arithmetic reason why two people with the same diagnosis may share almost no symptoms',
      'Describe how prevalence estimates vary and why',
    ],
    lecture: [
      {
        kind: 'p',
        html: 'A diagnosis of major depressive disorder requires five or more of nine symptoms, present for most of the day nearly every day for at least two weeks, where at least one of them is depressed mood or loss of interest and pleasure, and where the symptoms cause clinically significant distress or impairment.',
      },
      {
        kind: 'list',
        items: [
          'Depressed mood',
          'Markedly diminished interest or pleasure in nearly all activities (anhedonia)',
          'Significant weight or appetite change',
          'Insomnia or hypersomnia',
          'Psychomotor agitation or retardation (observable by others, not just felt)',
          'Fatigue or loss of energy',
          'Feelings of worthlessness or excessive guilt',
          'Diminished ability to think or concentrate, or indecisiveness',
          'Recurrent thoughts of death, suicidal ideation, or a suicide attempt or plan',
        ],
      },
      {
        kind: 'figure',
        figure: 'dsm-criteria',
        caption: 'The nine criteria and the rule that combines them. Because any five qualify, two people can share a diagnosis and only one symptom.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Notice what is absent from that list',
        html: 'There is no blood test, no scan, no genetic marker and no physiological measurement anywhere in the criteria. This is not an oversight waiting to be corrected — it is the current state of the science. Module 10 goes through every serious biomarker candidate and explains why none has made it into diagnosis.',
      },
      {
        kind: 'levels',
        title: 'Syndrome, disease, or dimension?',
        levels: {
          intuitive:
            'Depression is currently defined by what it looks like, not by what it is. Think of "fever" before anyone knew about infection: a real, recognisable, serious thing that turned out to have many different causes requiring different treatments.',
          scientific:
            'Major depressive disorder is a syndrome: a cluster of symptoms that co-occur often enough to be worth naming, with a characteristic course and some predictive validity for outcome and treatment response. It is not a disease entity, because no specific pathophysiology, aetiology or biological boundary has been established. It is also probably not a natural category — symptom counts are continuously distributed in the population, with no discontinuity at the diagnostic threshold.',
          advanced:
            'The construct has at least three competing formalisations. (1) A latent-disease model, in which an unobserved pathology causes the symptoms — the implicit model behind biomarker searches. (2) A dimensional-liability model, in which liability is continuous and the threshold is a pragmatic cut, supported by taxometric analyses that generally fail to find a latent category. (3) A network model, in which symptoms causally activate one another — insomnia produces fatigue, which produces inactivity, which produces low mood — with no common cause required at all. These make different predictions. The latent model predicts that symptoms are interchangeable indicators; the network model predicts they are not, and that specific symptoms have specific risk factors and outcomes. Evidence has accumulated for the latter, which is a problem for any research programme that treats a sum score as its outcome.',
        },
      },
      {
        kind: 'claim',
        claim: {
          text: 'Two people can both meet the full criteria for major depressive disorder while sharing only one symptom.',
          evidence: 'established',
          source: 'human-observational',
          refs: ['fried2015', 'zimmerman2015'],
        },
      },
      {
        kind: 'p',
        html: 'This is simple combinatorics with a serious consequence. Counting the symptom criteria as specified in DSM — including the ways individual criteria can be met in opposite directions, such as insomnia or hypersomnia, weight gain or weight loss — there are over a thousand distinct symptom combinations that qualify. Zimmerman and colleagues found 170 distinct profiles among roughly a thousand actual outpatients, with the most common profile accounting for only a small fraction.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'Why this matters for everything that follows',
        html: 'If one person has insomnia, weight loss, agitation and guilt, and another has hypersomnia, weight gain, psychomotor slowing and fatigue, it would be surprising if the same biology produced both. Much of the inconsistency in the biological literature — markers that come out significant in one cohort and null in the next — is at least partly a consequence of averaging over groups assembled this way.',
      },
      {
        kind: 'table',
        head: ['Measure', 'What it reports', 'Where estimates come from'],
        rows: [
          ['12-month prevalence', 'Roughly 6–10% of adults in high-income countries', 'National structured-interview surveys'],
          ['Lifetime prevalence', 'Roughly 17–21% in US surveys; lower in many other countries', 'Retrospective lifetime recall, which underestimates'],
          ['Sex ratio', 'About 2:1, women to men, appearing around puberty', 'Consistent across countries and methods'],
          ['Median age of onset', 'Mid-twenties, with substantial onset in adolescence', 'Cohort and survey data'],
          ['Recurrence', 'Over half of those with one episode have another', 'Longitudinal follow-up'],
        ],
        caption: 'Estimates vary with the instrument, the threshold and whether recall is involved. Treat any single headline figure with suspicion.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Where did the nine criteria come from? Not from biology. They descend from the Feighner criteria and the Research Diagnostic Criteria of the 1970s, which were a deliberate attempt to make psychiatric research reproducible by fixing operational definitions. Before that, diagnosis varied so much between clinicians and countries that studies could not be compared. The criteria succeeded at their actual goal — reliability — and were never validated against a biological standard, because none existed.',
      },
      {
        kind: 'hypotheses',
        items: [
          {
            name: 'Depression is one disease with varied presentation',
            idea: 'A common underlying pathophysiology produces different symptom profiles depending on individual and contextual factors.',
            support: 'Treatments with quite different mechanisms all produce broadly similar response rates; heritability is shared across presentations.',
            against: 'Decades of searching has produced no specific marker; biological findings replicate weakly and have small effect sizes.',
            evidence: 'controversial',
          },
          {
            name: 'Depression is several distinct conditions sharing a name',
            idea: 'Melancholic, atypical/immunometabolic and stress-reactive presentations are different conditions with different biology.',
            support: 'Latent-class analyses recover distinguishable profiles; inflammatory and metabolic markers associate specifically with atypical features; subgroup-targeted trials sometimes succeed where unselected trials fail.',
            against: 'Subtype boundaries are unstable across samples and over time within a person; the classes recovered depend heavily on which symptoms are measured.',
            evidence: 'emerging',
          },
          {
            name: 'Depression is a network of mutually reinforcing symptoms',
            idea: 'No common cause is needed. Symptoms activate one another, and an episode is the network settling into a self-sustaining state.',
            support: 'Specific symptoms have specific risk factors and predict specific outcomes; symptom-level analyses outperform sum scores for prediction.',
            against: 'Network parameters are hard to estimate reliably from cross-sectional data; the approach has not yet produced new treatments.',
            evidence: 'emerging',
          },
        ],
      },
      {
        kind: 'p',
        html: 'A practical consequence worth carrying through the whole course: when a study reports that depression is associated with something, ask which depression. A sample recruited from an inflammation clinic, a primary-care sample screened with a questionnaire, and a tertiary-centre sample of treatment-resistant patients are not interchangeable, and findings routinely fail to transfer between them.',
      },
    ],
    experiment: {
      lab: 'cognition',
      preset: 'appraisal',
      intro:
        'Before the biology, spend a few minutes on the level at which this is actually experienced. Work through one thought record: identify the patterns, weigh the evidence both ways, then look at the behavioural consequence — the step that keeps the belief alive.',
      tasks: [
        { id: 'identify', text: 'Identify the patterns in at least one thought and check your answer' },
        { id: 'alternative', text: 'Work through the evidence and read the balanced alternative' },
        { id: 'rerate', text: 'Re-rate how much you believe the original thought' },
      ],
    },
    checks: ['wid-c1', 'wid-c2'],
    practical: {
      scenario:
        'You are reviewing two simulated case summaries for a research screening. Case A: a 34-year-old sleeping three hours a night, having lost 6 kg, visibly agitated, waking at 4am with the worst mood in the morning, preoccupied with guilt. Case B: a 34-year-old sleeping eleven hours a night, having gained 8 kg, leaden-feeling in the limbs, mood lifting briefly when something good happens, exhausted. Both meet full criteria for major depressive disorder. Both score 19 on a severity scale.',
      questions: ['wid-p1', 'wid-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Major depressive disorder is defined by symptoms, duration and impairment — not by any biological measurement.',
      'The criteria were designed for diagnostic reliability in research, and achieved it; they were never validated against a biological standard.',
      'Over a thousand symptom combinations satisfy the criteria, so the diagnosis names a very heterogeneous group.',
      'Symptom counts are continuously distributed; the diagnostic threshold is a pragmatic cut, not a natural boundary.',
      'Whenever you read "depression is associated with X", the first question is which sample, assessed how.',
    ],
    refs: ['kessler2003', 'hasin2018', 'fried2015', 'fried2017', 'zimmerman2015', 'kotov2017', 'santomauro2021'],
    quiz: ['wid-q1', 'wid-q2', 'wid-q3', 'wid-q4'],
    concepts: ['diagnosis', 'heterogeneity', 'syndrome-vs-disease', 'epidemiology'],
  },

  {
    id: 'subtypes-and-course',
    module: 1,
    title: 'Subtypes, course and the problem of measurement',
    summary: 'Melancholic, atypical, psychotic, peripartum and seasonal presentations; what a rating scale actually measures; and why "response" and "remission" are less solid than they sound.',
    minutes: 16,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Describe the main specifiers and the evidence that each is a distinct entity',
      'Explain what a severity scale sums and what that hides',
      'Define response and remission, and state what is arbitrary about both',
      'Interpret a change in a rating scale score in terms a patient would recognise',
    ],
    lecture: [
      {
        kind: 'table',
        head: ['Specifier', 'Characteristic features', 'Status of the evidence'],
        rows: [
          ['Melancholic', 'Anhedonia unresponsive to pleasant events, early-morning waking, mood worse in the morning, marked psychomotor change, weight loss, excessive guilt', 'The best-supported subtype: associated with HPA axis hyperactivity, poorer placebo response and better ECT response'],
          ['Atypical', 'Mood reactivity, hypersomnia, hyperphagia, leaden paralysis, interpersonal rejection sensitivity', 'Associated with inflammatory and metabolic markers; overlaps substantially with the immunometabolic subtype'],
          ['With psychotic features', 'Delusions or hallucinations, usually mood-congruent', 'Clearly distinct in course and treatment: responds poorly to antidepressant monotherapy, well to ECT or combination treatment'],
          ['Peripartum onset', 'Onset in pregnancy or within weeks of delivery', 'Distinct hormonal context; the only presentation with specifically approved drug treatments (brexanolone, zuranolone)'],
          ['Seasonal pattern', 'Regular seasonal onset and remission, usually autumn-winter', 'Real but less prevalent than once believed; some prospective studies find far weaker seasonality than retrospective reports'],
          ['Persistent depressive disorder', 'Depressed mood more days than not for at least two years', 'Chronicity predicts worse outcome and lower treatment response; the boundary with recurrent MDD is blurred'],
        ],
      },
      {
        kind: 'callout',
        title: 'Subtypes are less stable than the table implies',
        html: 'People move between presentations across episodes, and even within one episode. A person with melancholic features this year may have atypical features in their next episode. That instability is one of the strongest arguments against treating subtypes as separate diseases, and one of the reasons subtype-targeted biomarker studies keep disappointing.',
      },
      {
        kind: 'figure',
        figure: 'course-patterns',
        caption: 'Three courses of illness, drawn schematically. The same person can show different specifier features in different episodes.',
      },
      {
        kind: 'p',
        html: 'Severity is almost always measured with a rating scale: the Hamilton Rating Scale for Depression (clinician-rated, 17 or more items), the Montgomery–Åsberg scale, or self-reports such as the PHQ-9 or the Beck Depression Inventory. They correlate well enough with one another to be treated as interchangeable in practice, and they are not interchangeable in what they weight.',
      },
      {
        kind: 'levels',
        title: 'What a sum score does',
        levels: {
          intuitive:
            'Adding up symptom ratings treats every symptom as worth the same and as measuring the same thing. Sleeping badly and wanting to die both add points. A score of 19 does not tell you which.',
          scientific:
            'A sum score assumes the items are interchangeable indicators of one latent severity dimension. The Hamilton scale devotes a disproportionate share of its points to sleep and somatic items, so a drug with sedative effects can improve the total score without touching mood. Different scales weight content differently, which is one reason the same trial can look different depending on the instrument.',
          advanced:
            'Item-level analyses show the symptoms have different risk factors, different courses, different associations with impairment and different responses to treatment, which violates the interchangeability assumption that justifies summing them. Fried and Nesse showed that individual symptoms respond to treatment at substantially different rates in STAR*D data, and that the sum score conceals this. A corollary for biomarker research: a study using a sum score as its outcome is averaging over symptom-specific effects that may run in opposite directions.',
        },
      },
      {
        kind: 'claim',
        claim: {
          text: '"Response" conventionally means a 50% reduction in a rating-scale score, and the threshold is a convention, not a clinical finding.',
          evidence: 'established',
          source: 'mixed',
          refs: ['cipriani2018', 'fried2015'],
        },
      },
      {
        kind: 'p',
        html: 'This matters when reading trials. A person moving from 24 to 12 on the Hamilton scale counts as a responder and is usually still clearly unwell. A person moving from 20 to 11 counts as a responder; one moving from 20 to 11.5 does not. Remission, usually defined as scoring below about 7, is a more meaningful target and is achieved by a minority in most trials. Dichotomising a continuous outcome at an arbitrary point also throws away information and can exaggerate apparent differences between arms.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'There is a second, harder measurement problem: the thing being rated is partly constituted by the rating. Asking someone to score their concentration over the past week requires them to recall, aggregate and compare against an implicit norm. Mood ratings drift with recent events, with who is asking, and with what the person believes the study is for.',
      },
      {
        kind: 'callout',
        tone: 'rose',
        title: 'A number worth remembering',
        html: 'In antidepressant trials, the average drug–placebo difference on the Hamilton scale is around 1.8 to 2.0 points. Clinicians rating the same patients cannot reliably distinguish differences of that size, which is the substance of the efficacy debate taken up in Module 12. Note carefully what this does and does not mean: it is a statement about an average difference, not about whether any individual improved.',
      },
      {
        kind: 'p',
        html: 'Functional outcomes — working, maintaining relationships, getting out of the house — often lag symptom change by months and are measured far less often. A trial that reports symptom improvement at eight weeks has not shown that anyone\'s life got better, and the distinction is routinely blurred in reporting.',
      },
    ],
    checks: ['sub-c1', 'sub-c2'],
    practical: {
      scenario:
        'A simulated 12-week trial reports: active arm mean Hamilton change −11.4, placebo arm −9.3, p = 0.02, n = 480. Response rates 52% versus 41%. Remission rates 31% versus 24%. Dropout 18% versus 14%. No functional outcome was reported.',
      questions: ['sub-p1', 'sub-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Melancholic, atypical and psychotic presentations differ in course and treatment response, but subtype membership is unstable within people over time.',
      'A severity sum score treats symptoms as interchangeable; they are not, and individual symptoms respond differently to treatment.',
      'The Hamilton scale weights sleep and somatic items heavily, so sedation can improve the score without improving mood.',
      '"Response" means a 50% score reduction — an arbitrary convention, and compatible with still being clearly unwell.',
      'Symptom improvement is not functional improvement, and the latter is measured far less often.',
    ],
    refs: ['fried2015', 'fried2017', 'zimmerman2015', 'cipriani2018', 'rush2006', 'malhi2018'],
    quiz: ['sub-q1', 'sub-q2', 'sub-q3'],
    concepts: ['subtypes', 'measurement', 'response-remission', 'rating-scales'],
  },

  {
    id: 'regions-tour',
    module: 2,
    title: 'The regions: a guided tour',
    summary: 'Prefrontal cortex, cingulate, amygdala, hippocampus, striatum, habenula and the brainstem nuclei — what each does, how they connect, and what is reported to differ in depression.',
    minutes: 28,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Locate the main regions implicated in depression and state the normal function of each',
      'Describe how the regions connect into circuits rather than acting alone',
      'For each region, say whether the depression finding is correlational, causal or uncertain',
      'Explain why a region being "involved" does not make it a cause',
    ],
    lecture: [
      {
        kind: 'p',
        html: 'There is no depression centre. What exists is a set of regions whose activity, structure or connectivity differs on average between groups, and a smaller set of regions where intervening changes mood. Those are different claims, and the tour below keeps them apart.',
      },
      {
        kind: 'p',
        html: 'Work through the brain explorer alongside this lesson. Every region named here is selectable there, with its normal function, its connections, the depression findings, and an explicit statement of what kind of evidence those findings rest on.',
      },
      {
        kind: 'figure',
        figure: 'regions-evidence',
        caption: 'Where each region sits, coloured by the kind of evidence linking it to depression. Most of the map is correlational.',
      },
      {
        kind: 'table',
        head: ['Region', 'Normal role', 'Reported in depression', 'Kind of evidence'],
        rows: [
          ['Dorsolateral prefrontal cortex', 'Working memory, cognitive control, goal maintenance, attentional regulation of emotion', 'Reduced activity and reduced connectivity with control networks', 'Correlational, plus causal support from TMS: it is the standard stimulation target'],
          ['Ventromedial prefrontal cortex', 'Valuation, self-referential processing, regulation of autonomic and emotional responses', 'Overactivity; lesions here can reduce persistent sadness', 'Correlational plus limited human lesion evidence'],
          ['Subgenual cingulate (Cg25)', 'Autonomic and emotional integration; activity rises with induced sadness', 'Elevated metabolism that falls with response to several different treatments', 'Strongly correlational; DBS to this region has not confirmed causation in randomised trials'],
          ['Dorsal anterior cingulate', 'Conflict monitoring, error detection, effort allocation', 'Altered activity during cognitive and affective tasks', 'Correlational'],
          ['Amygdala', 'Rapid salience detection, threat learning, modulation of memory for emotional events', 'Heightened reactivity to negative faces; normalises with SSRI treatment, often before mood improves', 'Correlational, with a mechanistic hint from the early-normalisation timing'],
          ['Hippocampus', 'Episodic memory, contextual learning, glucocorticoid feedback onto the HPA axis', 'Reduced volume, on average, with a small effect size and dependence on illness duration', 'Correlational; direction of causation unresolved'],
          ['Nucleus accumbens / ventral striatum', 'Reward prediction, incentive salience, effort-based decision making', 'Reduced reward anticipation signals; relates to anhedonia severity', 'Correlational in humans, causal in rodents'],
          ['Ventral tegmental area', 'Dopaminergic projection source for reward learning', 'Altered firing patterns in rodent stress models, with conflicting directions between studies', 'Causal in animals; largely inaccessible in humans'],
          ['Lateral habenula', 'Signals worse-than-expected outcomes; inhibits dopaminergic and serotonergic nuclei', 'Burst firing drives depression-like behaviour in rodents; ketamine blocks it', 'Strong animal causal evidence; minimal human data'],
          ['Hypothalamus', 'Endocrine control including CRH release; appetite, sleep and circadian regulation', 'Altered CRH drive, appetite and sleep', 'Correlational, with strong mechanistic grounding'],
          ['Insula', 'Interoception: representation of bodily state', 'Altered activity; proposed link between inflammatory signalling and symptoms such as fatigue', 'Correlational'],
          ['Raphe nuclei', 'Source of nearly all forebrain serotonin', 'Receptor binding differences reported inconsistently across studies', 'Correlational and inconsistent'],
          ['Locus coeruleus', 'Source of forebrain noradrenaline; arousal and vigilance', 'Implicated in arousal and attentional symptoms', 'Correlational and limited'],
        ],
        caption: 'Compiled from the region records in the brain explorer, where each row carries its own citations.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'The single most important caution in this module',
        html: 'A difference in a brain measure between a depressed group and a control group is compatible with at least four explanations: it caused the depression, it was caused by the depression, it is a compensatory response to the depression, or it was caused by something that caused both — medication, sleep loss, inactivity, smoking, weight change, chronic stress. Cross-sectional imaging cannot distinguish these, and most of the literature is cross-sectional.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'Hippocampal volume is reduced in depression on average, with an effect size around d = −0.14 in the largest coordinated analyses — a real difference, far too small to identify anyone.',
          evidence: 'established',
          source: 'human-observational',
          refs: ['schmaal2016', 'videbech2004'],
        },
      },
      {
        kind: 'p',
        html: 'The ENIGMA consortium analysis pooled thousands of scans processed through a common pipeline, which is why its estimate is trustworthy and also why it is so much smaller than the early small-study literature suggested. The reduction was most apparent in recurrent and early-onset cases, which is consistent with either a consequence of repeated episodes or a marker of a more severe illness course.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'The regions above do not act independently, and the more informative way to read the literature is in terms of circuits. Three recur throughout this course.',
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          'The reward circuit: VTA → nucleus accumbens, with prefrontal and habenular input. Associated with anhedonia and reduced motivation; the most mechanistically developed circuit account, largely from rodent work.',
          'The stress circuit: amygdala → hypothalamus → pituitary → adrenal, with hippocampal and prefrontal feedback. The subject of Module 5.',
          'The salience and control networks: anterior insula and dorsal cingulate detect what matters; the frontoparietal control network allocates attention; the default mode network supports self-referential thought. Depression is associated with increased default-mode connectivity and reduced control-network engagement, which maps plausibly onto rumination.',
        ],
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'A circuit result that changed practice',
        html: 'Fox and colleagues observed that the dorsolateral prefrontal sites where TMS produced better outcomes were precisely those most strongly anticorrelated with the subgenual cingulate at rest. The coil treats an accessible node to reach an inaccessible one. This is the clearest example in the field of circuit thinking producing something practical, and it is covered in the stimulation lab.',
      },
      {
        kind: 'p',
        html: 'Finally, a word on the biotype literature. Drysdale and colleagues reported in 2017 that resting-state connectivity sorted patients into four biotypes with distinctive symptom profiles and differential TMS response. It was widely covered as the arrival of precision psychiatry. Dinga and colleagues reanalysed the data in 2019 with stricter validation and could not confirm that the clusters existed. Both papers are in the research explorer. Reading them in sequence is the single best exercise in this module.',
      },
    ],
    experiment: {
      lab: 'brain',
      intro:
        'Open the brain explorer and work through it region by region. Use the evidence overlay to see at a glance which findings are causal and which are correlational, then trace the circuits that connect them.',
      tasks: [
        { id: 'select-region', text: 'Select at least five regions and read their evidence type' },
        { id: 'pathway', text: 'Display at least two circuit pathways' },
        { id: 'overlay', text: 'Switch to the evidence overlay and find a region with causal animal evidence but weak human evidence' },
      ],
    },
    checks: ['reg-c1', 'reg-c2'],
    practical: {
      scenario:
        'A simulated imaging study of 60 people with depression and 60 controls reports smaller hippocampal volumes in the depressed group (p = 0.03, d = −0.42) and concludes that "depression damages the hippocampus". The depressed participants had been ill for a mean of 9 years, 70% were taking medication, and mean BMI was 29 versus 25 in controls.',
      questions: ['reg-p1', 'reg-p2'],
      synthetic: true,
    },
    keyPoints: [
      'There is no depression centre; there are circuits whose activity differs on average.',
      'Group differences in brain measures are compatible with causation, consequence, compensation or confounding, and cross-sectional imaging cannot separate them.',
      'Effect sizes from large coordinated analyses are much smaller than the early small-study literature implied.',
      'The subgenual cingulate finding is robust and correlational; randomised DBS trials have not shown it to be causal.',
      'Reward-circuit causal evidence is strong in rodents and largely indirect in humans.',
    ],
    refs: ['mayberg2005', 'schmaal2016', 'schmaal2017', 'drysdale2017', 'dinga2019', 'greicius2007', 'hamilton2012', 'fox2012'],
    quiz: ['reg-q1', 'reg-q2', 'reg-q3', 'reg-q4'],
    concepts: ['brain-regions', 'circuits', 'correlation-causation', 'effect-size'],
  },

  {
    id: 'networks-and-connectivity',
    module: 2,
    title: 'Networks, connectivity and what imaging can tell you',
    summary: 'How functional connectivity is measured, what the default mode network has to do with rumination, and the methodological problems that made much of the early literature unreliable.',
    minutes: 20,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'Explain what resting-state functional connectivity measures and what it does not',
      'Relate default-mode connectivity to rumination without overstating the link',
      'Identify the sample-size and motion problems that undermined early findings',
      'Judge a connectivity claim against the standards the field now applies',
    ],
    lecture: [
      {
        kind: 'levels',
        title: 'What functional connectivity actually is',
        levels: {
          intuitive:
            'Two brain regions whose activity rises and falls together are called connected. It is a statement about correlation over time, not about wires.',
          scientific:
            'Resting-state functional connectivity is the temporal correlation between blood-oxygen-level-dependent signals from different regions while a person lies still doing nothing in particular. The signal is haemodynamic, lagging neuronal activity by seconds, and the correlation can arise from a direct connection, a shared input, or a shared artefact such as breathing or head motion.',
          advanced:
            'The BOLD signal is a composite of cerebral blood flow, blood volume and oxygen consumption, so it is sensitive to vascular factors unrelated to neuronal firing: caffeine, blood pressure medication, arterial CO₂ and age all affect it. Connectivity estimates are further shaped by preprocessing — global signal regression, motion scrubbing, bandpass filtering — in ways that can reverse the sign of a result. The field responded with standardised pipelines and preregistration, but the published record still contains a large body of work from before these were routine.',
        },
      },
      {
        kind: 'figure',
        figure: 'connectivity',
        caption: 'Functional connectivity is a correlation between two signals over time. A direct connection, a shared input and a shared artefact all produce one.',
      },
      {
        kind: 'p',
        html: 'The default mode network — medial prefrontal cortex, posterior cingulate, precuneus, angular gyrus — is more active during rest than during externally directed tasks, and is engaged by self-referential thought, autobiographical memory and mind-wandering. In depression it has been reported to show increased internal connectivity and increased coupling with the subgenual cingulate, a finding that maps appealingly onto rumination.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'Depression is associated with altered default-mode network connectivity, including increased coupling with the subgenual cingulate.',
          evidence: 'strong',
          source: 'human-observational',
          refs: ['greicius2007', 'sheline2009', 'kaiser2015'],
        },
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'The appealing interpretation is not established',
        html: 'That increased default-mode connectivity constitutes the neural substrate of rumination is a hypothesis. The correlations between connectivity measures and rumination questionnaires are modest, the findings vary in direction across studies, and the whole relationship is cross-sectional. It is a reasonable idea with partial support, not a demonstrated mechanism.',
      },
      {
        kind: 'p',
        html: 'There is a more uncomfortable issue. Brain-wide association studies relating individual differences in imaging measures to individual differences in behaviour or symptoms need samples in the thousands to produce stable estimates, because the true effects are small and the measurements are noisy. A large proportion of the published literature used samples of twenty to fifty per group. In that regime, the findings that reach significance are systematically inflated, and the direction of a result can flip between samples.',
      },
    ],
    deepDive: [
      {
        kind: 'list',
        items: [
          'Head motion correlates with clinical state and produces systematic, distance-dependent artefacts in connectivity estimates. People who are agitated, uncomfortable or heavier move more.',
          'Analytic flexibility is enormous: a single dataset can be processed in thousands of defensible ways, and different pipelines produce different answers from the same scans.',
          'Medication, sleep, caffeine and time of day all affect the signal, and are rarely controlled.',
          'Publication bias toward positive findings compounds all of the above.',
        ],
      },
      {
        kind: 'p',
        html: 'None of this means functional imaging is useless. It means the credible findings are those from large consortium samples with preregistered analyses and independent replication — which is why this course cites ENIGMA structural work and the Dinga reanalysis more readily than individually striking small studies.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'What good practice now looks like',
        html: 'Preregistration of the analysis plan; sample sizes in the hundreds or thousands; held-out validation sets for any prediction claim; reporting effect sizes with confidence intervals rather than p-values alone; sharing data and code. When you encounter a connectivity claim, check how many of these are present before deciding what to believe.',
      },
    ],
    experiment: {
      lab: 'brain',
      preset: 'sgacc,dlpfc',
      intro: 'Display the default mode and control networks together, then switch between the anatomy and evidence overlays to see how differently the same regions look depending on what you are asking about them.',
      tasks: [{ id: 'pathway', text: 'Show the default mode and control network pathways' }],
    },
    checks: ['net-c1'],
    keyPoints: [
      'Functional connectivity is a correlation between haemodynamic signals, not an observation of anatomical connection.',
      'The default-mode/rumination link is plausible and partially supported, not demonstrated.',
      'Brain-wide association effects are small; samples of tens cannot estimate them reliably.',
      'Head motion, analytic flexibility and medication confound much of the published record.',
      'Credible claims come with large samples, preregistration and independent replication.',
    ],
    refs: ['greicius2007', 'sheline2009', 'kaiser2015', 'hamilton2012', 'drysdale2017', 'dinga2019'],
    quiz: ['net-q1', 'net-q2', 'net-q3'],
    concepts: ['connectivity', 'default-mode', 'methodology', 'replication'],
  },

  {
    id: 'serotonin-story',
    module: 3,
    title: 'Serotonin: the whole story, carefully',
    summary: 'Synthesis to receptor to reuptake, what the chemical-imbalance claim asserted, what the evidence shows, and why the 2022 umbrella review caused an argument that is still going.',
    minutes: 30,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Trace serotonin from tryptophan to postsynaptic signalling',
      'State precisely what the monoamine hypothesis claimed',
      'Summarise the evidence for and against a serotonin deficiency in depression',
      'Explain why SSRIs working does not establish that serotonin was low',
    ],
    lecture: [
      {
        kind: 'levels',
        title: 'Serotonin, at three depths',
        levels: {
          intuitive:
            'Serotonin is a chemical messenger that some neurons release to influence others. Most antidepressants increase how much of it is available between neurons. That is not the same as saying people with depression are short of it.',
          scientific:
            'Serotonin (5-HT) is synthesised from dietary tryptophan: tryptophan hydroxylase converts it to 5-HTP, which is decarboxylated to 5-HT, packaged into vesicles by VMAT2 and released on firing. Nearly all forebrain serotonin comes from a small population of neurons in the raphe nuclei projecting diffusely throughout the brain. It acts at fourteen receptor subtypes, some excitatory and some inhibitory, pre- and postsynaptic. Signalling is terminated mainly by the serotonin transporter (SERT), which SSRIs block.',
          advanced:
            'Tryptophan competes with other large neutral amino acids for transport across the blood–brain barrier, so brain availability depends on the ratio rather than on absolute intake; this is the basis of acute tryptophan depletion studies. Tryptophan is also the substrate for the kynurenine pathway, which consumes the great majority of it and is upregulated by inflammatory signalling through IDO — the link to Module 6. The 5-HT1A autoreceptor on raphe somata inhibits firing, so acute SERT blockade raises somatodendritic serotonin, activates the autoreceptor and initially suppresses raphe output; the autoreceptor desensitises over one to three weeks, and the restoration of firing in the presence of blocked reuptake is the classical explanation for the therapeutic delay. Downstream, chronic treatment increases cAMP–PKA–CREB signalling and BDNF expression, connecting this module to Module 4.',
        },
      },
      {
        kind: 'figure',
        figure: 'serotonin-pathway',
        caption: 'The serotonin pathway as an interactive graph. Open the pathway explorer to step through it and block individual steps.',
      },
      {
        kind: 'p',
        html: 'The monoamine hypothesis was formulated by Schildkraut in 1965 and Coppen in 1967. It emerged from two clinical observations: reserpine, which depletes monoamines, could produce depressed states; and iproniazid and imipramine, which raise monoamine levels, relieved depression. The inference was that depression involves a deficiency of monoamines at functionally important receptor sites.',
      },
      {
        kind: 'callout',
        title: 'What the original hypothesis actually said',
        html: 'Schildkraut explicitly described it as "at best a reductionistic oversimplification of a very complex biological state" and framed it as a research programme rather than a finding. The flat chemical-imbalance claim that reached the public was never the scientific position; it was a marketing and explanatory simplification that outlived the evidence.',
      },
      {
        kind: 'hypotheses',
        items: [
          {
            name: 'Depression is caused by low serotonin',
            idea: 'A deficiency in serotonergic transmission produces depressive symptoms; antidepressants correct it.',
            support: 'SSRIs are effective for many people; tryptophan depletion can transiently lower mood in people with a history of depression or a family history.',
            against: 'No consistent difference in serotonin metabolites, receptor binding or transporter levels between depressed and non-depressed people; depletion does not lower mood in healthy people without such a history; tianeptine, which has been described as enhancing rather than blocking reuptake, also has antidepressant effects.',
            evidence: 'controversial',
          },
          {
            name: 'Serotonergic drugs work by changing emotional processing',
            idea: 'SSRIs shift the balance of automatic emotional processing toward positive stimuli within hours; mood change follows as the person re-learns from a changed stream of experience.',
            support: 'A single dose shifts face-emotion recognition and amygdala reactivity in both patients and healthy volunteers, long before any mood change; the model predicts the delay without requiring a deficiency.',
            against: 'The link from early processing change to later clinical response is supported but not conclusively established; much of the work comes from one research group and its collaborators.',
            evidence: 'emerging',
          },
          {
            name: 'Serotonergic drugs work by promoting plasticity',
            idea: 'Chronic treatment raises BDNF-TrkB signalling and reopens a period of heightened plasticity, so outcome depends on what the person experiences during it.',
            support: 'Antidepressants bind TrkB directly; fluoxetine restores ocular-dominance plasticity in adult rodents; environment determines outcome in animal studies.',
            against: 'Almost entirely rodent evidence; human BDNF measurements are peripheral and unreliable.',
            evidence: 'emerging',
          },
        ],
      },
      {
        kind: 'claim',
        claim: {
          text: 'There is no consistent evidence that depression is caused by low serotonin concentration or activity.',
          evidence: 'strong',
          source: 'mixed',
          refs: ['moncrieff2022', 'cowen2015', 'jauhar2023'],
        },
      },
      {
        kind: 'p',
        html: 'Moncrieff and colleagues published an umbrella review in 2022 concluding that the main areas of serotonin research provided no consistent support for a serotonin deficiency. The underlying scientific point had been made before — Cowen and Browning said much the same in 2015 — but the paper was reported as though it undermined antidepressants themselves, and provoked a substantial published response. Jauhar and colleagues criticised the review\'s methods and inclusion decisions, and argued that the serotonin deficiency framing had long been a straw man among researchers.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'The logical point worth extracting',
        html: 'Whether a drug works and what caused the condition are separate questions. Aspirin relieves headaches; headaches are not caused by an aspirin deficiency. If serotonin is not depleted in depression, SSRIs may still work — by altering emotional processing, by promoting plasticity, or by mechanisms not yet described. Equally, the fact that SSRIs raise synaptic serotonin is not evidence that it was low.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Acute tryptophan depletion is the closest thing the field has to an experiment on this question. Participants drink an amino-acid mixture lacking tryptophan, which lowers plasma tryptophan by around 80% within hours and reduces brain serotonin synthesis. The results are informative precisely because they are conditional: healthy volunteers with no family history generally show little or no mood change; people in remission from depression, particularly those who recovered on an SSRI, often show a transient return of symptoms.',
      },
      {
        kind: 'p',
        html: 'The best reading of that pattern is a vulnerability one. Serotonergic function is not what differs; what differs is how the system responds when it is perturbed. That is a more subtle claim than a deficiency, and it is harder to test.',
      },
      {
        kind: 'table',
        head: ['Line of evidence', 'What was found', 'What it supports'],
        rows: [
          ['CSF 5-HIAA (metabolite)', 'No consistent difference between depressed and control groups; some association with impulsivity and suicide attempts independent of diagnosis', 'Against a simple deficiency'],
          ['SERT binding (PET/SPECT)', 'Inconsistent, with small and conflicting effects', 'Against a simple deficiency'],
          ['5-HT1A receptor binding', 'Some reports of altered binding; results depend heavily on the radioligand and the reference region', 'Inconclusive'],
          ['Tryptophan depletion', 'Mood lowering mainly in those with a personal or family history', 'A conditional vulnerability, not a deficiency'],
          ['SSRI efficacy', 'Real, modest, averaged over trials', 'That the drugs work; silent on cause'],
          ['Genetics of SERT (5-HTTLPR)', 'No reliable main effect or interaction in large samples', 'Against a serotonergic genetic account'],
        ],
      },
    ],
    experiment: {
      lab: 'synapse',
      preset: 'ssri',
      intro:
        'Run the synapse with a transporter blocker. Watch the cleft concentration rise within seconds, then switch to the weeks-of-treatment view and watch what takes three weeks: autoreceptor desensitisation and downstream plasticity. The gap between those two timescales is the central puzzle of this module.',
      tasks: [
        { id: 'ssri', text: 'Apply an SSRI and observe the immediate change in cleft serotonin' },
        { id: 'timecourse', text: 'Switch to the weeks view and identify what changes slowly' },
        { id: 'depletion', text: 'Run the depletion preset and compare' },
      ],
    },
    checks: ['ser-c1', 'ser-c2'],
    practical: {
      scenario:
        'A news article reports: "Scientists find depression is not caused by a chemical imbalance — so why are millions taking antidepressants?" It cites the 2022 umbrella review and quotes a patient who says they feel misled.',
      questions: ['ser-p1', 'ser-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Serotonin is synthesised from tryptophan, released from raphe projections, acts at fourteen receptor subtypes and is cleared by SERT.',
      'SSRIs raise cleft serotonin within hours; clinical benefit takes weeks, and explaining that gap is the real problem.',
      'There is no consistent evidence of a serotonin deficiency in depression.',
      'Drug efficacy is not evidence about aetiology: aspirin relieving a headache says nothing about aspirin deficiency.',
      'Tryptophan depletion lowers mood mainly in people with a personal or family history — a vulnerability, not a deficit.',
    ],
    refs: ['schildkraut1965', 'coppen1967', 'moncrieff2022', 'jauhar2023', 'cowen2015', 'ruhe2007', 'meyer2004', 'harmer2009'],
    quiz: ['ser-q1', 'ser-q2', 'ser-q3', 'ser-q4', 'ser-q5'],
    concepts: ['serotonin', 'monoamine-hypothesis', 'ssri-mechanism', 'correlation-causation'],
  },

  {
    id: 'glutamate-and-rapid',
    module: 3,
    title: 'Glutamate, GABA and rapid-acting antidepressants',
    summary: 'Ketamine changes mood in hours, which no monoamine account predicted. What that revealed about the mechanism, and what remains unsettled.',
    minutes: 24,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'Describe glutamate and GABA signalling and why they were overlooked for so long',
      'Explain the leading mechanistic accounts of ketamine\'s antidepressant effect',
      'Distinguish established clinical findings from mechanistic hypotheses',
      'Explain why ketamine trials are so difficult to blind',
    ],
    lecture: [
      {
        kind: 'p',
        html: 'Glutamate is the main excitatory transmitter in the brain and GABA the main inhibitory one. Between them they account for the overwhelming majority of synapses; the monoamines are a thin modulatory layer on top. For forty years depression research concentrated on the thin layer, largely because that is where the available drugs acted.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'A single subanaesthetic dose of ketamine produces an antidepressant effect within hours in many people with treatment-resistant depression.',
          evidence: 'established',
          source: 'human-interventional',
          refs: ['berman2000', 'zarate2006', 'murrough2013'],
        },
      },
      {
        kind: 'p',
        html: 'Berman and colleagues reported this in a small crossover study in 2000; Zarate and colleagues replicated it in a randomised placebo-controlled crossover trial in 2006. The effect is large, it appears within hours rather than weeks, and it occurs in people who have not responded to multiple conventional treatments. It also fades: most people relapse within one to two weeks of a single infusion, which is why maintenance strategies and the esketamine nasal formulation exist.',
      },
      {
        kind: 'figure',
        figure: 'ketamine-mechanism',
        caption: 'The proposed route from NMDA receptor blockade to new synapses, and the time course after a single infusion.',
      },
      {
        kind: 'levels',
        title: 'How it might work',
        levels: {
          intuitive:
            'Ketamine blocks a receptor that normally lets a dampening circuit work. Removing the damper lets activity surge briefly, and the surge triggers the cell to build new connections.',
          scientific:
            'Ketamine antagonises NMDA receptors preferentially on GABAergic interneurons, which disinhibits pyramidal cells and produces a glutamate burst. AMPA receptor activation follows, triggering BDNF release, TrkB activation and mTORC1 signalling, which increases synaptic protein synthesis and spine formation in prefrontal cortex within hours. Blocking AMPA receptors, BDNF signalling or mTOR prevents the antidepressant-like effect in rodents.',
          advanced:
            'The account above is not uncontested. Zanos and colleagues reported that a metabolite, (2R,6R)-hydroxynorketamine, produced antidepressant-like effects in mice without NMDA receptor inhibition, implicating AMPA-dependent mechanisms directly; that finding has itself been disputed. Separately, ketamine suppresses NMDA-receptor-dependent burst firing in the lateral habenula, which would relieve habenular inhibition of monoaminergic nuclei. A third line of evidence suggests antidepressants of several classes bind TrkB directly and allosterically facilitate BDNF signalling. These accounts are not mutually exclusive and the field has not settled among them.',
        },
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'The blinding problem is not a technicality',
        html: 'Ketamine produces unmistakable dissociation. Participants and raters can usually tell who received it, which inflates apparent efficacy through expectancy. Trials using midazolam as an active comparator — which produces some sedation — still show a ketamine advantage, which is reassuring but not decisive. Any trial of a drug with obvious acute psychoactive effects faces this, and it applies equally to psilocybin in Module 15.',
      },
      {
        kind: 'p',
        html: 'The GABA side has produced a second rapid-acting class. Brexanolone and zuranolone are neuroactive steroids acting as positive allosteric modulators at GABA-A receptors, developed for postpartum depression on the hypothesis that the abrupt fall in allopregnanolone after delivery contributes to it. Both are approved for that indication, with onset over days rather than weeks. Zuranolone\'s trial programme in major depression outside the postpartum period produced less consistent results.',
      },
    ],
    deepDive: [
      {
        kind: 'table',
        head: ['Claim about ketamine', 'Status'],
        rows: [
          ['Produces rapid, large antidepressant effects in treatment-resistant depression', 'Established — multiple randomised controlled trials'],
          ['Effects of a single dose typically fade within one to two weeks', 'Established'],
          ['Reduces suicidal ideation rapidly, partly independently of overall mood change', 'Strong evidence'],
          ['Works through a glutamate burst, AMPA activation, BDNF and mTOR signalling', 'Strong preclinical support; direct human evidence limited'],
          ['Works through its hydroxynorketamine metabolite independently of NMDA blockade', 'Contested — the original finding has not been consistently replicated'],
          ['Works by suppressing lateral habenula bursting', 'Emerging, mainly rodent'],
          ['Repeated long-term use is safe and effective as maintenance', 'Not established — long-term safety data are limited; bladder toxicity and dependence are documented with recreational use'],
        ],
      },
      {
        kind: 'callout',
        tone: 'rose',
        title: 'What this does not license',
        html: 'The strength of the acute evidence has been used to promote ketamine clinics offering repeated infusions on protocols with no trial support. The approved esketamine product is restricted to supervised administration for a reason: dissociation, blood pressure elevation and abuse potential are real. Distinguishing a well-evidenced acute effect from an unevidenced long-term treatment model is exactly the kind of distinction this course is for.',
      },
      {
        kind: 'p',
        html: 'The conceptual legacy matters more than any single drug. Before ketamine, the delay to antidepressant effect was treated as a fact of nature — something about the biology simply took weeks. Ketamine showed that was wrong, and redirected the field toward plasticity mechanisms, which is where Module 4 begins.',
      },
    ],
    experiment: {
      lab: 'plasticity',
      preset: 'compare',
      intro:
        'Compare four treatment routes from one stressed dendrite: no treatment, a BDNF-mediated route, an mTOR-mediated route and exercise. Watch how differently the trajectories begin even where they end up in a similar place.',
      tasks: [
        { id: 'compare', text: 'Run the treatment comparison' },
        { id: 'ltp', text: 'Run the LTP protocol and compare stressed with unstressed' },
      ],
    },
    checks: ['glu-c1', 'glu-c2'],
    keyPoints: [
      'Glutamate and GABA carry most synaptic transmission; monoamines modulate.',
      'Ketamine produces rapid antidepressant effects in treatment-resistant depression — established in randomised trials.',
      'The dominant mechanistic account runs through disinhibition, AMPA activation, BDNF and mTOR, and is supported mainly by rodent work.',
      'Alternative accounts — the hydroxynorketamine metabolite, habenular burst suppression, direct TrkB binding — remain unresolved.',
      'Dissociation makes blinding unreliable, so some of the measured effect is expectancy.',
    ],
    refs: ['berman2000', 'zarate2006', 'murrough2013', 'li2010', 'autry2011', 'zanos2016', 'yang2018', 'casarotto2021', 'popova2019', 'meltzerbrody2018'],
    quiz: ['glu-q1', 'glu-q2', 'glu-q3', 'glu-q4'],
    concepts: ['glutamate', 'ketamine', 'plasticity', 'blinding'],
  },
]
