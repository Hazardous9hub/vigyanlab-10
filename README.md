# VigyanLab 10

Interactive 2D learning studio for **CBSE Class 10 Science (2026-27)** covering all 13 chapters across 5 units (80 marks), built with React 19, strict TypeScript, Vite 8, Tailwind CSS v4, `animejs` v5, `lenis`, and `KaTeX`.

[![Deploy VigyanLab 10 to GitHub Pages](https://github.com/Hazardous9hub/vigyanlab-10/actions/workflows/deploy.yml/badge.svg)](https://github.com/Hazardous9hub/vigyanlab-10/actions/workflows/deploy.yml)
![CBSE 2026-27](https://img.shields.io/badge/CBSE%202026--27-13%20Chapters%20%7C%2080M-141413)
![TypeScript Strict](https://img.shields.io/badge/TypeScript-strict-1D4ED8)
![Zero 3D](https://img.shields.io/badge/Architecture-Pure%202D-047857)

**Live Demo:** https://hazardous9hub.github.io/vigyanlab-10/

---

## Product Previews

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/atlas-hub.png" alt="VigyanLab 10 2D Science Atlas Hub" />
      <br />
      <sub><strong>2D Science Atlas Hub.</strong> Filter by CBSE board section (Chemistry 25M, Biology 30M, Physics 25M) or navigate across islands with mouse clicks, WASD, or arrow keys.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/optical-bench.png" alt="Chapter 9 Live Spherical Mirror Optical Bench" />
      <br />
      <sub><strong>Ch. 9 Spherical Mirror Optical Bench.</strong> Drag the candle or jump to NCERT presets to inspect ray convergence and live KaTeX mirror and magnification equations.</sub>
    </td>
  </tr>
</table>

---

## Architecture

Each chapter opens inside a 5-tab studio (`PortalHost`) backed by client-side progress persistence (`vigyanlab10_progress_v1` in `localStorage`) and `prefers-reduced-motion` support (`useReducedMotion`).

```mermaid
flowchart LR
  Hub["Archipelago2D Hub<br/>(5 Units / 13 Chapters)"] --> Host["PortalHost (5-Tab Studio)"]
  Host --> Slides["SLIDES<br/>SlideDeck + lenis Scroll View"]
  Host --> Exp["EXPERIMENT<br/>LabStage Lazy Registry (Ch. 1, 2, 8, 9, 11)"]
  Host --> Game["PUZZLE / GAME<br/>Native Puzzles + Sandboxed iframe (Ch. 13)"]
  Host --> Video["VIDEO<br/>Timestamps + Pause & Predict Checkpoints"]
  Host --> Sci["SCIENTISTS<br/>Indian & Global Pioneer Dossiers"]
  Game -- "postMessage (VIGYAN_XP)" --> Store["useProgress (localStorage)"]
  Slides --> Store
  Exp --> Store
  Video --> Store
```

### Studio Modules
- **SLIDES (`SlideDeck.tsx`):** Step-by-step concept frames with `ArrowLeft`/`ArrowRight` navigation, `KaTeX` equations (`KatexFormula.tsx`), collapsible `"Why?"` drawers, one-time XP micro-checks, and a continuous **Notebook Scroll View** powered by `lenis`.
- **EXPERIMENT (`LabStage.tsx`):** Lazy-loaded native 2D simulations with `animejs` v5 `createScope()` animations and `scope.revert()` cleanup:
  - **Ch. 1 (`Ch01ConservationScale.tsx`):** Spring-animated stoichiometric seesaw enforcing simplest whole-number ratios (`gcd === 1`) across four NCERT reactions.
  - **Ch. 2 (`Ch02PhTitrationLab.tsx`):** NCERT Activity 2.11 virtual pH meter (0-14), animated hydronium/hydroxide bars, and an $\text{HCl} + \text{NaOH}$ neutralization mixer.
  - **Ch. 8 (`Ch08MendelPunnettLab.tsx`):** Monohybrid (`3:1`), dihybrid (`9:3:3:1`), and human `XX`/`XY` inheritance simulator with 100-offspring stochastic runs.
  - **Ch. 9 (`Ch09OpticalBench.tsx`):** Draggable candle optical bench for concave and convex mirrors with real-time ray tracing and Cartesian sign-convention readouts.
  - **Ch. 11 (`Ch11OhmCircuitLab.tsx`):** Series vs. parallel resistor bench with current-flow animation scaled to $I = V/R_{\text{eq}}$ and Joule heating readouts.
- **PUZZLE / GAME (`GameStage.tsx`):** Native reasoning puzzles for Chapters 1-12, plus a sandboxed `<iframe>` drop-in game for **Ch. 13** (`/games/ch13/index.html`) that validates `event.origin === window.location.origin` before awarding `VIGYAN_XP`.
- **VIDEO (`VideoLessonPlayer.tsx`):** Chapter timestamp index paired with three Pause & Predict checkpoints per chapter and `KaTeX` explanations.
- **SCIENTISTS (`ScientistDossier.tsx`):** Balanced profiles pairing Indian scientists (Acharya P.C. Ray, Asima Chatterjee, Sushruta, Sir J.C. Bose, Panchanan Maheshwari, Har Gobind Khorana, Sir C.V. Raman, Satyendra Nath Bose, M.S. Swaminathan, Salim Ali) with global pioneers.

---

## CBSE 2026-27 Syllabus Coverage (80 Marks)

| Unit | Board Section | Weight | Chapters Included | Interactive Mode |
| :--- | :--- | :---: | :--- | :--- |
| **I. Chemical Substances** | Chemistry | 25M | Ch. 1 Reactions, Ch. 2 Acids/Bases/Salts, Ch. 3 Metals/Non-metals, Ch. 4 Carbon | Native Labs (Ch. 1, 2) + Slides, Puzzles, Video (Ch. 1-4) |
| **II. World of Living** | Biology | 25M | Ch. 5 Life Processes, Ch. 6 Control/Coordination, Ch. 7 Reproduction, Ch. 8 Heredity | Native Lab (Ch. 8) + Slides, Puzzles, Video (Ch. 5-8) |
| **III. Natural Phenomena** | Physics | 12M | Ch. 9 Light, Ch. 10 Human Eye & Colourful World | Native Lab (Ch. 9) + Slides, Puzzles, Video (Ch. 9-10) |
| **IV. Effects of Current** | Physics | 13M | Ch. 11 Electricity, Ch. 12 Magnetic Effects of Current | Native Lab (Ch. 11) + Slides, Puzzles, Video (Ch. 11-12) |
| **V. Natural Resources** | Biology | 5M | Ch. 13 Our Environment | Playground `iframe` Game + Slides, Video (Ch. 13) |

**CBSE 2026-27 Boundaries Applied:**
- **Ch. 8:** Evolution is excluded from board theory (noted as formative context only); lab and theory cover Mendelian crosses and `XX`/`XY` sex determination.
- **Ch. 10:** Colour of the Sun at sunrise and sunset is excluded.
- **Ch. 12:** Electric motor, electromagnetic induction, and electric generator are excluded.

---

## Tech Stack

| Layer | Packages |
| :--- | :--- |
| **UI & Build** | `react` 19.3, `typescript` ~7.0 (`strict: true`), `vite` 8.4, `@tailwindcss/vite` 4.3 |
| **Motion & Scroll** | `animejs` 5.1 (`createScope`, `spring`), `lenis` 1.3, `@lucasmarkes/hairline` 0.5 |
| **Math & Icons** | `katex` 0.19, `lucide-react` 1.94 |
| **Linting & CI** | `oxlint` 1.97, GitHub Actions Pages deploy, `vercel.json` |

---

## Repository Layout

```text
vigyanlab-10/
├── .github/workflows/deploy.yml   # Lint, build (GITHUB_ACTIONS base), and GitHub Pages deploy
├── docs/
│   ├── assets/                    # Live screenshots embedded in README
│   └── ncert_class10_science_master.md
├── public/games/ch13/index.html   # Sandboxed HTML/JS Playground game (VIGYAN_XP bridge)
├── src/
│   ├── chapters/                  # Self-contained 2D labs (ch01, ch02, ch08, ch09, ch11)
│   ├── components/
│   │   ├── studio/                # SlideDeck, LabStage, GameStage, VideoLessonPlayer, ScientistDossier
│   │   ├── Archipelago2D.tsx      # 2D Science Atlas Hub & board section filter
│   │   ├── KatexFormula.tsx       # Display & inline KaTeX renderer
│   │   └── PortalHost.tsx         # 5-tab chapter studio host
│   ├── data/curriculum.ts         # All 5 units, 13 chapters, slides, checkpoints, and scientists
│   ├── hooks/                     # useProgress.ts (localStorage), useReducedMotion.ts
│   └── types/vigyan.ts            # Strict TypeScript domain schemas
├── AGENTS.md                      # Repository engineering & curriculum invariants
├── vercel.json                    # Security headers and SPA rewrites
└── vite.config.ts                 # Dual Vercel (/) and GitHub Pages (/vigyanlab-10/) base
```

---

## Local Setup & Verification

```bash
git clone https://github.com/Hazardous9hub/vigyanlab-10.git
cd vigyanlab-10
npm install
npm run dev
```

Run the verification gate before committing or deploying:

```bash
npm run lint
npm run build
npm run preview
```

## Deployment

- **GitHub Pages:** `.github/workflows/deploy.yml` runs `npm ci`, `npm run lint`, and `npm run build` with `GITHUB_ACTIONS=true` (setting Vite `base` to `/vigyanlab-10/`), then publishes `dist/` via `actions/deploy-pages@v4`.
- **Vercel:** Imports directly with default `/` base path; `vercel.json` configures SPA rewrites (excluding `/assets/*`, `/games/*`, and `/favicon.svg`) and `X-Frame-Options: SAMEORIGIN` so the Ch. 13 `<iframe>` executes under the same origin.
