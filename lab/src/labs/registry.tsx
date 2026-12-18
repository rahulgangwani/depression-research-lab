import type { ComponentType } from 'react'
import { BrainExplorerLazy } from './BrainExplorerLazy'
import { PathwayExplorer } from './PathwayExplorer'
import { SynapseLab } from './SynapseLab'
import { StressLab } from './StressLab'
import { ImmuneLab } from './ImmuneLab'
import { CircadianLab } from './CircadianLab'
import { PlasticityLab } from './PlasticityLab'
import { RewardLab } from './RewardLab'
import { BiomarkerLab } from './BiomarkerLab'
import { StimulationLab } from './StimulationLab'
import { PharmLab } from './PharmLab'
import { GeneticsLab } from './GeneticsLab'
import { CognitionLab } from './CognitionLab'

/**
 * Every laboratory takes the same two props so lessons can embed any of them.
 *
 * `preset` selects a starting state (a drug, a scenario, a pathway, a view) so a
 * lesson can drop the learner straight into the relevant configuration.
 * `tasks` are the things the lesson wants the learner to actually do; the lab
 * marks them complete when the learner's actions satisfy them, and completion is
 * stored in the progress store.
 */
export interface LabProps {
  preset?: string
  tasks?: { id: string; text: string }[]
}

export interface LabDef {
  id: string
  title: string
  blurb: string
  /** What the learner manipulates, in one phrase: shown on lab cards. */
  manipulate: string
  kind: 'anatomy' | 'molecular' | 'systems' | 'data' | 'treatment' | 'behavioural'
  /** Module ids this lab belongs to, for cross-linking from the curriculum. */
  modules: string[]
  component: ComponentType<LabProps>
  /** Preset values this lab understands, for lesson authors and the labs index. */
  presets?: { value: string; label: string }[]
}

/** BrainExplorer predates the shared props, so it is adapted here rather than rewritten. */
function BrainExplorerLab({ preset }: LabProps) {
  return <BrainExplorerLazy focus={preset ? preset.split(',') : undefined} />
}

