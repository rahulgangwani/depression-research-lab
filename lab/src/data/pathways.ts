import type { EvidenceLevel } from './types'

/**
 * Biological pathway diagrams for the Pathway Explorer.
 *
 * Each pathway is a small graph of nodes (molecules, enzymes, cells, structures)
 * and edges (conversion, activation, inhibition, transport). Learners step
 * through the pathway one edge at a time, and can switch interventions on to see
 * which steps are blocked or boosted.
 */

export interface PwNode {
  id: string
  label: string
  sub?: string
  /** Grid position: column, row. */
  col: number
  row: number
  kind: 'metabolite' | 'enzyme' | 'protein' | 'cell' | 'structure' | 'outcome' | 'input'
  about: string
}

export interface PwEdge {
  from: string
  to: string
  label?: string
  kind: 'convert' | 'activate' | 'inhibit' | 'transport'
  about: string
}

export interface Intervention {
  id: string
  name: string
  /** Edge indices (from→to keys) that this intervention blocks. */
  blocks?: string[]
  boosts?: string[]
  note: string
  refs: string[]
}

export interface PathwayDef {
  id: string
  name: string
  blurb: string
  nodes: PwNode[]
  edges: PwEdge[]
  interventions: Intervention[]
  evidence: EvidenceLevel
  evidenceNote: string
  refs: string[]
  /** Teaching narrative for the step-through walk. */
  walk: string[]
}

const key = (f: string, t: string) => `${f}->${t}`

