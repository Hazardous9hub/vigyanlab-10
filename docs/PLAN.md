# VigyanLab 10 — Branch Plan (`feat/notes-experiments-mcq-pyq`)

## Four Core Pillars
1. **Notes (PDF-Extracted, Watermark-Free, Sequential & Interactive):** All 14 chapter PDFs merged into 13 chapters (Ch. 9 combines Reflection + Refraction). Publisher headers/watermarks (`PNCF`, `Publishing`, `PW`, `ALLEN`, page tags) and CBSE 2026–27 excluded topics (Ch. 8 Evolution, Ch. 10 sunrise/sunset colour, Ch. 12 motor/EMI/generator) are scrubbed cleanly. Rendered sequentially with Zajno motion, `@oreo-design/doodle-icons`, chapter-tinted archival paper, and `KatexFormula`.
2. **Experiments (Right Beside Notes):** Side-by-side split desk (`lg: 7 cols Notes | 5 cols sticky Experiments`, mobile toggle). PDF-extracted activities include `Aim`, `Materials`, `Steps`, **bolded KaTeX chemical equations**, `Before → After` colour-change swatches, `Gas Evolved` (animated bubbles), `Precipitate` (settling particles), `Observation`, and `Conclusion / Result`. Biology chapters feature interactive clickable SVG labelled diagrams.
3. **Competitive MCQ Sprint (1-Minute Timer):** Extracted from the 13 text-based CBSE sample & board question papers (`31-1-1`..`31-3-3` English pages + `SQP1` 2026–27 through `SQP4` 2023–24). Supports both **60s / Question** (default) and **60s Total Sprint**, streak bonuses, Web Audio SFX, keyboard shortcuts (`1–4`), and Supabase leaderboard sync (`localStorage` fallback).
4. **PYQs (1M, 2M, 3M, 4M Case-Based, 5M — Questions Only):** Clean personal-practice question bank grouped by marks and source paper/year with Solved checkboxes, blank rough-work scratchpad (`localStorage`), and `@media print` exam sheet view.

## Known Scope Notes
- **9 scanned image-only board papers** (`31-4-1`..`31-6-3`) contain 0 extractable text characters; OCR tooling (`tesseract`) is not installed locally, so all 13 text-extractable papers are processed first while keeping `scripts/extract_papers.py` ready for future OCR ingestion.
- **Existing interactive labs & mini-games** remain accessible inside each chapter studio alongside the 4 primary pillars.