export const LABS: LabDef[] = [
  {
    id: 'brain',
    title: 'Interactive 3D brain explorer',
    blurb:
      'A real cortical surface mesh with schematic deep structures and circuit pathways drawn through it. Pick any region to read what it does, how it connects, what is reported in depression, and whether that evidence is correlational or causal.',
    manipulate: 'Regions, pathways, overlays, cross-sections',
    kind: 'anatomy',
    modules: ['brain', 'neuromodulation'],
    component: BrainExplorerLab,
    presets: [
      { value: 'sgacc,dlpfc', label: 'Stimulation targets' },
      { value: 'nacc,vta,habenula', label: 'Reward circuit' },
      { value: 'amygdala,hippocampus,hypothalamus', label: 'Stress circuit' },
    ],
  },
  {
    id: 'pathways',
    title: 'Biological pathway explorer',
    blurb:
      'Five molecular pathways — serotonin, the HPA axis, the kynurenine branch, BDNF signalling and the reward circuit — as graphs you can step through, with interventions that visibly block or boost individual steps.',
    manipulate: 'Pathway steps, drugs and interventions',
    kind: 'molecular',
    modules: ['neurotransmitters', 'stress', 'inflammation', 'plasticity'],
    component: PathwayExplorer,
    presets: [
      { value: 'serotonin', label: 'Serotonin' },
      { value: 'hpa', label: 'HPA axis' },
      { value: 'kynurenine', label: 'Kynurenine' },
      { value: 'bdnf', label: 'BDNF' },
      { value: 'reward', label: 'Reward' },
    ],
  },
  {
    id: 'synapse',
    title: 'Synapse laboratory',
    blurb:
      'A monoamine synapse running as a live kinetic model: synthesis, release, reuptake, autoreceptor feedback and receptor occupancy. Add a transporter blocker and watch why the cleft change is immediate but the clinical change is not.',
    manipulate: 'Synthesis, firing, reuptake blockade, receptors',
    kind: 'molecular',
    modules: ['neurotransmitters', 'pharmacology'],
    component: SynapseLab,
    presets: [
      { value: 'ssri', label: 'SSRI' },
      { value: 'snri', label: 'SNRI' },
      { value: 'reserpine', label: 'Reserpine' },
      { value: 'ampt', label: 'Depletion study' },
    ],
  },
  {
    id: 'hpa',
    title: 'Stress and HPA axis laboratory',
    blurb:
      'A four-compartment model of the stress axis with glucocorticoid feedback. Run an acute stressor, weeks of chronic stress, a full circadian day, or the dexamethasone suppression test — the most instructive failed biomarker in psychiatry.',
    manipulate: 'Stressor timing, feedback sensitivity, scenarios',
    kind: 'systems',
    modules: ['stress', 'biomarkers'],
    component: StressLab,
    presets: [
      { value: 'acute', label: 'Acute stressor' },
      { value: 'chronic', label: 'Chronic stress' },
      { value: 'dst', label: 'Dexamethasone test' },
    ],
  },
  {
    id: 'immune',
    title: 'Inflammation laboratory',
    blurb:
      'Cytokines, CRP, microglial activation and the kynurenine diversion, with the symptom profile they are hypothesised to produce. Includes the subgroup comparison that explains why a whole-group average hides the effect.',
    manipulate: 'Cytokines, adiposity, IDO activity, challenge',
    kind: 'systems',
    modules: ['inflammation', 'biomarkers'],
    component: ImmuneLab,
    presets: [
      { value: 'state', label: 'Signalling cascade' },
      { value: 'challenge', label: 'Immune challenge' },
      { value: 'subgroup', label: 'Who is inflamed?' },
    ],
  },
  {
    id: 'circadian',
    title: 'Sleep and circadian laboratory',
    blurb:
      'The two-process model of sleep regulation with a phase-response curve for light. Shift your light exposure, change sleep pressure, or run a night of total sleep deprivation and watch the paradox it produces.',
    manipulate: 'Light timing, sleep pressure, circadian phase',
    kind: 'systems',
    modules: ['sleep', 'prevention'],
    component: CircadianLab,
    presets: [
      { value: 'processes', label: 'Two processes' },
      { value: 'hypnogram', label: 'Sleep architecture' },
      { value: 'light', label: 'Light and phase' },
    ],
  },
  {
    id: 'plasticity',
    title: 'Neuroplasticity laboratory',
    blurb:
      'A dendritic segment whose spines grow, strengthen and retract under stress, BDNF signalling, mTOR activation and activity. Compare four treatment routes from one stressed starting state, and run an LTP protocol.',
    manipulate: 'Stress, BDNF, mTOR, activity, exercise',
    kind: 'molecular',
    modules: ['plasticity', 'pharmacology'],
    component: PlasticityLab,
    presets: [
      { value: 'dendrite', label: 'Dendrite over time' },
      { value: 'compare', label: 'Treatment routes' },
      { value: 'ltp', label: 'LTP protocol' },
    ],
  },
  {
    id: 'reward',
    title: 'Reward and motivation laboratory',
    blurb:
      'A probabilistic reward task driven by a reinforcement-learning agent. Separate reduced pleasure from reduced learning from reduced willingness to work — three mechanisms that look identical in a behavioural summary.',
    manipulate: 'Reward sensitivity, learning rate, effort cost',
    kind: 'behavioural',
    modules: ['brain', 'psychological'],
    component: RewardLab,
    presets: [
      { value: 'task', label: 'Run the task' },
      { value: 'compare', label: 'Compare profiles' },
      { value: 'rpe', label: 'Prediction error' },
    ],
  },
  {
    id: 'biomarker',
    title: 'Biomarker analysis laboratory',
    blurb:
      'Generate a synthetic cohort, build a classifier from any combination of twelve candidate markers, and watch what happens to its positive predictive value when you move from a research sample to the general population.',
    manipulate: 'Markers, thresholds, sample size, prevalence',
    kind: 'data',
    modules: ['biomarkers', 'inflammation'],
    component: BiomarkerLab,
    presets: [
      { value: 'single', label: 'One marker' },
      { value: 'model', label: 'Build a model' },
      { value: 'prevalence', label: 'Screening maths' },
      { value: 'eeg', label: 'EEG signals' },
    ],
  },
  {
    id: 'stimulation',
    title: 'Brain stimulation laboratory',
    blurb:
      'Nine stimulation modalities compared on the dimensions that actually separate them: depth, focality, direction of effect, target and evidence status. Includes the TMS coil placement problem and the DBS target debate.',
    manipulate: 'Modality, intensity, target, protocol',
    kind: 'treatment',
    modules: ['neuromodulation'],
    component: StimulationLab,
    presets: [
      { value: 'compare', label: 'Compare modalities' },
      { value: 'tms', label: 'TMS' },
      { value: 'dbs', label: 'DBS' },
      { value: 'ect', label: 'ECT' },
    ],
  },
  {
    id: 'pharm',
    title: 'Pharmacology laboratory',
    blurb:
      'Dose, blood level and transporter occupancy for nine agents, with the hyperbolic relationship that explains withdrawal on the last few milligrams, and a trial comparison that shows why cross-trial numbers cannot be compared.',
    manipulate: 'Drug, dose, schedule, taper shape',
    kind: 'treatment',
    modules: ['pharmacology'],
    component: PharmLab,
    presets: [
      { value: 'pk', label: 'Blood levels' },
      { value: 'occupancy', label: 'Dose and occupancy' },
      { value: 'taper', label: 'Stopping' },
      { value: 'trials', label: 'Trial outcomes' },
    ],
  },
  {
    id: 'genetics',
    title: 'Genetics laboratory',
    blurb:
      'A liability-threshold model with polygenic score and adversity, the gene–environment interaction that failed to replicate, a simulated GWAS that shows why sample size was the whole story, and a methylation model.',
    manipulate: 'Polygenic score, adversity, sample size',
    kind: 'data',
    modules: ['genetics'],
    component: GeneticsLab,
    presets: [
      { value: 'liability', label: 'Liability threshold' },
      { value: 'gxe', label: 'Gene × environment' },
      { value: 'gwas', label: 'Simulated GWAS' },
      { value: 'epigenetics', label: 'Methylation' },
    ],
  },
  {
    id: 'cognition',
    title: 'Cognitive and behavioural laboratory',
    blurb:
      'The maintaining loops themselves: a thought record you complete, a rumination loop you interrupt, and a behavioural activation schedule whose mood trajectory follows the model therapy is built on.',
    manipulate: 'Appraisals, activity schedule, avoidance',
    kind: 'behavioural',
    modules: ['psychological', 'psychotherapy'],
    component: CognitionLab,
    presets: [
      { value: 'appraisal', label: 'Thought record' },
      { value: 'rumination', label: 'Rumination loop' },
      { value: 'activation', label: 'Behavioural activation' },
    ],
  },
]

export const LAB_BY_ID: Record<string, LabDef> = Object.fromEntries(LABS.map((l) => [l.id, l]))

export const LAB_KIND_LABEL: Record<LabDef['kind'], string> = {
  anatomy: 'Anatomy',
  molecular: 'Molecular',
  systems: 'Whole-system',
  data: 'Data analysis',
  treatment: 'Treatment',
  behavioural: 'Behavioural',
}

/** Render a lab by id. Returns null for an unknown id so a lesson never breaks the page. */
export function Lab({ id, preset, tasks }: { id: string } & LabProps) {
  const def = LAB_BY_ID[id]
  if (!def) return null
  const C = def.component
  return <C preset={preset} tasks={tasks} />
}