export const PATHWAY_DEFS: PathwayDef[] = [
  {
    id: 'serotonin',
    name: 'Serotonin synthesis, release and clearance',
    blurb: 'From dietary tryptophan to a postsynaptic signal, and the two places where drugs and inflammation intervene.',
    evidence: 'established',
    evidenceNote: 'The biochemistry is textbook-established. What is contested is whether changes anywhere along it cause depression.',
    refs: ['cowen2015', 'moncrieff2022', 'meyer2004', 'savitz2020'],
    nodes: [
      { id: 'trp', label: 'Tryptophan', sub: 'dietary amino acid', col: 0, row: 1, kind: 'input', about: 'An essential amino acid obtained from food. It must cross the blood–brain barrier in competition with other large neutral amino acids.' },
      { id: 'tph2', label: 'TPH2', sub: 'tryptophan hydroxylase 2', col: 1, row: 1, kind: 'enzyme', about: 'The rate-limiting enzyme of neuronal serotonin synthesis. It is not saturated at normal tryptophan levels, which is why dietary depletion can lower brain serotonin.' },
      { id: '5htp', label: '5-HTP', sub: '5-hydroxytryptophan', col: 2, row: 1, kind: 'metabolite', about: 'The intermediate between tryptophan and serotonin.' },
      { id: 'serotonin', label: 'Serotonin', sub: '5-HT, in vesicles', col: 3, row: 1, kind: 'metabolite', about: 'Packaged into vesicles by VMAT2 for release. Reserpine blocks that packaging.' },
      { id: 'ido', label: 'IDO / TDO', sub: 'induced by cytokines', col: 1, row: 0, kind: 'enzyme', about: 'Indoleamine 2,3-dioxygenase diverts tryptophan into the kynurenine pathway. Inflammation induces it, which is a key link between the immune and serotonin systems.' },
      { id: 'kyn', label: 'Kynurenine', sub: 'alternative route', col: 2, row: 0, kind: 'metabolite', about: 'Tryptophan that goes this way is no longer available for serotonin synthesis, and its downstream metabolites act on NMDA receptors.' },
      { id: 'cleft', label: 'Synaptic cleft', sub: 'released 5-HT', col: 4, row: 1, kind: 'structure', about: 'Released serotonin diffuses in the cleft, where its concentration is set by the balance of release and clearance.' },
      { id: 'sert', label: 'SERT', sub: 'serotonin transporter', col: 4, row: 2, kind: 'protein', about: 'Pumps serotonin back into the presynaptic terminal. This is the direct molecular target of SSRIs.' },
      { id: 'auto', label: '5-HT1A autoreceptor', sub: 'presynaptic brake', col: 3, row: 2, kind: 'protein', about: 'Senses serotonin and reduces firing of raphe neurons. It desensitises over weeks, which is one explanation for the delay in clinical response.' },
      { id: 'post', label: 'Postsynaptic receptors', sub: '5-HT1A, 5-HT2A, others', col: 5, row: 1, kind: 'protein', about: 'Fourteen receptor subtypes with different and sometimes opposite effects, which is why "more serotonin" is not a complete description of what a drug does.' },
      { id: 'mao', label: 'MAO-A', sub: 'monoamine oxidase', col: 5, row: 2, kind: 'enzyme', about: 'Breaks serotonin down inside the terminal. MAOIs inhibit it.' },
      { id: 'signal', label: 'Emotional processing shift', sub: 'downstream effect', col: 6, row: 1, kind: 'outcome', about: 'Experimental-medicine studies show that SSRIs shift attention and memory away from negative material within hours, long before mood changes.' },
    ],
    edges: [
      { from: 'trp', to: 'tph2', kind: 'transport', label: 'uptake', about: 'Tryptophan enters the neuron and meets the rate-limiting enzyme.' },
      { from: 'tph2', to: '5htp', kind: 'convert', label: 'hydroxylation', about: 'TPH2 adds a hydroxyl group. This step limits the rate of the whole pathway.' },
      { from: '5htp', to: 'serotonin', kind: 'convert', label: 'decarboxylation', about: 'AADC removes a carboxyl group to give serotonin, which VMAT2 then loads into vesicles.' },
      { from: 'trp', to: 'ido', kind: 'transport', label: 'competing route', about: 'The same tryptophan pool can be committed to kynurenine instead.' },
      { from: 'ido', to: 'kyn', kind: 'convert', about: 'IDO converts tryptophan to kynurenine; cytokines increase this flux.' },
      { from: 'serotonin', to: 'cleft', kind: 'transport', label: 'exocytosis', about: 'An action potential triggers calcium-dependent vesicle fusion and release.' },
      { from: 'cleft', to: 'sert', kind: 'transport', label: 'reuptake', about: 'SERT clears most released serotonin. Blocking it raises cleft concentration within minutes.' },
      { from: 'cleft', to: 'auto', kind: 'activate', label: 'feedback', about: 'Serotonin acting on autoreceptors reduces further firing, partly cancelling the effect of reuptake blockade in the first weeks.' },
      { from: 'auto', to: 'serotonin', kind: 'inhibit', label: 'reduces release', about: 'Negative feedback onto the presynaptic neuron.' },
      { from: 'cleft', to: 'post', kind: 'activate', label: 'binding', about: 'Occupancy of postsynaptic receptors, which saturates at high concentrations.' },
      { from: 'sert', to: 'mao', kind: 'transport', about: 'Recaptured serotonin is either repackaged or degraded.' },
      { from: 'post', to: 'signal', kind: 'activate', label: 'downstream', about: 'Receptor activation changes intracellular signalling and, over time, gene expression and synaptic structure.' },
    ],
    interventions: [
      { id: 'ssri', name: 'SSRI', blocks: [key('cleft', 'sert')], note: 'Blocks about 80% of transporters at clinical doses within a day, yet clinical response takes weeks: the pathway shows why the two are not the same thing.', refs: ['meyer2004', 'harmer2009'] },
      { id: 'maoi', name: 'MAOI', blocks: [key('sert', 'mao')], note: 'Prevents breakdown rather than reuptake, so transmitter accumulates in the terminal as well as the cleft.', refs: ['cipriani2018'] },
      { id: 'depletion', name: 'Tryptophan depletion', blocks: [key('trp', 'tph2')], note: 'Lowers mood mainly in people with a family history or remitted patients taking serotonergic drugs, not in healthy volunteers: the system is not a simple lever.', refs: ['ruhe2007'] },
      { id: 'inflammation', name: 'Inflammation (IDO induction)', boosts: [key('trp', 'ido'), key('ido', 'kyn')], note: 'Cytokines divert tryptophan away from serotonin synthesis and toward NMDA-active metabolites.', refs: ['savitz2020', 'miller2016'] },
      { id: 'chronic', name: 'Weeks of treatment (autoreceptor desensitisation)', blocks: [key('auto', 'serotonin')], note: 'As autoreceptors desensitise, firing recovers and the net serotonergic effect grows. This is one explanation for the delay in response.', refs: ['harmer2017'] },
    ],
    walk: [
      'Start with the raw material. Tryptophan comes from food and must cross into the brain, competing with other amino acids for the same transporter.',
      'TPH2 is the bottleneck. Because it is not saturated, the supply of tryptophan genuinely constrains how much serotonin can be made.',
      'Two more steps give serotonin, which is loaded into vesicles. Reserpine, the drug whose association with low mood inspired the monoamine hypotheses, blocks this loading.',
      'Now notice the branch at the top. Inflammation induces IDO, which commits tryptophan to kynurenine instead. The same molecule feeds two different systems.',
      'Firing releases serotonin into the cleft. Its concentration there is a balance, not a level: release against clearance.',
      'SERT does most of the clearing. An SSRI blocks it, so cleft concentration rises within minutes to hours.',
      'But serotonin also hits autoreceptors, which cut firing. In the first weeks these partly cancel the drug\'s effect; as they desensitise over roughly a fortnight, the net effect grows.',
      'Postsynaptic receptors are plural and heterogeneous. Fourteen subtypes with different signalling mean "raising serotonin" is not one intervention but many.',
      'The final step is the one that matters clinically, and it is the least direct: changes in emotional processing, and later in mood, that depend on what the person then experiences and relearns.',
    ],
  },
  {
    id: 'hpa',
    name: 'HPA axis and the stress response',
    blurb: 'From threat appraisal to cortisol and back again, with the feedback loop that decides how long the response lasts.',
    evidence: 'established',
    evidenceNote: 'The endocrine cascade is established physiology. What is contested is how often, and in whom, its dysregulation contributes to depression.',
    refs: ['pariante2008', 'holsboer2000', 'mcewen1998', 'stetler2011'],
    nodes: [
      { id: 'stressor', label: 'Stressor', sub: 'real or appraised', col: 0, row: 1, kind: 'input', about: 'Physical or psychological. Appraisal matters: controllability and predictability change the response as much as the event does.' },
      { id: 'amygdala', label: 'Amygdala', sub: 'threat detection', col: 1, row: 1, kind: 'structure', about: 'Detects significance quickly and drives the hypothalamus. Its output is excitatory to the stress axis.' },
      { id: 'pvn', label: 'Hypothalamic PVN', sub: 'CRH neurons', col: 2, row: 1, kind: 'structure', about: 'The paraventricular nucleus integrates excitatory and inhibitory inputs and releases CRH into the portal circulation.' },
      { id: 'crh', label: 'CRH', sub: '+ vasopressin', col: 3, row: 1, kind: 'metabolite', about: 'Corticotropin-releasing hormone. CRH antagonists were developed as antidepressants and failed in trials, which argues against a simple causal role.' },
      { id: 'pituitary', label: 'Anterior pituitary', col: 4, row: 1, kind: 'structure', about: 'Responds to CRH by releasing ACTH into the bloodstream.' },
      { id: 'acth', label: 'ACTH', col: 5, row: 1, kind: 'metabolite', about: 'Adrenocorticotropic hormone, the circulating signal to the adrenal cortex.' },
      { id: 'adrenal', label: 'Adrenal cortex', col: 6, row: 1, kind: 'structure', about: 'Synthesises cortisol on demand; it is not stored, which is why the response takes minutes rather than seconds.' },
      { id: 'cortisol', label: 'Cortisol', col: 7, row: 1, kind: 'metabolite', about: 'Mobilises energy, suppresses non-urgent functions and feeds back to stop its own release. Helpful acutely, costly when sustained.' },
      { id: 'gr', label: 'Glucocorticoid receptor', sub: 'hippocampus, PFC, pituitary', col: 6, row: 2, kind: 'protein', about: 'Mediates negative feedback. If its function is impaired, the brake fails and cortisol stays high: "glucocorticoid resistance".' },
      { id: 'hippocampus', label: 'Hippocampus', sub: 'feedback brake', col: 4, row: 2, kind: 'structure', about: 'GR-rich and inhibitory to the PVN. Chronic high cortisol causes dendritic atrophy here in animals, which weakens the brake further.' },
      { id: 'load', label: 'Allostatic load', sub: 'cumulative cost', col: 8, row: 1, kind: 'outcome', about: 'The wear from repeated or unterminated responses: metabolic, immune, cardiovascular and neural.' },
      { id: 'scn', label: 'Suprachiasmatic nucleus', sub: 'circadian drive', col: 1, row: 0, kind: 'structure', about: 'Imposes the daily cortisol rhythm, with a peak shortly after waking, on top of any stress response.' },
    ],
    edges: [
      { from: 'stressor', to: 'amygdala', kind: 'activate', about: 'Appraised threat activates the amygdala within tens of milliseconds.' },
      { from: 'amygdala', to: 'pvn', kind: 'activate', label: 'excitatory', about: 'Drives CRH neurons, largely via relay nuclei.' },
      { from: 'scn', to: 'pvn', kind: 'activate', label: 'circadian', about: 'Sets the daily rhythm of CRH drive, independent of stressors.' },
      { from: 'pvn', to: 'crh', kind: 'convert', about: 'CRH is released into the hypophyseal portal vessels.' },
      { from: 'crh', to: 'pituitary', kind: 'activate', about: 'CRH reaches the pituitary through a dedicated local circulation.' },
      { from: 'pituitary', to: 'acth', kind: 'convert', about: 'ACTH is released into the systemic circulation.' },
      { from: 'acth', to: 'adrenal', kind: 'activate', about: 'ACTH reaches the adrenal cortex through the bloodstream, which takes minutes.' },
      { from: 'adrenal', to: 'cortisol', kind: 'convert', about: 'Cortisol is synthesised and released.' },
      { from: 'cortisol', to: 'gr', kind: 'activate', label: 'binding', about: 'Cortisol crosses membranes and binds intracellular receptors.' },
      { from: 'gr', to: 'hippocampus', kind: 'activate', about: 'GR activation in the hippocampus engages the inhibitory pathway back to the PVN.' },
      { from: 'hippocampus', to: 'pvn', kind: 'inhibit', label: 'negative feedback', about: 'The brake. When it works, cortisol returns to baseline within hours.' },
      { from: 'gr', to: 'pituitary', kind: 'inhibit', label: 'fast feedback', about: 'Direct feedback at the pituitary, the step tested by the dexamethasone suppression test.' },
      { from: 'cortisol', to: 'load', kind: 'activate', label: 'if sustained', about: 'Repeated or unterminated responses accumulate cost.' },
      { from: 'load', to: 'gr', kind: 'inhibit', label: 'degrades feedback', about: 'A vicious circle: sustained cortisol reduces GR function, which weakens the brake, which sustains cortisol.' },
    ],
    interventions: [
      { id: 'chronic', name: 'Chronic stress (GR down-regulation)', blocks: [key('hippocampus', 'pvn')], note: 'With the brake weakened, the same stressor produces a longer response. Elevated cortisol is found on average in depression, with larger effects in melancholic presentations.', refs: ['pariante2008', 'stetler2011'] },
      { id: 'dst', name: 'Dexamethasone suppression test', boosts: [key('gr', 'pituitary')], note: 'A synthetic glucocorticoid tests pituitary feedback. Non-suppression was proposed as a diagnostic test for melancholia in 1981 but proved far too non-specific.', refs: ['carroll1981'] },
      { id: 'crh-antagonist', name: 'CRH receptor antagonist', blocks: [key('crh', 'pituitary')], note: 'Mechanistically appealing and clinically unsuccessful: blocking this step did not treat depression in trials.', refs: ['holsboer2000'] },
      { id: 'early', name: 'Early-life adversity', blocks: [key('hippocampus', 'pvn')], note: 'Associated with lasting sensitisation of CRH and cortisol responses, and with more methylation at the GR promoter in post-mortem human tissue.', refs: ['heim2001', 'mcgowan2009', 'weaver2004'] },
    ],
    walk: [
      'A stressor is not an event but an appraisal. The same event produces a different response depending on whether it feels controllable.',
      'The amygdala reacts in milliseconds and drives the hypothalamus. The fast autonomic response (adrenaline) happens on this timescale too.',
      'The PVN releases CRH into a tiny private circulation that runs only to the pituitary.',
      'The pituitary releases ACTH into the general bloodstream, which is why the next step takes minutes, not milliseconds.',
      'The adrenal cortex synthesises cortisol on demand. Peak cortisol arrives some 15–30 minutes after the stressor.',
      'Now the important part: cortisol switches off its own production, through glucocorticoid receptors in the hippocampus, prefrontal cortex and pituitary.',
      'In a healthy response that brake returns cortisol to baseline within a couple of hours. The response was adaptive, and it ended.',
      'Under chronic load, GR function falls. The brake weakens, cortisol stays high, and sustained cortisol damages the hippocampus, weakening the brake further. The loop is the pathology, not the hormone.',
      'Note what this does not say. Elevated cortisol is found in a subset of patients, not all. And when drugs blocked CRH directly, depression did not improve.',
    ],
  },
  {
    id: 'kynurenine',
    name: 'Kynurenine pathway',
    blurb: 'Where inflammation meets both the serotonin and glutamate systems.',
    evidence: 'emerging',
    evidenceNote: 'The enzymology is well established; its contribution to depression in humans is suggestive but inconsistent, and peripheral metabolites may not reflect brain levels.',
    refs: ['savitz2020', 'miller2016', 'felger2013'],
    nodes: [
      { id: 'cytokine', label: 'Cytokines', sub: 'IL-6, TNF-α, IFN-γ', col: 0, row: 1, kind: 'input', about: 'Peripheral or central inflammatory signals.' },
      { id: 'ido', label: 'IDO1 / TDO', col: 1, row: 1, kind: 'enzyme', about: 'The committing enzymes. IFN-γ is a particularly strong inducer of IDO1.' },
      { id: 'trp', label: 'Tryptophan', col: 1, row: 0, kind: 'metabolite', about: 'The shared substrate: more than 90% of body tryptophan goes down this route rather than to serotonin.' },
      { id: 'kyn', label: 'Kynurenine', col: 2, row: 1, kind: 'metabolite', about: 'Crosses the blood–brain barrier and is then handled differently by different cell types.' },
      { id: 'astro', label: 'Astrocytes', sub: 'KAT enzymes', col: 3, row: 0, kind: 'cell', about: 'Convert kynurenine to kynurenic acid, which blocks NMDA receptors: the neuroprotective branch.' },
      { id: 'microglia', label: 'Microglia', sub: 'KMO enzyme', col: 3, row: 2, kind: 'cell', about: 'Convert kynurenine toward 3-hydroxykynurenine and quinolinic acid: the potentially neurotoxic branch. Inflammation shifts the balance this way.' },
      { id: 'kyna', label: 'Kynurenic acid', sub: 'NMDA antagonist', col: 4, row: 0, kind: 'metabolite', about: 'Blocks NMDA and α7-nicotinic receptors. Too much may impair cognition; too little removes a protective buffer.' },
      { id: 'quin', label: 'Quinolinic acid', sub: 'NMDA agonist', col: 4, row: 2, kind: 'metabolite', about: 'An NMDA receptor agonist and a generator of oxidative stress at high concentrations.' },
      { id: 'nmda', label: 'NMDA receptor tone', col: 5, row: 1, kind: 'protein', about: 'The net effect depends on the ratio of the two branches rather than on either metabolite alone.' },
      { id: 'serotonin', label: 'Serotonin synthesis', col: 2, row: 0, kind: 'outcome', about: 'Reduced, because the shared substrate has been diverted.' },
      { id: 'symptoms', label: 'Fatigue, anhedonia, slowing', col: 6, row: 1, kind: 'outcome', about: 'The symptom cluster most consistently linked to inflammation, rather than sadness itself.' },
    ],
    edges: [
      { from: 'cytokine', to: 'ido', kind: 'activate', label: 'induces', about: 'Inflammatory cytokines increase enzyme expression.' },
      { from: 'trp', to: 'ido', kind: 'transport', about: 'Tryptophan is the substrate.' },
      { from: 'ido', to: 'kyn', kind: 'convert', about: 'The committing step of the pathway.' },
      { from: 'ido', to: 'serotonin', kind: 'inhibit', label: 'diverts substrate', about: 'Every molecule committed here is unavailable for serotonin synthesis.' },
      { from: 'kyn', to: 'astro', kind: 'transport', about: 'Taken up by astrocytes.' },
      { from: 'kyn', to: 'microglia', kind: 'transport', about: 'Taken up by microglia, which have the enzymes for the other branch.' },
      { from: 'astro', to: 'kyna', kind: 'convert', about: 'Kynurenine aminotransferases make kynurenic acid.' },
      { from: 'microglia', to: 'quin', kind: 'convert', about: 'Kynurenine 3-monooxygenase starts the route to quinolinic acid.' },
      { from: 'kyna', to: 'nmda', kind: 'inhibit', about: 'Antagonises NMDA receptors.' },
      { from: 'quin', to: 'nmda', kind: 'activate', about: 'Agonises NMDA receptors.' },
      { from: 'nmda', to: 'symptoms', kind: 'activate', label: 'if imbalanced', about: 'Excess excitatory tone is proposed to contribute to the inflammation-associated symptom cluster.' },
    ],
    interventions: [
      { id: 'kmo', name: 'KMO inhibition (experimental)', blocks: [key('microglia', 'quin')], note: 'Shifts flux toward the neuroprotective branch in animal models. No validated human treatment exists.', refs: ['savitz2020'] },
      { id: 'anti', name: 'Anti-inflammatory treatment', blocks: [key('cytokine', 'ido')], note: 'Meta-analysis found anti-inflammatory drugs reduced depressive symptoms overall, with heterogeneous and often low-quality trials.', refs: ['kohlerforsberg2019', 'raison2013'] },
      { id: 'ifn', name: 'Interferon-α therapy', boosts: [key('cytokine', 'ido')], note: 'Patients given interferon-α for melanoma developed major depression far more often than those pretreated with paroxetine: human experimental evidence that immune activation can cause depressive episodes.', refs: ['musselman2001', 'miller2016'] },
    ],
    walk: [
      'Start at the top-left. Inflammation is the input, and its first target here is an enzyme, not a neuron.',
      'IDO and TDO commit tryptophan to this pathway. Notice that the substrate is shared with serotonin synthesis, so inducing one reduces the other.',
      'Kynurenine itself is neutral. What matters is which cell type gets it next.',
      'Astrocytes make kynurenic acid, which blocks NMDA receptors. Microglia make quinolinic acid, which activates them. The branch ratio, not the total, is the quantity of interest.',
      'Inflammation shifts the balance toward the microglial branch, so NMDA tone rises.',
      'The symptom end of the pathway is specific: fatigue, anhedonia and psychomotor slowing, not sadness. That matches what interferon-α does to patients, and what inflammation correlates with in cohorts.',
      'Two cautions. Most human studies measure blood metabolites, which may not reflect the brain. And inflammation is elevated in only about a quarter of people with depression, so this pathway cannot be the whole story.',
    ],
  },
  {
    id: 'bdnf',
    name: 'BDNF, TrkB and synaptic plasticity',
    blurb: 'The signalling cascade that links activity, antidepressants and the structure of synapses.',
    evidence: 'strong',
    evidenceNote: 'The cascade is well characterised in cells and rodents. Direct human evidence is largely indirect (serum BDNF, PET synaptic density) and weaker than the animal literature.',
    refs: ['duman2012', 'nibuya1995', 'li2010', 'casarotto2021', 'molendijk2014'],
    nodes: [
      { id: 'activity', label: 'Neural activity', sub: 'and exercise', col: 0, row: 1, kind: 'input', about: 'Depolarisation and calcium entry drive activity-dependent BDNF release; exercise raises BDNF in animals and humans.' },
      { id: 'bdnf', label: 'BDNF', sub: 'released', col: 1, row: 1, kind: 'protein', about: 'Brain-derived neurotrophic factor. The Val66Met variant reduces activity-dependent secretion.' },
      { id: 'trkb', label: 'TrkB receptor', col: 2, row: 1, kind: 'protein', about: 'The receptor tyrosine kinase for BDNF. One study reported that antidepressants bind it directly, which would unify drug classes around plasticity; that claim needs replication.' },
      { id: 'mtor', label: 'mTORC1', col: 3, row: 0, kind: 'protein', about: 'Drives local protein synthesis in dendrites. Blocking it prevented ketamine\'s behavioural effects in rats.' },
      { id: 'creb', label: 'CREB', sub: 'transcription factor', col: 3, row: 2, kind: 'protein', about: 'Changes gene expression, a slower route that matches the weeks-long time course of conventional antidepressants.' },
      { id: 'proteins', label: 'Synaptic proteins', sub: 'GluA1, PSD-95, synapsin', col: 4, row: 0, kind: 'protein', about: 'The building materials for new and stronger synapses.' },
      { id: 'spines', label: 'Dendritic spines', col: 5, row: 1, kind: 'structure', about: 'New spines appear within a day of ketamine in mice; they are not needed for the initial effect but are needed to sustain it.' },
      { id: 'circuit', label: 'Circuit function', col: 6, row: 1, kind: 'outcome', about: 'Restored prefrontal circuit activity, and in animal models, reversal of stress-induced behaviours.' },
      { id: 'stress', label: 'Chronic stress', sub: 'glucocorticoids', col: 1, row: 2, kind: 'input', about: 'Reduces BDNF expression and causes dendritic atrophy in prefrontal cortex and hippocampus.' },
      { id: 'ketamine', label: 'Ketamine', sub: 'NMDA blockade', col: 2, row: 0, kind: 'input', about: 'Produces a glutamate burst and rapid BDNF release, bypassing the monoamine route.' },
    ],
    edges: [
      { from: 'activity', to: 'bdnf', kind: 'activate', label: 'release', about: 'Activity-dependent secretion.' },
      { from: 'stress', to: 'bdnf', kind: 'inhibit', about: 'Chronic glucocorticoid exposure lowers BDNF expression in hippocampus and prefrontal cortex.' },
      { from: 'ketamine', to: 'bdnf', kind: 'activate', label: 'rapid', about: 'NMDA blockade de-suppresses translation, releasing BDNF within minutes to hours.' },
      { from: 'bdnf', to: 'trkb', kind: 'activate', about: 'Binding dimerises and autophosphorylates the receptor.' },
      { from: 'trkb', to: 'mtor', kind: 'activate', label: 'fast', about: 'Via PI3K/Akt: local protein synthesis within hours.' },
      { from: 'trkb', to: 'creb', kind: 'activate', label: 'slow', about: 'Via MAPK and CaMK: transcriptional changes over days to weeks.' },
      { from: 'mtor', to: 'proteins', kind: 'activate', about: 'Translation of synaptic proteins already present as mRNA in the dendrite.' },
      { from: 'creb', to: 'proteins', kind: 'activate', about: 'Transcription of plasticity-related genes, including BDNF itself: a positive loop.' },
      { from: 'proteins', to: 'spines', kind: 'activate', about: 'New spines form and existing synapses strengthen.' },
      { from: 'stress', to: 'spines', kind: 'inhibit', label: 'atrophy', about: 'Chronic stress retracts dendrites and eliminates spines in animals; human post-mortem work found fewer synapses and lower synapse-gene expression.' },
      { from: 'spines', to: 'circuit', kind: 'activate', about: 'Restored connectivity supports normal circuit function.' },
    ],
    interventions: [
      { id: 'ssri-chronic', name: 'Chronic SSRI', boosts: [key('trkb', 'creb')], note: 'Chronic, but not acute, antidepressant treatment raised hippocampal BDNF and TrkB mRNA in rats, matching the delayed clinical response.', refs: ['nibuya1995'] },
      { id: 'ket', name: 'Ketamine', boosts: [key('ketamine', 'bdnf'), key('trkb', 'mtor')], note: 'Acts through the fast mTOR arm rather than the slow transcriptional one, which is the leading explanation for its speed.', refs: ['li2010', 'autry2011', 'modasava2019'] },
      { id: 'exercise', name: 'Exercise', boosts: [key('activity', 'bdnf')], note: 'Raises BDNF in animal models; in humans exercise reduces depressive symptoms, though the mechanism cannot be confirmed from clinical trials alone.', refs: ['noetel2024', 'duman2012'] },
      { id: 'met', name: 'BDNF Val66Met carrier', blocks: [key('activity', 'bdnf')], note: 'Reduces activity-dependent BDNF secretion in cell models and is associated with memory and hippocampal differences, but not robustly with depression risk in large genetic studies.', refs: ['egan2003', 'border2019'] },
      { id: 'stressor', name: 'Chronic stress', boosts: [key('stress', 'bdnf'), key('stress', 'spines')], note: 'The model\'s depressogenic input: lower BDNF, pruned spines, reduced capacity to potentiate.', refs: ['duman2012', 'kang2012'] },
    ],
    walk: [
      'Two inputs compete at the left: activity (including exercise) raises BDNF, chronic stress lowers it.',
      'BDNF acts on TrkB, and from there the cascade splits into a fast arm and a slow arm. That split is the key to the whole module.',
      'The fast arm, through mTORC1, makes proteins from mRNA already waiting in the dendrite. It works in hours, which is the timescale of ketamine.',
      'The slow arm, through CREB, changes which genes are transcribed. It works in days to weeks, which is the timescale of SSRIs. Nibuya et al. found that only chronic, not acute, antidepressant treatment raised BDNF.',
      'Both arms converge on synaptic proteins, then on spines.',
      'Moda-Sava and colleagues separated the steps: ketamine\'s behavioural effect began before new spines appeared, but the spines were required to sustain it. Mechanism and maintenance are different questions.',
      'Finally, be careful with the human evidence. Serum BDNF is lower in depression on average, but it comes mostly from platelets, effect sizes shrank in larger studies, and publication bias was detectable. The cascade is solid; the biomarker is not.',
    ],
  },
  {
    id: 'reward',
    name: 'Reward prediction and the motivation circuit',
    blurb: 'How a dopamine signal becomes a decision about whether something is worth the effort.',
    evidence: 'strong',
    evidenceNote: 'The prediction-error account is established in animals and supported in humans. How it goes wrong in depression, and in which direction, is less settled.',
    refs: ['schultz1997', 'treadway2011', 'huys2013', 'hikosaka2010'],
    nodes: [
      { id: 'cue', label: 'Cue', sub: 'predicts reward', col: 0, row: 1, kind: 'input', about: 'Any stimulus that has been learned to predict an outcome.' },
      { id: 'vta', label: 'VTA dopamine neurons', col: 1, row: 1, kind: 'cell', about: 'Fire a burst when an outcome is better than predicted, pause when it is worse.' },
      { id: 'rpe', label: 'Prediction error', sub: 'actual − expected', col: 2, row: 1, kind: 'metabolite', about: 'The teaching signal. Note that it encodes surprise, not pleasure: a fully predicted reward produces no burst.' },
      { id: 'nacc', label: 'Nucleus accumbens', col: 3, row: 1, kind: 'structure', about: 'Where the teaching signal meets contextual input and updates the value of actions.' },
      { id: 'value', label: 'Updated value', col: 4, row: 1, kind: 'metabolite', about: 'The learned worth of the option, revised by the learning rate times the prediction error.' },
      { id: 'effort', label: 'Effort cost', sub: 'dACC, insula', col: 4, row: 2, kind: 'structure', about: 'Subtracted from value. Separable from how much the reward is liked.' },
      { id: 'vmpfc', label: 'vmPFC', sub: 'valuation', col: 5, row: 1, kind: 'structure', about: 'Compares net values across options.' },
      { id: 'choice', label: 'Choice and vigour', col: 6, row: 1, kind: 'outcome', about: 'Whether the action is taken, and how energetically.' },
      { id: 'lhb', label: 'Lateral habenula', col: 1, row: 0, kind: 'structure', about: 'Fires when outcomes are worse than expected and inhibits dopamine neurons: the anti-reward arm.' },
      { id: 'stress', label: 'Chronic stress', col: 2, row: 2, kind: 'input', about: 'Disrupts mesocorticolimbic function; proposed as the route from stress to anhedonia.' },
    ],
    edges: [
      { from: 'cue', to: 'vta', kind: 'activate', about: 'After learning, the dopamine burst shifts from the reward to the earliest predictor of it.' },
      { from: 'vta', to: 'rpe', kind: 'convert', about: 'Firing rate encodes the signed prediction error.' },
      { from: 'lhb', to: 'vta', kind: 'inhibit', label: 'via RMTg', about: 'Worse-than-expected outcomes suppress dopamine firing.' },
      { from: 'rpe', to: 'nacc', kind: 'transport', about: 'Dopamine release in the accumbens.' },
      { from: 'nacc', to: 'value', kind: 'convert', label: '× learning rate', about: 'Value is updated in proportion to the error and the learning rate.' },
      { from: 'value', to: 'vmpfc', kind: 'activate', about: 'Values are compared.' },
      { from: 'effort', to: 'vmpfc', kind: 'inhibit', label: 'subtracts', about: 'Anticipated effort reduces net value.' },
      { from: 'stress', to: 'nacc', kind: 'inhibit', about: 'Chronic stress alters reward processing in this circuit.' },
      { from: 'vmpfc', to: 'choice', kind: 'activate', about: 'The decision and how vigorously it is pursued.' },
    ],
    interventions: [
      { id: 'lowsens', name: 'Reduced reward sensitivity', blocks: [key('rpe', 'nacc')], note: 'Model fitting across studies associated anhedonia with reduced reward sensitivity rather than a reduced learning rate: the preference still forms, but more weakly.', refs: ['huys2013'] },
      { id: 'higheffort', name: 'Raised effort cost', boosts: [key('effort', 'vmpfc')], note: 'Produces reduced motivation with intact pleasure, which is why anhedonia needs to be separated into "wanting" and "liking".', refs: ['treadway2011'] },
      { id: 'lhb-burst', name: 'Habenula burst firing', boosts: [key('lhb', 'vta')], note: 'In rodents, NMDA-dependent bursting here drove depression-like behaviour and ketamine blocked it.', refs: ['yang2018', 'hikosaka2010'] },
    ],
    walk: [
      'Follow the signal, not the feeling. The dopamine burst at the left is a prediction error: it responds to surprise, not to pleasure.',
      'After learning, the burst moves from the reward itself to the cue that predicts it. Schultz and colleagues showed this shift in monkeys.',
      'The error reaches the accumbens, where it updates the value of the action, scaled by a learning rate.',
      'Separately, anticipated effort is subtracted. Two people can value the same reward identically and still behave differently because one weighs the effort more heavily.',
      'This is why anhedonia needs dissecting. Reduced pleasure, reduced reward sensitivity, slower learning and higher effort cost all look like "not bothering", but they are different mechanisms with different signatures.',
      'The habenula at the top supplies the opposite signal, inhibiting dopamine when things go worse than expected.',
      'Finally, note the disagreement in the animal literature: two papers in the same issue of Nature found opposite effects of stimulating VTA dopamine neurons, depending on the stress paradigm. Circuit-level causation is not simple.',
    ],
  },
]

export const PATHWAY_BY_ID: Record<string, PathwayDef> = Object.fromEntries(PATHWAY_DEFS.map((p) => [p.id, p]))
export const edgeKey = key
