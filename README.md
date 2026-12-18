# The Depression Research & Learning Laboratory

An interactive course on the science of depression — mechanisms, detection, prevention and treatment — built around simulations you manipulate rather than figures you look at.

Every claim carries an evidence grade. Every source is a real publication whose DOI or PMID was checked against Crossref or PubMed. Where the field disagrees, both sides are taught along with the reason the question is still open.

> **This is an educational site.** It does not diagnose depression, its simulated biomarkers are not diagnostic tests, and its treatment models cannot be used to choose or adjust a medication. If you are in crisis, contact your local emergency number or a crisis line — [findahelpline.com](https://findahelpline.com) lists verified services by country (988 in the US and Canada, 116 123 in the UK and Ireland, 13 11 14 in Australia).

---

## What's inside

| | |
|---|---|
| **15 modules** | From "what the diagnosis actually is" through brain circuits, neurotransmitters, plasticity, the stress axis, inflammation, genetics, sleep, psychology, biomarkers, prevention, pharmacology, neuromodulation, psychotherapy and emerging research |
| **32 lessons** | Each in nine parts: introduction → visual lecture → deep dive → interactive experiment → knowledge check → practical exercise → summary → research connections → final quiz. Explanations come at three levels (plain, scientific, advanced) |
| **13 interactive labs** | 3D brain explorer, pathway explorer, synapse, HPA axis, immune, circadian, plasticity, reward learning, biomarker analysis, brain stimulation, pharmacology, genetics, and cognition/behaviour |
| **215 quiz questions** | Seven formats — multiple choice, select-all, ordering, matching, sorting, diagram labelling and calculation — with feedback on every option |
| **177 publications** | Each summarised as research question, design, sample, methods, findings, limitations and implications, with a link to the source |
| **5 cumulative assessments** | Cross-module, weighted toward interpreting data and weighing evidence rather than recall |

Every lab has a **model card** stating what you can change, what the model assumes, which relationships are modelled rather than measured, and what cannot be inferred from it. Synthetic data and simulated patients are labelled wherever they appear.

Progress, bookmarks and quiz scores are stored in your browser's local storage only. Nothing is sent anywhere, and there are no accounts.

---

## Running it locally

### Prerequisites

- **Node.js 20.19 or later** (or 22.12+). Check with `node -v`. Get it from [nodejs.org](https://nodejs.org) or, on Windows, `winget install OpenJS.NodeJS.LTS`.
- **Git**, to clone the repository.

### Steps

```bash
git clone https://github.com/rahulgangwani/depression-research-lab.git
cd depression-research-lab/lab
npm install
npm run dev
```

Then open **http://127.0.0.1:5173** in your browser. The dev server reloads as you edit files.

> On Windows, if `npm` is not recognised right after installing Node, open a new terminal so it picks up the updated `PATH`.

### Building a production copy

```bash
npm run build      # type-checks, then writes the static site to lab/dist/
npm run preview    # serves lab/dist/ at http://127.0.0.1:4173
```

The build uses relative paths and hash-based routing, so `lab/dist/` can be served from any static host or sub-path without configuration. It does need to be served over HTTP rather than opened as a file, because the 3D brain model is fetched at runtime.

### Integrity checks

```bash
npm run check:content   # every lesson, question, lab and citation reference resolves (offline, ~1 s)
npm run check:refs      # every DOI/PMID is checked against Crossref and PubMed (network, several minutes)
```

Run `check:content` after any change to lessons or questions. Run `check:refs` after adding or editing a paper.

---

## Project layout

```
lab/
├── public/anatomy/        Cortical surface mesh (CC BY-SA 4.0, see ATTRIBUTION.txt)
├── scripts/               check-content.mjs, check-references.mjs
└── src/
    ├── app/               Hash router and the local-storage progress store
    ├── data/
    │   ├── papers.ts      The research library: every citable publication
    │   ├── modules.ts     The 15 modules and their scope
    │   ├── lessons/       Lesson content, one file per curriculum phase
    │   ├── questions/     Quiz questions, mirroring the lesson files
    │   ├── regions.ts     Brain regions and pathways for the 3D explorer
    │   └── types.ts       The data model shared by everything above
    ├── sim/               Numerical models behind the labs (no UI code)
    ├── labs/              One component per lab, plus registry.tsx
    ├── three/             Three.js scene for the brain explorer
    ├── ui/                App shell, quiz engine, charts, lesson blocks, diagrams
    └── pages/             Route-level pages
```

Content, research, simulations, questions, evidence grades and learner progress are kept in separate modules so each can grow without touching the others.

### Adding content

- **A paper** — add an entry to `src/data/papers.ts` with a DOI or PMID, then run `npm run check:refs`. Summarise from the source itself, not from an abstract or a secondary account.
- **A lesson** — add a `Lesson` object to a file in `src/data/lessons/`. Its `checks`, `practical.questions` and `quiz` fields list question ids.
- **Questions** — add them to the matching file in `src/data/questions/`, using the ids the lesson lists.
- **A lab** — add a simulation in `src/sim/`, a component in `src/labs/`, and an entry in `src/labs/registry.tsx`. Every lab must render a `ModelCard`.

Then run `npm run check:content` and `npm run build`.

---

## Research and simulation integrity

These rules are what the site is built around, and they apply to contributions:

- No fabricated citations. Every paper is a real publication checked against Crossref or PubMed by DOI or PMID.
- There is **no live literature feed**. The data layer and verification script are designed so one could be added; the site does not pretend to update itself.
- Preprints are labelled as not peer reviewed. Animal, human observational and human interventional evidence are distinguished on every claim.
- Conflicting findings are shown side by side, not resolved silently. Small samples and unreplicated findings are flagged in the sentence that makes the claim.
- Statistical significance is never presented as proof of causation.
- Simulations identify their variables, state their assumptions, separate modelled relationships from established physiology, and produce **no clinical prediction for any individual**.
- Established treatments are distinguished from experimental or investigational ones.

Each lesson records the date its research was last reviewed.

---

## Acknowledgements

- Course structure and teaching approach were inspired by the [Subthalamic Lab](https://aneeshd98.github.io/subthalamic-lab/), an interactive teaching site on deep brain stimulation for Parkinson's disease.
- The cortical surface mesh is redistributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); the full credit chain is in [`lab/public/anatomy/ATTRIBUTION.txt`](lab/public/anatomy/ATTRIBUTION.txt).
- Built with [React](https://react.dev), [Vite](https://vite.dev) and [Three.js](https://threejs.org). Charts and diagrams are hand-built SVG.

This project is independent and is not affiliated with any of the journals, institutions or research groups whose work it cites.
