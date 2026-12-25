# VigyanLab 10 — Architecture & File Structure

## Routes
- `#/` — Landing Hero
- `#/atlas` — 13-Chapter Orbital Dial
- `#/chapter/:id` — Chapter Studio (`Notes & Experiments` split desk, `MCQ Sprint`, `PYQs`, `Interactive Lab`, `Games`)
- `#/mcq-sprint` — Global All-Chapters 1-Minute Competitive MCQ Arena
- `#/pyqs` — Global Mark-Wise PYQ Bank (`1M / 2M / 3M / 4M Case-Based / 5M`)

## Key New Modules
- `scripts/extract_notes.py` — Parses 14 chapter PDFs → `src/data/extracted/notes/ch01.json`..`ch13.json`
- `scripts/extract_papers.py` — Parses 13 CBSE papers → `src/data/extracted/mcqs.json` & `pyqs.json`
- `src/data/extracted/index.ts` — Lazy-loading facade (code-split per chapter/bank)
- `src/components/studio/InteractiveNotesPane.tsx` — Sequential animated notes + Lenis + margin doodles + KaTeX
- `src/components/studio/ExperimentsDesk.tsx` — Side-by-side experiments with bold equations, colour/gas/ppt states & diagrams
- `src/components/studio/BioDiagramInspector.tsx` — Interactive clickable labelled biology SVGs (Ch. 5–8)
- `src/components/studio/DoodleMarginCue.tsx` — `@oreo-design/doodle-icons` + GSAP DrawSVG reveals
- `src/components/studio/CompetitiveMcqSprint.tsx` — 1-min timer (`per-question` / `total-sprint`), streaks, SFX, leaderboard
- `src/components/studio/PyqQuestionBank.tsx` — Questions-only mark-wise PYQ sheet + scratchpad + print CSS

## Persistence & Assets
- Reuses Supabase `SECURITY DEFINER` RPCs (`module_type`: `'quiz'`, `'activity'`, `'pyq'`) with `localStorage` fallback.
- Personal PYQ solved ticks & scratchpad notes persist locally (`vigyanlab10_pyq_notes_v1`).
- Static `/public/` URLs always prefixed with `import.meta.env.BASE_URL`.
