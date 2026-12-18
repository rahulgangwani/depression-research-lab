import type { Lesson } from '../types'

const REVIEWED = '2026-12-16'

/** Modules 4–8: plasticity, stress, inflammation, genetics, sleep and metabolism. */
export const SYSTEMS_LESSONS: Lesson[] = [
  {
    id: 'plasticity-basics',
    module: 4,
    title: 'Synapses, spines and the neurotrophic hypothesis',
    summary: 'Chronic stress retracts dendrites and removes spines; treatments that help appear to restore them. The most productive hypothesis in the field, and mostly demonstrated in rodents.',
    minutes: 24,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Explain long-term potentiation and depression as the units of synaptic change',
      'Describe what chronic stress does to dendritic architecture',
      'State the neurotrophic hypothesis precisely and identify what supports each part',
      'Distinguish the rodent evidence from the human evidence',
    ],
    lecture: [
      {
        kind: 'levels',
        title: 'What plasticity means here',
        levels: {
          intuitive:
            'Connections between neurons get stronger when they are used together and weaker when they are not, and new connections can form. Stress appears to push this process toward loss, and some treatments appear to push it back.',
          scientific:
            'Long-term potentiation is a lasting increase in synaptic strength after correlated pre- and postsynaptic activity, demonstrated by Bliss and Lømo in 1973 in rabbit hippocampus. It depends on NMDA receptor activation, calcium influx and AMPA receptor insertion, and is accompanied by structural change: dendritic spines enlarge, new spines form, unused spines retract. Chronic stress in rodents reliably reduces apical dendritic length and spine density in hippocampal CA3 and medial prefrontal cortex while increasing dendritic complexity in the amygdala.',
          advanced:
            'The structural changes are bidirectional and regionally specific, which is why "stress damages the brain" is too crude. McEwen\'s work framed this as remodelling rather than damage: the hippocampal and prefrontal changes reverse after the stressor ends in young animals, and the amygdala changes do not reverse as readily. At the molecular level, BDNF binding to TrkB activates three cascades — PLCγ, PI3K-Akt-mTOR and MAPK-ERK — converging on CREB-dependent transcription and local protein synthesis in dendrites. The val66met polymorphism in BDNF impairs activity-dependent secretion and has been associated with hippocampal volume and memory performance, though its association with depression itself is inconsistent across large samples.',
        },
      },
      {
        kind: 'figure',
        figure: 'stress-spines',
        caption: 'What chronic stress does to dendrites in rodents, region by region, and the BDNF signalling cascade the neurotrophic hypothesis rests on.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'Chronic stress reduces dendritic branching and spine density in rodent hippocampus and prefrontal cortex, and these changes are at least partly reversible.',
          evidence: 'established',
          source: 'animal',
          refs: ['mcewen1998', 'duman2012'],
        },
      },
      {
        kind: 'claim',
        claim: {
          text: 'The same process occurs in people with depression and is corrected by treatment.',
          evidence: 'hypothesis',
          source: 'mixed',
          refs: ['holmes2019', 'molendijk2014'],
        },
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Read those two claims together',
        html: 'The first is as solid as findings get in this literature. The second is the inference everyone wants to make from it, and it is supported by indirect human evidence only: peripheral BDNF measurements of doubtful validity, post-mortem gene expression in small samples, and one PET study of synaptic density in a few dozen people. Calling it a hypothesis is not pedantry — it is the correct evidence grade.',
      },
      {
        kind: 'p',
        html: 'The neurotrophic hypothesis, as Duman and Monteggia formulated it, has four parts: stress reduces BDNF expression in hippocampus and prefrontal cortex; reduced BDNF signalling impairs synaptic maintenance and produces depressive-like states; antidepressant treatment increases BDNF expression; and the behavioural effect of antidepressants requires BDNF signalling. Each part has direct experimental support in rodents, including the strongest kind: blocking BDNF or TrkB prevents the antidepressant-like effect of the drugs.',
      },
      {
        kind: 'table',
        head: ['Human evidence line', 'Finding', 'Problem with it'],
        rows: [
          ['Serum/plasma BDNF', 'Lower in depression, rising with treatment, in meta-analysis', 'Most blood BDNF comes from platelets; the relationship to brain BDNF is unestablished; Molendijk and colleagues found effect sizes shrinking over time with evidence of publication bias'],
          ['Post-mortem expression', 'Reduced BDNF and TrkB mRNA in prefrontal cortex and hippocampus in some series', 'Small samples; confounded by agonal state, medication and cause of death'],
          ['PET synaptic density (SV2A)', 'Lower synaptic density in prefrontal and hippocampal regions, correlating with symptom severity', 'A few dozen participants; cross-sectional; cannot establish direction'],
          ['Structural MRI', 'Small average reductions in hippocampal and prefrontal volume', 'Effect sizes around d = −0.1 to −0.2; cannot be read as synapse loss'],
          ['Ketamine plasticity mechanism', 'Rapid spine formation in rodents; human evidence indirect', 'No way to observe spine formation in a living human brain'],
        ],
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'There is a reframing of the hypothesis worth knowing, because it changes what it predicts. Castrén and colleagues argue that antidepressants do not directly improve mood; they reopen a window of heightened plasticity, during which the brain becomes more responsive to environmental input. On that account the drug is permissive and the environment is instructive — the outcome depends on what the person experiences while the window is open.',
      },
      {
        kind: 'p',
        html: 'The supporting evidence is striking. Fluoxetine restores ocular-dominance plasticity in adult rodents, reopening a developmental critical period thought to be closed. Vetencourt and colleagues showed the effect depended on reduced intracortical inhibition. And in rodent studies where fluoxetine was combined with an enriched or a stressful environment, outcome followed the environment: the drug amplified whichever direction the environment pushed.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'Why this reframing matters clinically',
        html: 'If it is right, combining medication with psychotherapy or behavioural change is not merely additive — the drug makes the behavioural intervention more effective, and a drug given in an unchanged adverse environment may do less. It also offers an explanation for why some people feel worse initially. This remains a hypothesis built mainly on animal work, but it generates testable predictions, which the simple deficiency model never did.',
      },
    ],
    experiment: {
      lab: 'plasticity',
      preset: 'dendrite',
      intro:
        'Run the dendrite under stress and watch spines retract, then add BDNF or mTOR signalling and step forward in time. Pay attention to how slow the structural recovery is compared with how fast you changed the parameter — that mismatch is the model\'s explanation for the therapeutic delay.',
      tasks: [
        { id: 'stress', text: 'Raise stress and advance several weeks' },
        { id: 'restore', text: 'Add BDNF or mTOR signalling and observe the recovery' },
        { id: 'compare', text: 'Run the four-route treatment comparison' },
      ],
    },
    checks: ['pla-c1', 'pla-c2'],
    practical: {
      scenario:
        'A simulated study measures serum BDNF in 40 people with depression and 40 controls, finds it lower in the depressed group (p = 0.04), and the press release states that "depression depletes the brain\'s growth factor, and antidepressants replenish it".',
      questions: ['pla-p1', 'pla-p2'],
      synthetic: true,
    },
    keyPoints: [
      'LTP and structural spine change are the units in which experience alters circuits.',
      'Chronic stress reliably remodels dendrites in rodents — reducing them in hippocampus and prefrontal cortex, increasing them in amygdala.',
      'The neurotrophic hypothesis has direct causal support in rodents and indirect support in humans.',
      'Serum BDNF is a poor proxy for brain BDNF, and its effect sizes have shrunk as studies grew.',
      'The plasticity-window reframing predicts that environment during treatment matters, which the deficiency model never did.',
    ],
    refs: ['bliss1973', 'mcewen1998', 'duman2012', 'nibuya1995', 'molendijk2014', 'holmes2019', 'casarotto2021', 'egan2003'],
    quiz: ['pla-q1', 'pla-q2', 'pla-q3', 'pla-q4'],
    concepts: ['plasticity', 'bdnf', 'animal-vs-human', 'evidence-grading'],
  },

  {
    id: 'neurogenesis-debate',
    module: 4,
    title: 'Adult neurogenesis: an unresolved argument worth watching',
    summary: 'Whether adult humans grow new hippocampal neurons at all is disputed by competent researchers using good methods who reach opposite conclusions. A case study in how science handles contradiction.',
    minutes: 16,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'State what adult hippocampal neurogenesis would mean for depression theory',
      'Summarise the opposing 2018 findings and the methodological reasons they differ',
      'Explain what the Santarelli result did and did not show',
      'Hold two contradictory findings in mind without collapsing to one',
    ],
    lecture: [
      {
        kind: 'p',
        html: 'In rodents, new neurons are generated throughout life in the dentate gyrus of the hippocampus. Chronic stress reduces the rate; antidepressant treatment increases it. Santarelli and colleagues then showed something stronger: irradiating the hippocampus to block neurogenesis abolished the behavioural effects of fluoxetine and imipramine in mice. That is a causal result, and it made neurogenesis central to the neurotrophic account.',
      },
      {
        kind: 'callout',
        title: 'What that experiment showed, precisely',
        html: 'It showed that in mice, in those behavioural tests, the drug effect required neurogenesis. It did not show that reduced neurogenesis causes depression, that the behavioural tests model depression, or that any of this transfers to humans. Each of those is a separate claim needing separate evidence.',
      },
      {
        kind: 'figure',
        figure: 'neurogenesis-dispute',
        caption: 'A causal result in mice, then two 2018 human studies reaching opposite conclusions with overlapping methods.',
      },
      {
        kind: 'hypotheses',
        items: [
          {
            name: 'Adult human hippocampal neurogenesis does not meaningfully occur',
            idea: 'Neurogenesis declines sharply during childhood and is undetectable in adults.',
            support: 'Sorrells and colleagues (2018) found no immature neurons in adult human dentate gyrus across 37 post-mortem and 22 surgical samples, with a sharp decline through childhood.',
            against: 'Detection depends on tissue fixation and post-mortem interval; absence of a marker is not absence of the cells.',
            evidence: 'controversial',
          },
          {
            name: 'It continues throughout life',
            idea: 'Thousands of new neurons are added daily into old age, with declining angiogenesis but preserved neurogenesis.',
            support: 'Boldrini and colleagues (2018) found similar numbers of intermediate progenitors and immature neurons from age 14 to 79 in 28 carefully processed samples; carbon-14 dating work also supports ongoing turnover.',
            against: 'Marker specificity is contested; some markers label cells that are not newly born neurons.',
            evidence: 'controversial',
          },
        ],
      },
      {
        kind: 'p',
        html: 'These two papers appeared within weeks of each other in 2018, in Nature and Cell Stem Cell respectively, from strong groups using overlapping methods and reaching opposite conclusions. The disagreement turns on technical questions: how quickly tissue was fixed, which antibodies were used, what counts as an immature neuron, and how to interpret the absence of staining.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'How to hold a live controversy',
        html: 'The correct position is not to pick the paper you prefer, and not to conclude that nothing can be known. It is to say: competent groups disagree, the disagreement is methodological and identifiable, and the question is open. Any claim that depends on adult human neurogenesis — including some popular accounts of how antidepressants work — inherits that uncertainty.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Even if adult human neurogenesis is real, the quantities matter. The rodent dentate gyrus adds new neurons at a rate that is substantial relative to the structure; the carbon-14 estimates for humans suggest a far smaller proportional turnover. A mechanism can be real and still too small to carry the explanatory weight placed on it.',
      },
      {
        kind: 'p',
        html: 'There is also a timing problem. Neurogenesis takes weeks: a newly generated cell needs around four to eight weeks to mature and integrate. That matches the antidepressant delay neatly, which is part of the hypothesis\'s appeal — and it cannot account for ketamine, which acts in hours. Any complete account now needs at least two mechanisms operating on different timescales.',
      },
    ],
    checks: ['neu-c1'],
    keyPoints: [
      'Rodent adult hippocampal neurogenesis is established; stress reduces it and antidepressants increase it.',
      'Blocking neurogenesis abolished antidepressant behavioural effects in mice — a causal result in mice, in those tests.',
      'Whether adult humans show meaningful hippocampal neurogenesis is genuinely disputed, on identifiable methodological grounds.',
      'The maturation timescale fits the antidepressant delay but cannot explain ketamine.',
      'A live controversy should be held as open, not resolved by preference.',
    ],
    refs: ['santarelli2003', 'sorrells2018', 'boldrini2018', 'duman2012'],
    quiz: ['neu-q1', 'neu-q2', 'neu-q3'],
    concepts: ['neurogenesis', 'controversy', 'animal-vs-human', 'replication'],
  },

  {
    id: 'hpa-axis',
    module: 5,
    title: 'The HPA axis and the cortisol story',
    summary: 'CRH, ACTH, cortisol, and the feedback loop whose failure was psychiatry\'s most promising biomarker — until it wasn\'t.',
    minutes: 26,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Trace the HPA axis from hypothalamus to adrenal cortex and back',
      'Explain glucocorticoid receptor resistance and what evidence supports it',
      'Describe the dexamethasone suppression test and why it failed as a diagnostic',
      'Define allostatic load and distinguish it from chronic stress',
    ],
    lecture: [
      {
        kind: 'levels',
        title: 'The axis',
        levels: {
          intuitive:
            'A threat makes the hypothalamus release a hormone, which makes the pituitary release another, which makes the adrenal glands release cortisol. Cortisol mobilises energy and then switches the whole chain off. In depression the switching-off step appears to work less well in some people.',
          scientific:
            'Paraventricular hypothalamic neurons release corticotropin-releasing hormone and vasopressin into the portal circulation; the anterior pituitary releases ACTH; the adrenal cortex releases cortisol. Cortisol feeds back at pituitary, hypothalamus and hippocampus through glucocorticoid and mineralocorticoid receptors to terminate the response. The system also has a strong circadian rhythm, peaking shortly after waking and reaching its nadir around midnight.',
          advanced:
            'Mineralocorticoid receptors have roughly tenfold higher affinity than glucocorticoid receptors, so they are substantially occupied at basal levels and set the tone of the system, while glucocorticoid receptors are recruited at stress levels and drive negative feedback. Feedback operates on at least three timescales: rapid non-genomic membrane effects within minutes, intermediate genomic effects over hours, and slow effects on receptor expression over days. Chronic exposure downregulates hippocampal glucocorticoid receptors, which weakens feedback — a mechanism that is self-reinforcing, since weaker feedback means more exposure.',
        },
      },
      {
        kind: 'figure',
        figure: 'hpa-axis',
        caption: 'The hypothalamic–pituitary–adrenal axis and its negative feedback loop. In some people with depression the feedback works less well.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'Cortisol levels are modestly elevated on average in depression, with the effect concentrated in melancholic, psychotic and older inpatient samples.',
          evidence: 'strong',
          source: 'human-observational',
          refs: ['stetler2011', 'pariante2008'],
        },
      },
      {
        kind: 'p',
        html: 'Stetler and Miller\'s meta-analysis of over 350 studies found higher cortisol in depression with a small effect size overall, and considerably larger effects in melancholic and psychotic presentations, in inpatients, and in older samples. Outpatient samples with atypical features often show flattened or even lower cortisol. This is the heterogeneity problem of Module 1 appearing as a measurement result.',
      },
      {
        kind: 'callout',
        tone: 'rose',
        title: 'The dexamethasone suppression test: the most instructive failure in psychiatry',
        html: 'Give 1 mg of dexamethasone at 11pm. In an intact system it binds pituitary glucocorticoid receptors and suppresses cortisol the following day. Carroll and colleagues reported in 1981 that a substantial proportion of patients with melancholic depression failed to suppress, and proposed it as a diagnostic laboratory test. For a few years it was used as one. Sensitivity turned out to be around 40–50%, specificity was poor against other psychiatric conditions, and non-suppression occurred in many medical conditions and with many medications. It was abandoned for diagnosis.',
      },
      {
        kind: 'p',
        html: 'The lesson is not that the biology was wrong. Non-suppression is a real phenomenon reflecting real feedback impairment, it tracks episode state, and it has some prognostic value for relapse. The test failed because it could not do what a diagnostic test must do: separate individuals reliably. Work through the biomarker lab if you want to see exactly why a real group difference of this size cannot classify people.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Allostatic load is the cumulative physiological cost of repeated adaptation. McEwen\'s formulation distinguishes four patterns: repeated hits from multiple stressors, failure to habituate to a repeated stressor, failure to shut off a response once the stressor has ended, and an inadequate response that lets other systems overcompensate. Operationalised as a composite index across cardiovascular, metabolic, inflammatory and neuroendocrine measures, it predicts mortality and morbidity better than any single component.',
      },
      {
        kind: 'callout',
        title: 'Why the HPA axis connects to everything else in this course',
        html: 'Cortisol suppresses immune function acutely but chronic exposure produces glucocorticoid resistance in immune cells, which permits inflammation — the bridge to Module 6. Glucocorticoids reduce BDNF expression and dendritic complexity in hippocampus — Module 4. The axis is under direct circadian control and is disrupted by sleep loss — Module 8. And early adversity is associated with lasting changes in its regulation — the next lesson.',
      },
      {
        kind: 'p',
        html: 'A final caution on measurement. Cortisol can be sampled in saliva, serum, urine or hair, and these capture different things: salivary samples capture free cortisol at a moment and are exquisitely sensitive to waking time, hair captures cumulative exposure over months. Many inconsistencies in this literature are measurement artefacts — particularly for the cortisol awakening response, which requires precisely timed samples that participants frequently get wrong.',
      },
    ],
    experiment: {
      lab: 'hpa',
      preset: 'dst',
      intro:
        'Run the dexamethasone suppression test in the stress lab with normal feedback, then reduce glucocorticoid receptor sensitivity and run it again. Then look at what the two curves would mean if all you had was a single blood sample from each of a hundred people.',
      tasks: [
        { id: 'acute', text: 'Run an acute stressor and note the recovery time' },
        { id: 'chronic', text: 'Run chronic stress and watch receptor sensitivity fall' },
        { id: 'dst', text: 'Run the dexamethasone suppression test in both states' },
      ],
    },
    checks: ['hpa-c1', 'hpa-c2'],
    practical: {
      scenario:
        'A simulated clinic proposes using morning salivary cortisol to decide which patients should be offered an antidepressant. In their sample, mean cortisol was 15% higher in the depressed group (p < 0.001, n = 600, d = 0.31).',
      questions: ['hpa-p1', 'hpa-p2'],
      synthetic: true,
    },
    keyPoints: [
      'The HPA axis is a negative-feedback loop; its impairment in depression is a feedback problem, not simply "too much cortisol".',
      'Average cortisol elevation is modest and concentrated in melancholic, psychotic, inpatient and older samples.',
      'The dexamethasone suppression test measured something real and still failed as a diagnostic because it could not classify individuals.',
      'Allostatic load describes cumulative multi-system cost, not just chronic stress exposure.',
      'Sampling method and timing explain a large share of the inconsistency in this literature.',
    ],
    refs: ['holsboer2000', 'pariante2008', 'stetler2011', 'carroll1981', 'mcewen1998', 'gupta2007'],
    quiz: ['hpa-q1', 'hpa-q2', 'hpa-q3', 'hpa-q4'],
    concepts: ['hpa-axis', 'cortisol', 'biomarker-failure', 'allostatic-load'],
  },

  {
    id: 'early-adversity',
    module: 5,
    title: 'Early adversity, life events and stress sensitisation',
    summary: 'Childhood maltreatment is among the strongest known risk factors. What it does to the stress system, how life events trigger episodes, and why the triggers matter less as episodes accumulate.',
    minutes: 20,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'State the magnitude of the association between childhood adversity and later depression',
      'Describe the stress-sensitisation and kindling models',
      'Explain why adversity research cannot easily establish causation, and what helps',
      'Identify what early adversity predicts about treatment response',
    ],
    lecture: [
      {
        kind: 'claim',
        claim: {
          text: 'Childhood maltreatment is associated with roughly a doubling of the risk of depression, and with worse course and poorer treatment response once depression occurs.',
          evidence: 'established',
          source: 'human-observational',
          refs: ['nanni2012', 'felitti1998'],
        },
      },
      {
        kind: 'p',
        html: 'Nanni and colleagues\' meta-analysis found childhood maltreatment associated with recurrent and persistent depressive episodes and with a roughly 1.4-fold increased risk of non-response or non-remission to treatment. The Adverse Childhood Experiences study established a dose–response relationship across many health outcomes: more categories of adversity, higher risk, with no apparent threshold.',
      },
      {
        kind: 'p',
        html: 'The mechanistic work points at the stress axis. Heim and colleagues found that women with a history of childhood abuse showed markedly greater ACTH and cortisol responses to a laboratory stressor than controls, with the largest responses in those who were also currently depressed. Rodent work provides a candidate mechanism: variation in maternal care alters methylation at a glucocorticoid receptor promoter, reducing receptor expression and amplifying stress responses for life — and a histone deacetylase inhibitor reverses it in adults.',
      },
      {
        kind: 'levels',
        title: 'Stress sensitisation and kindling',
        levels: {
          intuitive:
            'The first episode of depression usually follows something difficult. Later episodes need less and less of a trigger, and eventually may arrive with none at all.',
          scientific:
            'Post\'s kindling hypothesis proposed that each episode lowers the threshold for the next. Kendler and colleagues tested it in a large twin sample and found that the association between stressful life events and episode onset weakened progressively with the number of previous episodes — strong for the first, much weaker by the ninth.',
          advanced:
            'Kendler\'s analysis distinguished two interpretations that produce the same pattern. Under a true sensitisation account, episodes causally lower the threshold. Under a pre-existing vulnerability account, people who are highly vulnerable have both more episodes and less need of a trigger, so the apparent change over episodes is a selection effect. Kendler found the data fitted the vulnerability account at least as well, particularly for people with high genetic risk, for whom the association was weak from the first episode onward. The pattern is robust; its causal interpretation is not settled.',
        },
      },
      {
        kind: 'figure',
        figure: 'adversity-kindling',
        caption: 'A candidate mechanism from rat studies, and the kindling pattern: life stress predicts each successive episode less strongly.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'What adversity research cannot do easily',
        html: 'Almost all of it is retrospective: adults are asked about their childhoods, and recall is affected by current mood. It is also confounded by everything that travels with adversity — poverty, parental illness, genetic transmission of risk. And it cannot be randomised, for obvious reasons. Prospective cohorts, sibling comparisons, and natural experiments such as adoption or policy changes help, and they tend to produce smaller estimates than retrospective designs.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'There is a useful distinction between dependent and independent life events. An independent event — a bereavement, a redundancy in a company-wide closure — is not plausibly caused by the person\'s own state. A dependent event — a relationship ending, losing a job for poor performance — may be a consequence of early depression rather than a cause. Studies that distinguish them find weaker associations for dependent events, as they should, and the distinction is one of the better methodological innovations in this area.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'Clinically, this changes what you ask',
        html: 'If early adversity predicts poorer response to antidepressants and better relative response to psychotherapy — which some analyses suggest, with inconsistent results — then history matters for treatment choice. The evidence is not strong enough to be a rule, and it is strong enough that a careful assessment asks. Reviews of this interaction find it less consistent than the headline suggests, and the treatment-moderation literature as a whole has a poor replication record.',
      },
    ],
    experiment: {
      lab: 'genetics',
      preset: 'gxe',
      intro:
        'Use the gene–environment view to see what an interaction looks like, and what happens to the picture when you switch interaction off. Then read the lesson\'s note on what happened to the most famous G×E finding in psychiatry.',
      tasks: [
        { id: 'adversity', text: 'Vary adversity at both levels of genetic liability' },
        { id: 'interaction', text: 'Switch the interaction term off and compare' },
      ],
    },
    checks: ['adv-c1', 'adv-c2'],
    keyPoints: [
      'Childhood maltreatment roughly doubles depression risk and predicts a worse course and poorer treatment response.',
      'The association is dose-dependent with no clear threshold.',
      'Laboratory stress responses are amplified in adults with abuse histories, most strongly when currently depressed.',
      'Life events predict first episodes much more strongly than later ones; whether that is sensitisation or pre-existing vulnerability is unsettled.',
      'Retrospective recall, confounding and the impossibility of randomisation limit what this literature can establish.',
    ],
    refs: ['nanni2012', 'felitti1998', 'heim2001', 'kendler1999', 'hammen2005', 'weaver2004', 'mcgowan2009'],
    quiz: ['adv-q1', 'adv-q2', 'adv-q3'],
    concepts: ['early-adversity', 'life-events', 'kindling', 'confounding'],
  },

  {
    id: 'inflammation-basics',
    module: 6,
    title: 'Inflammation: a mechanism, not a metaphor',
    summary: 'Cytokines are elevated in a subgroup, inflammation can cause depressive symptoms in humans, and the effect is specific to particular symptoms. Also: the confound that explains a lot of it.',
    minutes: 26,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Name the main inflammatory markers and state what each measures',
      'Describe the interferon-α model and why it is causal evidence in humans',
      'Explain how peripheral inflammation signals the brain',
      'Identify the adiposity confound and the subgroup structure it produces',
    ],
    lecture: [
      {
        kind: 'claim',
        claim: {
          text: 'Inflammatory markers are elevated on average in depression, with a small effect size and a subgroup carrying most of it.',
          evidence: 'established',
          source: 'human-observational',
          refs: ['dowlati2010', 'osimo2019', 'khandaker2014'],
        },
      },
      {
        kind: 'p',
        html: 'Dowlati and colleagues\' meta-analysis established elevated IL-6 and TNF-α in depression. Osimo and colleagues later quantified the clinically relevant version of the question: roughly a quarter of people with depression have CRP above 3 mg/L, the threshold used for low-grade inflammation, compared with a smaller proportion of controls. So the better statement is not "depression is inflammatory" but "a substantial minority of people with depression have measurable low-grade inflammation".',
      },
      {
        kind: 'figure',
        figure: 'crp-distribution',
        caption: 'Most people with depression do not have raised CRP. About a quarter do — and those signals have several routes into the brain.',
      },
      {
        kind: 'table',
        head: ['Marker', 'What it is', 'Why it is measured'],
        rows: [
          ['CRP', 'An acute-phase protein made by the liver, largely in response to IL-6', 'Cheap, stable, standardised, with established clinical thresholds'],
          ['IL-6', 'A cytokine released by immune cells and adipose tissue', 'Upstream of CRP; prospectively associated with later depression in birth cohorts'],
          ['TNF-α', 'A pro-inflammatory cytokine', 'The target of infliximab in the key subgroup trial'],
          ['IL-1β', 'A pro-inflammatory cytokine', 'Central in animal sickness-behaviour models'],
          ['TSPO binding', 'Translocator protein, imaged by PET', 'Used as a marker of microglial activation, though not specific to it'],
        ],
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'The strongest causal evidence in all of human depression research',
        html: 'Interferon-α treatment for hepatitis C induced major depression in a substantial proportion of patients who had no psychiatric history — reported at 20–40% depending on the series and criteria. The intervention was given for an unrelated reason, the timing is unambiguous, and discontinuation generally resolves it. This is as close to a randomised manipulation of inflammation in humans as ethics permits, and it establishes that inflammatory signalling can cause depressive syndromes.',
      },
      {
        kind: 'p',
        html: 'How does a peripheral signal reach the brain? Several routes operate in parallel: vagal afferents signal visceral immune activation directly; cytokines cross at circumventricular organs lacking a tight blood–brain barrier; active transporters carry some cytokines across; and cytokine binding to cerebral endothelium triggers secondary messengers inside the barrier. The brain is not immunologically isolated — a view that was standard teaching until relatively recently.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'The confound you must account for',
        html: 'Adipose tissue secretes IL-6. Body mass index is higher on average in depression, particularly in atypical presentations. So a study finding elevated inflammatory markers in depression that does not adjust for BMI may be measuring adiposity. Adjustment is not a complete answer either, since depression, inactivity and weight gain are causally entangled. Milaneschi and colleagues\' immunometabolic framing takes this seriously rather than treating it as noise to be partialled out.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Inflammation does not produce depression in general. It produces a specific symptom profile: fatigue, psychomotor slowing, anhedonia, appetite and sleep change, social withdrawal — the pattern animal researchers call sickness behaviour, and which overlaps closely with atypical and immunometabolic features. It is much less associated with guilt, suicidal ideation or the cognitive-affective items. This specificity is one of the stronger arguments that the association is mechanistic rather than incidental.',
      },
      {
        kind: 'p',
        html: 'Felger and colleagues proposed a circuit account: inflammatory signalling reduces dopamine availability in the ventral striatum, which reduces reward anticipation, which produces anhedonia and reduced motivation. In humans, CRP correlates with reduced functional connectivity between ventral striatum and ventromedial prefrontal cortex, and with anhedonia severity specifically.',
      },
      {
        kind: 'callout',
        title: 'Direction of causation, again',
        html: 'Inflammation might cause depressive symptoms; depression might cause inflammation through inactivity, poor sleep, smoking and weight gain; or both might follow from early adversity and chronic stress, which are associated with lifelong inflammatory elevation. The interferon model shows the first pathway can operate. It does not show it is the usual one, and Mendelian randomisation studies using genetic instruments for CRP give mixed results on whether CRP causally affects depression risk.',
      },
    ],
    experiment: {
      lab: 'immune',
      preset: 'subgroup',
      intro:
        'Start with the subgroup view and see why a whole-group average hides the effect. Then run the immune challenge to see the time course, and use the adiposity control to watch the confound appear.',
      tasks: [
        { id: 'subgroup', text: 'Compare the inflamed and non-inflamed subgroups' },
        { id: 'bmi', text: 'Vary adiposity and watch the inflammatory markers move' },
        { id: 'challenge', text: 'Run an immune challenge and note which symptoms rise' },
      ],
    },
    checks: ['inf-c1', 'inf-c2'],
    practical: {
      scenario:
        'A simulated trial gives an anti-inflammatory drug to 200 people with depression, unselected for inflammatory status, and finds no overall benefit (p = 0.61). A pre-specified subgroup analysis in those with CRP above 5 mg/L (n = 44) finds a significant benefit (p = 0.03).',
      questions: ['inf-p1', 'inf-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Inflammatory markers are elevated in a substantial minority of people with depression, not in all of them.',
      'Interferon-α provides causal human evidence that inflammatory signalling can produce depressive syndromes.',
      'Peripheral signals reach the brain by vagal, circumventricular, transport and endothelial routes.',
      'The symptom profile is specific: fatigue, slowing, anhedonia, appetite and sleep change.',
      'Adiposity is a serious confound and probably also part of the mechanism.',
    ],
    refs: ['dowlati2010', 'osimo2019', 'miller2016', 'khandaker2014', 'musselman2001', 'setiawan2015', 'felger2013', 'milaneschi2019'],
    quiz: ['inf-q1', 'inf-q2', 'inf-q3', 'inf-q4'],
    concepts: ['inflammation', 'cytokines', 'subgroups', 'confounding'],
  },

  {
    id: 'kynurenine-and-trials',
    module: 6,
    title: 'The kynurenine pathway and the anti-inflammatory trials',
    summary: 'Where tryptophan actually goes, why inflammation diverts it, and what happened when anti-inflammatory drugs were tested in depression.',
    minutes: 20,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'Trace the kynurenine pathway and its two branches',
      'Explain how inflammation shifts tryptophan metabolism',
      'Summarise the anti-inflammatory trial evidence, including the subgroup findings',
      'Judge when a subgroup result should and should not be believed',
    ],
    lecture: [
      {
        kind: 'p',
        html: 'Most dietary tryptophan does not become serotonin. The great majority enters the kynurenine pathway, where indoleamine 2,3-dioxygenase (IDO) is the rate-limiting enzyme — and IDO is strongly induced by pro-inflammatory cytokines, particularly interferon-γ and TNF-α. Inflammation therefore diverts tryptophan away from serotonin synthesis and into kynurenine.',
      },
      {
        kind: 'figure',
        figure: 'kynurenine-pathway',
        caption: 'The kynurenine pathway with its two branches. Open the pathway explorer to step through it and apply interventions.',
      },
      {
        kind: 'levels',
        title: 'The two branches',
        levels: {
          intuitive:
            'Once tryptophan goes down this route it can take one of two further turnings. One produces something that irritates neurons; the other produces something that protects them. Inflammation pushes traffic toward the irritating branch.',
          scientific:
            'Kynurenine is metabolised either by kynurenine monooxygenase, predominantly in microglia, toward 3-hydroxykynurenine and quinolinic acid — an NMDA receptor agonist and free-radical generator — or by kynurenine aminotransferase, predominantly in astrocytes, toward kynurenic acid, an NMDA and α7-nicotinic receptor antagonist. Inflammatory activation of microglia shifts the balance toward the quinolinic branch.',
          advanced:
            'This gives a mechanistic bridge between the inflammatory and glutamatergic accounts: a neuroinflammatory state produces excess NMDA agonism through quinolinic acid, which would be expected to impair plasticity and potentially contribute to excitotoxicity, and which is plausibly addressed by NMDA antagonism. Savitz has argued the ratio of kynurenic acid to quinolinic acid is more informative than any single metabolite, and reductions in that ratio have been reported in depression, though effect sizes are small and measurement is largely peripheral, with the brain-to-blood relationship uncertain.',
        },
      },
      {
        kind: 'claim',
        claim: {
          text: 'Inflammation shifts tryptophan metabolism toward kynurenine and its neuroactive metabolites.',
          evidence: 'strong',
          source: 'mixed',
          refs: ['savitz2020', 'raison2013'],
        },
      },
      {
        kind: 'p',
        html: 'Now the therapeutic question. If inflammation contributes causally, anti-inflammatory treatment should help. Köhler-Forsberg and colleagues\' meta-analysis found that anti-inflammatory agents — NSAIDs, cytokine inhibitors, statins, minocycline and others — produced a modest overall benefit, mostly as add-on treatment, in trials that were generally small and heterogeneous with a substantial risk of bias.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'The infliximab trial, which is the one to understand',
        html: 'Raison and colleagues randomised 60 patients with treatment-resistant depression to infliximab, a TNF-α antibody, or placebo. Overall there was no benefit. But the treatment effect depended on baseline inflammation: among those with CRP above 5 mg/L, infliximab outperformed placebo, while among those below it, placebo did better. That is a crossover interaction, pre-specified, and it is the clearest demonstration in the field that unselected trials can hide subgroup effects.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'And now the opposite lesson',
        html: 'Subgroup findings are also where most false positives in clinical research live. The infliximab result is worth taking seriously because the subgroup was pre-specified on a mechanistic hypothesis, the interaction was tested formally rather than inferred from separate within-group tests, and the direction fit the mechanism. It still rests on 60 participants and needs replication, which has not yet convincingly arrived. Hold both thoughts: this is the best argument for stratified trials, and it is not yet an established treatment.',
      },
    ],
    deepDive: [
      {
        kind: 'list',
        items: [
          'Pre-specification: was the subgroup named before the data were seen, or found afterwards?',
          'Formal interaction test: was the difference between subgroups tested, rather than one group being significant and the other not?',
          'Mechanistic plausibility: was there a reason to expect this particular subgroup to differ?',
          'Multiplicity: how many subgroups were examined in total?',
          'Replication: has the interaction been seen again in an independent sample?',
        ],
      },
      {
        kind: 'p',
        html: 'Apply those five questions to any subgroup claim you encounter. Most fail at the first or second. The infliximab trial passes the first three, fails nothing outright, and remains unreplicated — which is why its correct status is "the most promising stratified hypothesis in the field" rather than "an effective treatment for inflamed depression".',
      },
    ],
    experiment: {
      lab: 'pathways',
      preset: 'kynurenine',
      intro: 'Step through the kynurenine pathway, then apply the inflammatory intervention and watch where the traffic goes. Compare with the serotonin pathway to see how the two share a substrate.',
      tasks: [
        { id: 'walk', text: 'Complete the guided walk through the pathway' },
        { id: 'intervene', text: 'Apply an intervention and observe which edges are blocked or boosted' },
      ],
    },
    checks: ['kyn-c1', 'kyn-c2'],
    keyPoints: [
      'Most tryptophan goes to kynurenine, not serotonin, and IDO is induced by inflammation.',
      'The pathway branches to neurotoxic quinolinic acid or neuroprotective kynurenic acid, with microglia favouring the former.',
      'This links the inflammatory and glutamatergic accounts mechanistically.',
      'Anti-inflammatory treatment shows modest overall benefit in low-quality trials.',
      'The infliximab subgroup interaction is the field\'s best stratified-trial hypothesis and is not yet replicated.',
    ],
    refs: ['savitz2020', 'raison2013', 'kohlerforsberg2019', 'setiawan2015', 'miller2016'],
    quiz: ['kyn-q1', 'kyn-q2', 'kyn-q3'],
    concepts: ['kynurenine', 'subgroup-analysis', 'trial-design', 'inflammation'],
  },

  {
    id: 'heritability-and-gwas',
    module: 7,
    title: 'Heritability, GWAS and what polygenic means',
    summary: 'Depression is heritable, polygenic and not reducible to any gene. The story of how the field learned that is also a lesson in statistical power.',
    minutes: 22,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'State the twin heritability estimate and explain what heritability does and does not mean',
      'Explain why candidate-gene studies failed',
      'Describe what modern GWAS has found and what it has not',
      'Explain why polygenic scores cannot predict individual risk',
    ],
    lecture: [
      {
        kind: 'claim',
        claim: {
          text: 'Twin studies place the heritability of major depression at around 37%, with little evidence of shared-environment effects.',
          evidence: 'established',
          source: 'human-observational',
          refs: ['sullivan2000'],
        },
      },
      {
        kind: 'levels',
        title: 'What heritability means',
        levels: {
          intuitive:
            'Heritability is about differences between people in a population, not about how much of one person\'s depression is genetic. A heritability of 37% does not mean 37% of your depression came from your genes.',
          scientific:
            'Heritability is the proportion of variance in a trait, within a specified population and environment, attributable to genetic variance. It is a population statistic and it is environment-dependent: equalise environments and heritability rises, because the remaining variance is more genetic. It says nothing about modifiability — a highly heritable trait can be environmentally reversible, as phenylketonuria demonstrates.',
          advanced:
            'Twin estimates rest on the equal-environments assumption, which is debated. SNP-based heritability, estimated from genotyped common variants in unrelated individuals, is considerably lower — on the order of 10% or less for depression — producing the "missing heritability" gap. Candidate explanations include rare variants, non-additive effects, gene–environment correlation inflating twin estimates, and phenotypic heterogeneity diluting molecular signals. Phenotype definition matters a great deal here: minimal-phenotype GWAS based on brief self-report capture something more heritable in the aggregate but less specific than structured-interview diagnoses, and the genetic correlation between them is high but not unity.',
        },
      },
      {
        kind: 'p',
        html: 'The candidate-gene era ran from the mid-1990s to roughly 2015. Researchers picked genes with a plausible mechanism — the serotonin transporter, the serotonin 2A receptor, BDNF, MAOA, COMT — and tested them in samples of a few hundred. Thousands of papers resulted. Border and colleagues then tested 18 of the most-studied candidates in samples of hundreds of thousands and found no support for any of them, under any of the analytic approaches the original literature had used.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Why it failed, in one sentence',
        html: 'The effects being sought were a hundred times larger than the effects that actually exist, so anything that reached significance in a small sample was noise — and publication bias ensured that the noise got published while the nulls did not.',
      },
      {
        kind: 'table',
        head: ['Year', 'Study', 'Sample', 'Loci'],
        rows: [
          ['2013', 'PGC major depression mega-analysis', '≈ 18,759', '0'],
          ['2018', 'Wray et al.', '135,458 cases, 344,901 controls', '44'],
          ['2019', 'Howard et al.', '807,553', '102'],
          ['2025', 'Adams et al.', '> 1,000,000, trans-ancestry', '697'],
        ],
        caption: 'The biology did not change across this table. The sample sizes did.',
      },
      {
        kind: 'figure',
        figure: 'gwas-growth',
        caption: 'The gap between twin and SNP heritability, and how discovered loci tracked sample size rather than any change in the biology.',
      },
      {
        kind: 'p',
        html: 'Individual effects are tiny: odds ratios of roughly 1.02 to 1.05 per allele. No single variant is necessary, sufficient, or clinically informative. What the aggregate findings do show is biologically interesting — enrichment of genes expressed in prefrontal and anterior cingulate cortex, in synaptic and neurodevelopmental processes, and substantial genetic correlation with anxiety, neuroticism and other psychiatric conditions.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Polygenic scores sum the effects of many variants weighted by their GWAS association. For depression they explain a few percent of variance in liability at best. That is enough to show group differences in large samples and far too little to predict an individual. A person in the top decile of the score has somewhat elevated risk; most people in the top decile will never be depressed, and most depressed people are not in the top decile.',
      },
      {
        kind: 'callout',
        tone: 'rose',
        title: 'A portability problem that matters',
        html: 'Polygenic scores derived in people of European ancestry predict poorly in other ancestries, because the tag variants used are in different linkage patterns. Deploying them clinically before this is solved would systematically disadvantage the populations already least well served by psychiatric research. Trans-ancestry efforts such as the 2025 analysis are an attempt to address it.',
      },
      {
        kind: 'p',
        html: 'Pharmacogenomic testing deserves a specific mention because it is sold commercially. Variation in CYP2D6 and CYP2C19 genuinely affects how fast many antidepressants are metabolised, which is real pharmacology. Whether testing improves outcomes is a separate question: the PRIME Care randomised trial found a small effect on prescribing decisions and no clinically meaningful difference in symptom outcomes. The pharmacology is real; the clinical utility is not established.',
      },
    ],
    experiment: {
      lab: 'genetics',
      preset: 'gwas',
      intro:
        'Set the simulated GWAS to the 2013 sample size and look at the Manhattan plot. Then drag it through the real milestones and watch hits appear with no change to the underlying biology.',
      tasks: [
        { id: 'samplesize', text: 'Run the GWAS at several sample sizes' },
        { id: 'milestone', text: 'Jump to at least two real milestone sample sizes' },
        { id: 'prs', text: 'Switch to the liability view and vary the polygenic score' },
      ],
    },
    checks: ['gen-c1', 'gen-c2'],
    practical: {
      scenario:
        'A direct-to-consumer company offers a "depression risk score" based on 102 variants, reporting that people in the top 10% have 2.3 times the risk of those in the bottom 10%. A simulated customer in the top decile asks what it means for them.',
      questions: ['gen-p1', 'gen-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Twin heritability is around 37%; SNP heritability is much lower.',
      'Heritability is a population variance statistic and says nothing about modifiability or about any individual.',
      'The candidate-gene literature did not replicate; the effects sought were far larger than those that exist.',
      'Modern GWAS finds hundreds of loci with tiny individual effects, enriched in synaptic and neurodevelopmental genes.',
      'Polygenic scores are research tools, not clinical predictors, and they do not transfer across ancestries.',
    ],
    refs: ['sullivan2000', 'border2019', 'caspi2003', 'wray2018', 'howard2019', 'adams2025', 'oslin2022'],
    quiz: ['gen-q1', 'gen-q2', 'gen-q3', 'gen-q4'],
    concepts: ['heritability', 'gwas', 'polygenic-score', 'statistical-power'],
  },

  {
    id: 'sleep-circadian',
    module: 8,
    title: 'Sleep, circadian rhythm and the fastest antidepressant there is',
    summary: 'Insomnia predicts depression before it appears, REM changes were once thought diagnostic, and depriving someone of sleep lifts mood within a day — then one nap undoes it.',
    minutes: 26,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Explain the two-process model of sleep regulation',
      'State what REM abnormalities in depression do and do not show',
      'Describe sleep deprivation as a rapid antidepressant and its central problem',
      'Explain the phase-response curve and how light therapy is supposed to work',
    ],
    lecture: [
      {
        kind: 'levels',
        title: 'Two processes',
        levels: {
          intuitive:
            'Two things decide when you sleep: how long you have been awake, and what time your body thinks it is. They normally line up. When they do not, sleep goes wrong even if you are tired.',
          scientific:
            'Borbély\'s model has a homeostatic process S, rising during wakefulness and dissipating during sleep, and a circadian process C, an endogenous oscillation driven by the suprachiasmatic nucleus. Sleep is initiated when S crosses an upper threshold modulated by C and terminated when it falls to a lower one. Slow-wave activity in the EEG is the operational measure of S.',
          advanced:
            'The suprachiasmatic nucleus is entrained chiefly by light reaching intrinsically photosensitive retinal ganglion cells expressing melanopsin, which are most sensitive to short-wavelength light and respond to irradiance rather than to pattern. The phase-response curve describes how the direction and magnitude of the phase shift depend on when light arrives relative to the core body temperature minimum: light in the hours before the minimum delays the clock, light after it advances the clock, and light in the middle of the subjective day does very little. Melatonin has a roughly inverse phase-response curve, which is why its timing matters more than its dose.',
        },
      },
      {
        kind: 'figure',
        figure: 'two-process',
        caption: 'Sleep pressure and the circadian clock over two days. On the second night the dashed line shows what a night of sleep deprivation does to sleep pressure.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'Insomnia predicts the later onset of depression, roughly doubling the risk, in people not depressed at baseline.',
          evidence: 'established',
          source: 'human-observational',
          refs: ['baglioni2011'],
        },
      },
      {
        kind: 'p',
        html: 'Baglioni and colleagues\' meta-analysis of longitudinal studies found non-depressed people with insomnia had about twice the odds of developing depression. That prospective design matters: it rules out the simplest reverse-causation explanation, since the insomnia came first. It does not rule out a shared cause.',
      },
      {
        kind: 'callout',
        title: 'REM abnormalities: a biomarker that nearly was',
        html: 'Shortened REM latency, increased REM density and reduced slow-wave sleep were described in depression in the 1970s and 80s and proposed as biological markers. The findings are real and replicate. They are also found in other psychiatric conditions, vary with age, and overlap heavily with healthy ranges — the same failure mode as the dexamethasone test. Reduced REM latency is a feature of the condition, not a test for it.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'The sleep-deprivation paradox',
        html: 'Keeping a depressed person awake for one night improves mood substantially in roughly 40–60% of cases, within hours. No drug matches that speed except ketamine. And a single nap, sometimes even a brief doze, reverses it; most people relapse after recovery sleep. Wu and Bunney\'s review documented both halves. This is one of the most informative findings in the field and one of the least clinically useful, and combining it with light therapy, sleep-phase advance or lithium to hold the gain is an active research area.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Light therapy is the clinical application of the phase-response curve. Morning bright light advances the clock; evening light delays it. The classic indication is seasonal depression, where Rosenthal and colleagues described the syndrome and its response to light in 1984. Golden and colleagues\' meta-analysis supported efficacy in seasonal depression, and Lam and colleagues\' randomised trial found benefit in non-seasonal depression as well, both alone and combined with fluoxetine.',
      },
      {
        kind: 'p',
        html: 'Blinding is a persistent problem: nobody can be blinded to bright light. Studies use dim light, negative-ion generators or low-dose light as comparators, all of which are imperfect, so expectancy contributes to the measured effect by an unknown amount.',
      },
      {
        kind: 'table',
        head: ['Intervention', 'Evidence', 'Status'],
        rows: [
          ['CBT for insomnia in depression', 'Improves both sleep and depressive symptoms in randomised trials; Harvey and colleagues showed treating insomnia improves depression outcomes', 'Established and under-used'],
          ['Bright light, seasonal depression', 'Meta-analytic support; effect sizes comparable to antidepressants', 'Established'],
          ['Bright light, non-seasonal depression', 'Randomised evidence of benefit, alone and in combination', 'Strong'],
          ['Total sleep deprivation', 'Rapid response in roughly half; relapse after sleep', 'Established effect, impractical as treatment'],
          ['Sleep-phase advance or lithium to sustain the effect', 'Small trials, inconsistent', 'Emerging'],
          ['Melatonin for depression itself', 'Little evidence of antidepressant effect; useful for circadian phase problems', 'Not established for depression'],
        ],
      },
    ],
    experiment: {
      lab: 'circadian',
      preset: 'light',
      intro:
        'Shift the timing of light exposure and watch the phase-response curve do its work. Then switch to the two-process view and run a night of total deprivation to see what the model does to the mood index — and what one nap does to it.',
      tasks: [
        { id: 'phase', text: 'Shift light timing in both directions and compare the phase shift' },
        { id: 'deprivation', text: 'Run total sleep deprivation and observe the mood index' },
        { id: 'hypnogram', text: 'Inspect the sleep architecture table' },
      ],
    },
    checks: ['slp-c1', 'slp-c2'],
    keyPoints: [
      'Sleep timing is governed by homeostatic pressure and circadian phase acting together.',
      'Insomnia prospectively predicts depression onset, roughly doubling the odds.',
      'REM abnormalities are real, replicable and non-specific — a feature, not a test.',
      'One night of total sleep deprivation improves mood in roughly half of patients within hours, and a nap reverses it.',
      'Light therapy works through the phase-response curve and has randomised support in seasonal and non-seasonal depression.',
    ],
    refs: ['borbely1982', 'baglioni2011', 'wu1990', 'golden2005', 'lam2016', 'rosenthal1984', 'harvey2018'],
    quiz: ['slp-q1', 'slp-q2', 'slp-q3', 'slp-q4'],
    concepts: ['sleep', 'circadian', 'rapid-response', 'biomarker-specificity'],
  },

  {
    id: 'metabolic-microbiome',
    module: 8,
    title: 'Metabolism, the immunometabolic subtype and the microbiome',
    summary: 'Obesity, insulin resistance and depression travel together and probably cause one another. Also: what the gut microbiome evidence actually supports, which is less than you have been told.',
    minutes: 18,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'Describe the immunometabolic depression construct and its supporting evidence',
      'Explain the bidirectional relationship between metabolic disease and depression',
      'State what human microbiome studies in depression have established',
      'Distinguish a correlation in a small cross-sectional study from a demonstrated mechanism',
    ],
    lecture: [
      {
        kind: 'p',
        html: 'Depression and metabolic disease are reciprocally associated: depression predicts later obesity and type 2 diabetes, and both predict later depression. The association concentrates in atypical presentations — hypersomnia, increased appetite, weight gain, leaden paralysis — which is why the immunometabolic framing emerged.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'A subgroup of depression characterised by atypical symptoms, inflammation and metabolic dysregulation is reliably identifiable in large cohorts.',
          evidence: 'strong',
          source: 'human-observational',
          refs: ['lamers2013', 'milaneschi2019'],
        },
      },
      {
        kind: 'p',
        html: 'Lamers and colleagues applied latent-class analysis to the Netherlands Study of Depression and Anxiety and recovered classes corresponding roughly to melancholic and atypical presentations, with the atypical class showing higher BMI, CRP, IL-6, triglycerides and insulin. Milaneschi and colleagues developed the immunometabolic account and the genetic evidence for shared liability with metabolic traits.',
      },
      {
        kind: 'figure',
        figure: 'immunometabolic',
        caption: 'Depression and metabolic disease each predict the other, and the association concentrates in atypical presentations.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'What the subtype language can obscure',
        html: 'Describing this as a subtype suggests a natural kind with boundaries. What the data show is a correlated cluster of continuous measures that is more common in some people than others and is not stable within a person across episodes. "Dimension" would be a better word than "subtype", and the clinical implication — that these patients may respond differently to inflammatory or metabolic interventions — is a hypothesis under test, not current practice.',
      },
      {
        kind: 'p',
        html: 'The microbiome. Rodent work is genuinely striking: germ-free mice show altered stress responses, and transferring microbiota from depressed humans to rodents has been reported to transfer behavioural phenotypes. Human observational work finds differences in microbial composition — Valles-Colomer and colleagues reported depletion of certain butyrate-producing taxa associated with quality-of-life and depression measures in large population cohorts.',
      },
      {
        kind: 'callout',
        tone: 'rose',
        title: 'What the human microbiome evidence does not yet support',
        html: 'It does not support taking a probiotic to treat depression. The human studies are cross-sectional, composition differs with diet, medication (including antidepressants, which have antimicrobial properties), smoking, transit time and BMI, and randomised trials of probiotics in depression are small, heterogeneous and at high risk of bias. The honest summary: an interesting association with a plausible mechanism from animal work, and no demonstrated clinical application.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'Diet sits adjacent to this and has slightly better evidence. The SMILES trial randomised people with depression and poor diet to dietary support or social support and reported a substantial advantage for the dietary arm. It is the most-cited trial in nutritional psychiatry and it is small (n = 67), unblinded, with a differential attention structure and self-reported adherence. Jacka and colleagues were explicit about these limits; the subsequent literature often is not.',
      },
      {
        kind: 'p',
        html: 'Mendelian randomisation offers a partial way round the confounding. Using genetic variants associated with BMI as instruments, several analyses support a causal effect of higher BMI on depression risk, with weaker evidence in the reverse direction. This design has its own assumptions — notably that the variants affect depression only through BMI — but it is considerably stronger than cross-sectional association.',
      },
    ],
    experiment: {
      lab: 'biomarker',
      preset: 'single',
      intro:
        'Pick an inflammatory marker, turn on subtype reveal, and look at how the inflamed subgroup sits against BMI. The confound and the subgroup structure are visible in the same scatter plot.',
      tasks: [
        { id: 'pick-marker', text: 'Inspect at least two inflammatory or metabolic markers' },
        { id: 'reveal', text: 'Reveal the hidden subtypes and compare' },
      ],
    },
    checks: ['met-c1'],
    keyPoints: [
      'Depression and metabolic disease predict one another; the association concentrates in atypical presentations.',
      'Immunometabolic depression is a reliably recoverable cluster, better described as a dimension than a subtype.',
      'Mendelian randomisation supports a causal effect of higher BMI on depression risk.',
      'Microbiome findings in humans are cross-sectional and heavily confounded; no clinical application is established.',
      'The SMILES trial is suggestive, small and unblinded — cite it with its limits attached.',
    ],
    refs: ['lamers2013', 'milaneschi2019', 'watson2021', 'vallescolomer2019', 'kelly2016', 'zheng2016', 'jacka2017'],
    quiz: ['met-q1', 'met-q2', 'met-q3'],
    concepts: ['immunometabolic', 'microbiome', 'mendelian-randomization', 'confounding'],
  },
]
