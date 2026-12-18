import type { Lesson } from '../types'

const REVIEWED = '2026-12-17'

/**
 * Lessons added after the first pass, filling the thinnest modules:
 * epidemiology and diagnostic boundaries (module 1), epigenetics and
 * gene–environment interplay (module 7), and treatment resistance (module 14).
 */
export const SUPPLEMENTARY_LESSONS: Lesson[] = [
  {
    id: 'epidemiology-and-boundaries',
    module: 1,
    title: 'Who gets depressed, and where the boundaries are',
    summary:
      'How common depression is, how that varies by age and sex, and the four boundary problems — grief, burnout, anxiety comorbidity and medical illness — that decide who ends up inside the category at all.',
    minutes: 24,
    difficulty: 2,
    reviewed: REVIEWED,
    objectives: [
      'State the scale of depression as a cause of global disability and what the estimate rests on',
      'Describe how prevalence varies with age and sex, and when the sex difference appears',
      'Distinguish grief, burnout and demoralisation from a depressive episode without dismissing either',
      'Explain why anxiety comorbidity is the rule, and what that implies for studies of "pure" depression',
    ],
    lecture: [
      {
        kind: 'claim',
        claim: {
          text: 'Depressive disorders are among the leading causes of disability worldwide, and the global burden did not fall between 1990 and 2019 despite three decades of expanded treatment.',
          evidence: 'strong',
          source: 'human-observational',
          refs: ['gbd2022', 'santomauro2021'],
        },
      },
      {
        kind: 'p',
        html: 'That second clause is the uncomfortable one. Treatment availability rose substantially over those decades in high-income countries, and the population burden did not drop. Several explanations compete, and they are not mutually exclusive: treatments work but are modest and reach too few people for population effects; the treated are not the most severe; measurement and awareness changed so that more of the same reality is now counted; or prevention, which nobody funds at scale, is where the leverage actually is. The burden estimate itself rests on survey data that are sparse across much of the world and modelled where missing, so the trend is a reasonable estimate rather than a measurement.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'Women are diagnosed with depression roughly twice as often as men. The gap emerges around age 12, peaks in adolescence, then narrows while persisting through adult life.',
          evidence: 'established',
          source: 'human-observational',
          refs: ['salk2017'],
        },
      },
      {
        kind: 'levels',
        title: 'What the sex difference does and does not tell you',
        levels: {
          intuitive:
            'Twice as many women as men are diagnosed. That could be because more women become depressed, because men show it differently, because men are less likely to seek help, or some mix. The timing — starting at puberty — is a clue, but a clue is not an answer.',
          scientific:
            'The ratio is about 2:1 and is consistent across countries and instruments, which argues against it being purely an artefact of one health system. Onset around puberty implicates hormonal and social changes that arrive together and are therefore hard to separate. Competing contributions include differential exposure to sexual violence and caregiving load, gendered expression of distress, and differential help-seeking and diagnosis. Male suicide rates are considerably higher in most countries despite lower diagnosed depression, which is one reason to be careful before reading the diagnosis ratio as the full picture of who is suffering.',
          advanced:
            'Measurement invariance is the technical crux: comparing latent means across groups is only valid if the instrument measures the same construct in both. Formal invariance testing of depression scales across genders generally supports partial rather than full invariance, meaning some of the observed difference may reflect differential item functioning — irritability, anger and substance use load differently by gender and are weakly represented in standard criteria. The honest statement is that a real difference almost certainly exists and its measured size is partly instrument-dependent.',
        },
      },
      {
        kind: 'figure',
        figure: 'threshold-and-sex',
        caption: 'The diagnostic threshold is a cut through a continuum, and the sex difference has a shape across the lifespan.',
      },
      {
        kind: 'table',
        head: ['Life stage', 'What changes', 'Why it matters'],
        rows: [
          [
            'Adolescence',
            'Prevalence rises sharply; irritability is often prominent; family history and adversity are major predictors',
            'The first episode usually happens here or in early adulthood, which is why prevention work targets this window',
          ],
          [
            'Adulthood',
            'Recurrence becomes the dominant pattern; comorbid anxiety is usual; episodes interact with work and caregiving',
            'Most of the treatment evidence base was collected here, in people who are less medically complex than those at either end',
          ],
          [
            'Later life',
            'Medical illness, bereavement and cognitive impairment coexist; frontostriatal vascular changes have been proposed as one contributor',
            'Presentation is less likely to feature reported sadness and more likely to feature somatic complaint and cognitive slowing, so it is under-recognised',
          ],
        ],
        caption: 'Depression is not one condition occurring at different ages; the context changes what it looks like and what else explains it.',
      },
      {
        kind: 'callout',
        tone: 'violet',
        title: 'Four boundary problems',
        html: 'Grief after a death, burnout after sustained work stress, demoralisation during serious illness, and the enormous overlap with anxiety disorders. Each raises the same question from a different direction: when does an understandable response become a disorder? No biological test answers it, so the answer is made by convention and judgement — which is exactly why the boundaries move between editions of the manuals.',
      },
      {
        kind: 'p',
        html: 'On grief: the distinguishing features are that grief tends to come in waves tied to reminders of the person who died, with self-esteem preserved, while depressive episodes are more pervasive and more often involve worthlessness. But bereavement also precipitates genuine depressive episodes, so the clinically dangerous errors run in both directions — pathologising ordinary mourning, and dismissing a treatable episode because a death would "explain" it.',
      },
      {
        kind: 'p',
        html: 'On burnout: the evidence that it is a separate entity is weak. Burnout measures, particularly the exhaustion dimension, overlap substantially with depression scales, and studies attempting to demonstrate discriminant validity have largely failed to. The label is useful socially — it locates the cause in the job rather than the person — and it carries a risk, which is that someone with a depressive episode is told to take a holiday rather than offered treatment.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'About two-thirds of people with a current depressive disorder also meet criteria for a current anxiety disorder, and about three-quarters have a lifetime anxiety disorder.',
          evidence: 'established',
          source: 'human-observational',
          refs: ['lamers2011'],
        },
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'That comorbidity figure has a consequence most readers skip past. When a study recruits "patients with major depressive disorder", most of those patients also have an anxiety disorder, whether or not the paper mentions it. Any biological finding attributed to depression may belong to anxiety, to the combination, or to whatever drives both. Studies that exclude comorbidity to get a "pure" sample solve this by recruiting an unrepresentative minority, which is a different problem rather than a solution.',
      },
      {
        kind: 'hypotheses',
        items: [
          {
            name: 'Categories are the right level of description',
            idea: 'Major depressive disorder names a real kind, and better measurement will sharpen its boundaries.',
            support: 'Clinicians can agree on the diagnosis well enough to run trials; treatments developed against the category work; the construct predicts outcomes.',
            against: 'Interrater reliability in the DSM-5 field trials was poor; 227 symptom combinations satisfy the criteria; comorbidity is the rule; no biological marker tracks the boundary.',
            evidence: 'controversial',
          },
          {
            name: 'Dimensions cutting across categories',
            idea: 'Study anhedonia, threat sensitivity and arousal as continuous dimensions from genes to behaviour, rather than as features of diagnostic categories.',
            support: 'Genetic correlations between psychiatric diagnoses are high; symptom dimensions predict outcomes better than category membership in several datasets.',
            against: 'Fifteen years in, no clinical application has emerged; the framework was designed for research funding, not for the clinic, and it has been criticised for assuming the dimensions are the natural kinds.',
            evidence: 'hypothesis',
          },
          {
            name: 'A hierarchy fitted to the data',
            idea: 'Derive the structure empirically — a general distress factor, with internalising and other spectra beneath it — instead of legislating categories.',
            support: 'Factor structures replicate across large samples; dimensional scores have better reliability and validity than the categories they replace.',
            against: 'Clinically unfamiliar; services, insurers, trials and regulators all run on categories; it rearranges the description without explaining the biology.',
            evidence: 'emerging',
          },
        ],
      },
      {
        kind: 'p',
        html: 'The disease-primer literature settles on a formulation worth carrying through the rest of the course: depression is heterogeneous, arising from interacting genetic, biological and environmental contributions, with stress-axis, inflammatory, neurotrophic and circuit changes each found in <em>subsets</em> of patients rather than across the board. Every later module is an attempt to characterise one of those subsets, and every later module has to answer the question of how large its subset is.',
      },
    ],
    experiment: {
      lab: 'biomarker',
      preset: 'prevalence',
      intro:
        'Epidemiology is not only about how common something is — it decides what any test for it can do. Set the prevalence slider to the general-population figure and watch the positive predictive value of a good test collapse, then raise it to a specialist-clinic figure and watch the same test become useful. Nothing about the test changes between those two states.',
      tasks: [
        { id: 'prevalence-low', text: 'Set prevalence to a population-screening level and read the PPV' },
        { id: 'prevalence-high', text: 'Raise prevalence to a clinic level and compare' },
        { id: 'counts', text: 'Read the 10,000-person breakdown at both settings' },
      ],
    },
    checks: ['epi-c1', 'epi-c2'],
    practical: {
      scenario:
        'A simulated occupational health service reports that 31% of staff screened positive for depression on a brief questionnaire, and the organisation announces a mental health crisis. The questionnaire was a 9-item self-report at its standard cut-off. Three weeks earlier the same staff had been through a round of redundancies.',
      questions: ['epi-p1', 'epi-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Depression is among the leading causes of global disability, and the burden did not fall between 1990 and 2019.',
      'Women are diagnosed about twice as often as men, with the gap emerging around puberty; part of this is real and part is instrument-dependent.',
      'Presentation differs by life stage: irritability in adolescence, somatic and cognitive features in later life.',
      'Grief, burnout and demoralisation sit at boundaries no biological test can draw; the errors run in both directions.',
      'Anxiety comorbidity is the rule, which means findings attributed to depression may belong to anxiety or to both.',
      'Screening-positive rates are not prevalence, and a questionnaire score is not a diagnosis.',
    ],
    refs: ['gbd2022', 'santomauro2021', 'salk2017', 'thapar2012', 'alexopoulos2005', 'zisook2009', 'bianchi2015', 'lamers2011', 'otte2016', 'insel2010', 'kotov2017', 'zimmerman2015'],
    quiz: ['epi-q1', 'epi-q2', 'epi-q3', 'epi-q4'],
    concepts: ['epidemiology', 'lifespan', 'diagnostic-boundaries', 'comorbidity', 'predictive-value'],
  },

  {
    id: 'epigenetics-and-environment',
    module: 7,
    title: 'Epigenetics: what the environment can and cannot write down',
    summary:
      'Methylation, maternal care and the most over-interpreted idea in psychiatry. What the rodent work actually showed, what the human work can support, and why "epigenetic" is not a synonym for "caused by experience".',
    minutes: 22,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'Define DNA methylation and histone modification at a level sufficient to read a paper',
      'Describe the maternal-care rodent findings and what made them persuasive',
      'List the three specific problems that limit human epigenetic studies of depression',
      'Explain why epigenetic findings are not evidence that an exposure caused a disorder',
    ],
    lecture: [
      {
        kind: 'levels',
        title: 'What epigenetics means here',
        levels: {
          intuitive:
            'Every cell carries the same DNA but uses different parts of it. Chemical tags on the DNA and on the proteins it wraps around act like volume controls on each gene. Experience can move some of those controls, which is the finding people get excited about.',
          scientific:
            'Epigenetic marks are heritable-through-cell-division modifications that alter gene expression without changing sequence. The two most studied are DNA methylation — addition of a methyl group at cytosines, typically at CpG sites, broadly associated with reduced transcription when in promoters — and histone modification, particularly acetylation, which loosens chromatin and generally increases accessibility. Histone deacetylase inhibitors reverse acetylation marks pharmacologically, which is how the causal direction is probed experimentally.',
          advanced:
            'The promoter-methylation-represses-transcription rule is a simplification that fails often: gene-body methylation can correlate positively with expression, and the functional consequence depends on the sequence context, the binding proteins present and the chromatin state. Most human psychiatric epigenetics measures methylation at arrays of a few hundred thousand CpGs in whole blood, which is a mixture of cell types whose proportions themselves differ with illness, stress and medication — so cell-composition correction is doing a lot of the analytic work and the residual signal is small.',
        },
      },
      {
        kind: 'p',
        html: 'The study that made this a psychiatric topic was done in rats. Pups of mothers who licked and groomed them more showed, in adulthood, lower methylation at the glucocorticoid receptor promoter in the hippocampus, more receptor expression, and a more contained stress response. Cross-fostering transferred the effect with the rearing mother rather than the biological one, and pharmacological reversal of the mark reversed the behavioural phenotype. That combination — an environmental exposure, a molecular mark, a physiological consequence and a reversal experiment — is why it was persuasive, and it remains one of the better-supported mechanistic stories in behavioural neuroscience.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'In rodents, variation in maternal care alters methylation at the glucocorticoid receptor promoter, with corresponding changes in receptor expression and stress reactivity that can be pharmacologically reversed.',
          evidence: 'strong',
          source: 'animal',
          refs: ['weaver2004'],
        },
      },
      {
        kind: 'figure',
        figure: 'epigenetic-marks',
        caption: 'How marks change access to genes, the rat study that made this a psychiatric topic, and the three leaps between it and claims about people.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'The step where it goes wrong',
        html: 'From "maternal care alters methylation in rat hippocampus" to "childhood adversity programmes your genes" is three inferential leaps: species, tissue, and causal direction. Human studies measure blood or saliva rather than hippocampus, cannot randomise the exposure, and cannot establish that the mark came before the outcome unless they sampled before it.',
      },
      {
        kind: 'table',
        head: ['Problem', 'Why it bites', 'What would help'],
        rows: [
          [
            'Tissue accessibility',
            'Methylation is tissue-specific and the tissue of interest is brain. Blood–brain correlation at any given CpG is usually weak and varies by site.',
            'Sites with validated cross-tissue correspondence; post-mortem brain cohorts; paired blood–brain reference panels',
          ],
          [
            'Cell composition',
            'Whole blood is a mixture, and illness, stress, smoking and medication all shift the mixture. An apparent methylation difference can be a difference in which cells were in the tube.',
            'Cell-type deconvolution, sorted cells, or single-cell methods',
          ],
          [
            'Direction of causation',
            'Depression, its treatment, smoking, BMI and sleep all alter methylation. A difference measured during an episode may be downstream of everything about being in one.',
            'Prospective sampling before onset; Mendelian randomisation using methylation quantitative trait loci',
          ],
          [
            'Statistical scale',
            'Hundreds of thousands of CpGs tested in samples of a few hundred, with effects measured in fractions of a percent of methylation.',
            'Consortium-scale epigenome-wide studies with replication cohorts',
          ],
        ],
        caption: 'None of these is a reason to dismiss the field. All of them are reasons that specific human claims are weaker than they sound.',
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'There is a cleaner way to think about what epigenetics adds. The question "is it genes or environment?" was always badly posed, because the mechanisms by which an environment has a lasting effect must be physical, and gene regulation is one of the obvious candidate mechanisms. Epigenetics is therefore not evidence <em>against</em> genetic explanation; it is a proposal about the machinery through which the environment acts. What it cannot do, on its own, is establish that a given exposure caused a given outcome in humans.',
      },
      {
        kind: 'p',
        html: 'Transgenerational inheritance is the claim that deserves the most caution. In humans, three mechanisms could produce an association between a grandparent\'s exposure and a grandchild\'s outcome without any epigenetic transmission at all: shared environment persisting across generations, altered parenting transmitted behaviourally, and in utero exposure of the fetal germline — which makes the third generation the first truly unexposed one. The germline is also extensively demethylated and remethylated between generations, which is a mechanistic obstacle to transmission rather than a proof of impossibility. Animal work reporting transmitted phenotypes exists; human evidence of transmitted <em>marks</em> with functional consequence does not meet the standard applied elsewhere in this course.',
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'Where epigenetic measurement is genuinely useful now',
        html: 'As a biomarker of exposure rather than a mechanism of disease. Methylation-based estimators of smoking, alcohol intake and biological age are reproducible and are used as covariates and as outcome measures in other research. That is a real contribution, and it is a different claim from "depression is epigenetic".',
      },
      {
        kind: 'p',
        html: 'Finally, note how this lesson connects back to the previous one. Candidate-gene studies failed because the effects sought were far larger than those that exist. Candidate-CpG studies have the same structure, the same sample sizes, and the same publication incentives. The field has started to respond the same way the genetics field did, by pooling into consortia and demanding replication, which is the right response and will take the same decade.',
      },
    ],
    experiment: {
      lab: 'genetics',
      preset: 'epigenetics',
      intro:
        'The model shows methylation at a glucocorticoid receptor promoter under different early-life conditions, and lets you apply a simulated HDAC inhibitor. Watch what reversal does — and read the model card, because the reversal is modelled from rodent experiments and the human equivalent does not exist.',
      tasks: [
        { id: 'adversity', text: 'Compare methylation across early-life conditions' },
        { id: 'reversal', text: 'Apply the simulated reversal and watch expression recover' },
        { id: 'modelcard', text: 'Open the model card and find what the model cannot tell you' },
      ],
    },
    checks: ['epg-c1', 'epg-c2'],
    practical: {
      scenario:
        'A simulated press release reports that adults who experienced childhood adversity show 4% higher methylation at a stress-related gene in blood (n = 180, p = 0.003), and concludes that "childhood trauma leaves a permanent mark on the genome that drives adult depression". The sample was recruited from a depression clinic; adversity was assessed by adult retrospective questionnaire.',
      questions: ['epg-p1', 'epg-p2'],
      synthetic: true,
    },
    keyPoints: [
      'Epigenetic marks change gene expression without changing sequence; methylation and histone acetylation are the two usually measured.',
      'The maternal-care rodent work is strong because it combined exposure, mark, physiology, cross-fostering and pharmacological reversal.',
      'Human studies measure the wrong tissue, in a mixture of cell types, usually after the outcome has already occurred.',
      'Epigenetics describes machinery through which environment may act; it is not itself evidence of causation.',
      'Human transgenerational epigenetic inheritance of psychiatric risk is not established, and simpler explanations fit the data.',
      'Methylation is currently most useful as a reproducible marker of exposure, not as a mechanism of disease.',
    ],
    refs: ['weaver2004', 'heim2001', 'nanni2012', 'felitti1998', 'border2019', 'egan2003', 'mcewen1998'],
    quiz: ['epg-q1', 'epg-q2', 'epg-q3', 'epg-q4'],
    concepts: ['epigenetics', 'early-adversity', 'causal-direction', 'replication'],
  },

  {
    id: 'treatment-resistance',
    module: 14,
    title: 'When treatments do not work',
    summary:
      'What "treatment-resistant depression" actually names, why a third of patients end up there, and how to think about the sequence of options without pretending the evidence is stronger than it is.',
    minutes: 26,
    difficulty: 3,
    reviewed: REVIEWED,
    objectives: [
      'State the usual definition of treatment-resistant depression and what it is a definition of',
      'Identify pseudo-resistance and list what should be checked before accepting the label',
      'Order the treatment options by strength of evidence rather than by novelty',
      'Explain why the sequencing evidence is weaker than the number of available options suggests',
    ],
    lecture: [
      {
        kind: 'claim',
        claim: {
          text: 'Treatment-resistant depression is conventionally defined as failure to respond to two or more adequate antidepressant trials in the current episode. It is a definition based on treatment history, not on a distinct biology.',
          evidence: 'strong',
          source: 'human-observational',
          refs: ['fava2003', 'mcintyre2023'],
        },
      },
      {
        kind: 'p',
        html: 'Read that definition again and notice what it does not contain: any feature of the patient. Two people can both be "treatment-resistant" with nothing in common except a list of what has been tried. That is not a criticism of the term — it does useful work in trials and in deciding what to offer next — but it is the reason that searching for the biology of treatment resistance has been unrewarding. The category was constructed from treatment history, so there is no particular reason for it to carve anything biological at its joints.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Pseudo-resistance comes first',
        html: 'Before accepting the label: was the dose adequate and taken for long enough; was it actually taken; is there an undiagnosed bipolar diathesis, which changes everything about what to offer; is there an untreated anxiety disorder, substance use, or sleep disorder; is there an unrecognised medical contributor such as thyroid disease; and is something in the person\'s life maintaining the episode that no drug addresses? A substantial fraction of apparent resistance resolves at this step.',
      },
      {
        kind: 'figure',
        figure: 'trd-pathway',
        caption: 'Before the label: the pseudo-resistance checks. After it: the options, ordered by strength of evidence.',
      },
      {
        kind: 'p',
        html: 'The scale of the problem comes from sequential-treatment studies. In the largest such study, remission rates fell with each successive step and dropout rose, so that the cumulative figure depended heavily on how non-completers were handled — which is exactly what the protocol-faithful reanalysis disputed. Whichever figure you take, the pattern is the same and it is the clinically important one: <em>each further step helps fewer people than the one before</em>. And because that study had no placebo arm, none of its remission figures can be attributed to the drugs.',
      },
      {
        kind: 'table',
        head: ['Option', 'Evidence', 'What to hold in mind'],
        rows: [
          [
            'Electroconvulsive therapy',
            'Superior to sham and to pharmacotherapy; the strongest efficacy evidence in this table',
            'Cognitive effects, particularly retrograde autobiographical memory, are real and are the central trade-off. Relapse after a course is common without continuation treatment.',
          ],
          [
            'Repetitive TMS / theta burst',
            'Superior to sham in randomised trials; iTBS non-inferior to 10 Hz rTMS',
            'Effect sizes are moderate; the course is five days a week for weeks; durability data are weaker than acute data.',
          ],
          [
            'Ketamine and esketamine',
            'Rapid antidepressant effect replicated in randomised trials, including in treatment-resistant samples; one trial found ketamine non-inferior to ECT in non-psychotic TRD',
            'Effects wane over days to weeks without repeated dosing; blinding is compromised by the dissociative experience; long-term safety of repeated use is not established.',
          ],
          [
            'Augmentation with a second agent',
            'Randomised evidence of benefit for several augmentation strategies over continued monotherapy',
            'Benefit is modest; adds the side-effect burden of a second drug; much of the evidence is industry-sponsored and short.',
          ],
          [
            'Psychotherapy added or switched to',
            'Combination outperforms either alone for moderate-to-severe depression; relapse prevention is where psychological treatment has its clearest advantage',
            'Chronically under-offered at this stage, partly because it is harder to arrange than a prescription.',
          ],
          [
            'Deep brain stimulation',
            'Investigational: open-label results striking, randomised sham-controlled trials negative or inconclusive',
            'Neurosurgical risk. Appropriate only inside a trial.',
          ],
        ],
        caption: 'Ordered by strength of evidence, which is close to the reverse of the order in which these options generate media coverage.',
      },
      {
        kind: 'claim',
        claim: {
          text: 'In treatment-resistant depression, a single intravenous dose of ketamine produced antidepressant effects within hours that were still present at 24 hours — a time course incompatible with the assumption that antidepressant action requires weeks.',
          evidence: 'strong',
          source: 'human-interventional',
          refs: ['zarate2006', 'murrough2013'],
        },
      },
    ],
    deepDive: [
      {
        kind: 'p',
        html: 'The glutamate literature grew out of this finding rather than predicting it. Stress alters glutamate release and clearance, glial cells that take glutamate up are reduced in post-mortem studies, and the rapid-acting agents converge on glutamatergic signalling and synaptogenesis in rodents. That is a coherent story, and it is also a story assembled after the clinical observation, which is a reason to hold it more loosely than its tidiness invites.',
      },
      {
        kind: 'p',
        html: 'An oral NMDA-modulating combination — dextromethorphan with bupropion — reached phase 3 and approval in the United States in 2022, with separation from placebo reported from week one in a six-week trial. It is worth being precise about what that shows: a modest advantage over placebo in a short industry-funded trial with no active comparator. Whether it offers anything over an established antidepressant, and what happens past six weeks, are open questions that the approval does not answer.',
      },
      {
        kind: 'hypotheses',
        items: [
          {
            name: 'Resistance is severity',
            idea: 'Treatment-resistant patients are at the severe end of a continuum, not a separate group.',
            support: 'Baseline severity, chronicity and prior episode count predict non-response; no biological boundary has been found.',
            against: 'Some severely ill patients respond promptly to first-line treatment, and some mildly ill patients do not respond to anything.',
            evidence: 'emerging',
          },
          {
            name: 'Resistance is misclassification',
            idea: 'Much apparent resistance is unrecognised bipolarity, comorbidity, substance use, or a maintaining psychosocial factor.',
            support: 'Careful reassessment reclassifies a meaningful fraction; bipolar depression responds differently and worsens on some antidepressants.',
            against: 'Cannot account for all of it; many carefully assessed patients remain unresponsive.',
            evidence: 'strong',
          },
          {
            name: 'Resistance is a distinct mechanism',
            idea: 'A subgroup has a different underlying biology — inflammatory, metabolic, or circuit-level — that monoaminergic drugs do not address.',
            support: 'Elevated CRP predicts poorer response to some antidepressants and better response to anti-inflammatory treatment in one stratified trial; immunometabolic subgroups replicate in large cohorts.',
            against: 'Not demonstrated prospectively as a treatment-selection rule; the stratified trial evidence is a single 60-person study awaiting replication.',
            evidence: 'preliminary',
          },
        ],
      },
      {
        kind: 'callout',
        tone: 'rose',
        title: 'What the evidence does not tell you',
        html: 'There is no validated algorithm for choosing the next step. Guidelines sequence options by consensus and by the strength of evidence for each option considered alone, because head-to-head trials of <em>sequences</em> barely exist. When a clinician says "we could try X or Y", that is usually an accurate report of the evidence rather than indecision.',
      },
      {
        kind: 'p',
        html: 'Two things are worth saying plainly to anyone who has worked through several failed treatments. The first is that non-response to two drugs with the same mechanism is weak evidence about the third, especially if it works differently — the conditional probabilities here are not as bleak as sequential remission rates make them look, because dropout and non-adherence contribute heavily to those rates. The second is that the ceiling of what current treatment can do is real and is not the patient\'s failing. Both of those are true at once, and the second is not a reason to stop at the first.',
      },
    ],
    experiment: {
      lab: 'pharm',
      preset: 'trials',
      intro:
        'Open the trial-outcome view and read the per-trial caveats before the numbers. The point of this exercise is to notice how much of the apparent difference between options disappears once you account for what each trial compared itself against and who it enrolled.',
      tasks: [
        { id: 'trials', text: 'Compare the reported outcomes across trials' },
        { id: 'caveat', text: 'Read at least three per-trial caveats' },
        { id: 'modelcard', text: 'Open the model card and find why this lab cannot guide prescribing' },
      ],
    },
    checks: ['trd-c1', 'trd-c2'],
    practical: {
      scenario:
        'A simulated patient has had two antidepressants, each for four weeks, stopping the first for nausea at week three and taking the second "most days". They drink most evenings, sleep about five hours, and describe periods lasting several days last year of needing almost no sleep while feeling unusually energetic and productive.',
      questions: ['trd-p1', 'trd-p2'],
      synthetic: true,
    },
    keyPoints: [
      'TRD is defined by treatment history, not biology, which is why it has no characteristic biological signature.',
      'Pseudo-resistance — inadequate dose or duration, non-adherence, unrecognised bipolarity, comorbidity — must be excluded first.',
      'Each successive treatment step helps fewer people; sequential studies without a placebo arm cannot attribute their remission rates to the drugs.',
      'Ordered by evidence, ECT is strongest, then rTMS and ketamine, then augmentation; DBS remains investigational.',
      'Ketamine showed that a multi-week delay is not intrinsic to antidepressant action, which reframed the mechanistic question.',
      'There is no validated algorithm for choosing the next step, because trials of sequences barely exist.',
    ],
    refs: ['fava2003', 'mcintyre2023', 'rush2006', 'pigott2023', 'zarate2006', 'murrough2013', 'anand2023', 'popova2019', 'iosifescu2022', 'sanacora2012', 'kuhn1958', 'ectreview2003', 'blumberger2018', 'cuijpers2020', 'lam2024canmat', 'raison2013'],
    quiz: ['trd-q1', 'trd-q2', 'trd-q3', 'trd-q4', 'trd-q5'],
    concepts: ['trd', 'pseudo-resistance', 'sequencing', 'ketamine', 'evidence-grading'],
  },
]
