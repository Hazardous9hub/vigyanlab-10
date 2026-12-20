# VigyanLab 10

Interactive **2D NCERT Class 10 Science Studio** aligned with the **CBSE 2026–27** syllabus (13 chapters across 5 units, 80 marks).

## Features
- **2D Science Atlas Hub:** Filter by board section (`All Units 80M`, `Chemistry 25M`, `Biology 30M`, `Physics 25M`) with keyboard (`WASD` / Arrows) and click navigation.
- **5-Tab Chapter Studio:**
  1. **SLIDES:** Concept slides with `ArrowLeft`/`ArrowRight` navigation, `KaTeX` equations, `"Why?"` drawers, micro-checks, and **Notebook Scroll View** (`lenis`).
  2. **EXPERIMENT:** Native animated 2D labs for **Ch. 1** (Conservation Scale), **Ch. 2** (Virtual pH & Neutralization), **Ch. 8** (Mendel Pea Garden & `XX`/`XY`), **Ch. 9** (Optical Bench), and **Ch. 11** (Series/Parallel Ohm Circuit).
  3. **PUZZLE / GAME:** Native reasoning puzzles + sandboxed Playground `<iframe>` game (**Ch. 13**) with `window.postMessage` XP bridge.
  4. **VIDEO:** Timestamped chapter index and Pause & Predict checkpoints.
  5. **SCIENTISTS:** Paired Indian and global scientific pioneer dossiers.

## Local Development
```bash
npm install
npm run dev
```

## Verification & Build
```bash
npm run lint
npm run build
```
