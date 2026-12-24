# VigyanLab 10 — Simplified & Creative Architecture Spec

> **Date:** 2026-12-23 (Revised for Simplicity & Creativeness via `/ponytail`, `frontend-design`, `design-taste-frontend`, and `impeccable`)  
> **Target Audience:** CBSE Class 10 Science Board Students (2026–27 Syllabus, 13 Chapters / 5 Units / 80 Marks) & Creator / Teacher Assessment  
> **Source Audit:** [audit_review_report.md](file:///C:/Users/user/.gemini/antigravity/brain/803f255f-7ea0-4f45-8844-473e9be17e8e/audit_review_report.md)

---

## 1. Design Read & Core Philosophy

**Design Read:** *Interactive CBSE Class 10 science studio for students and teacher assessment, with a playful archival-laboratory editorial language, leaning toward Tailwind v4 + minimal `shadcn/ui` primitives + `21st.dev` / `componentry.dev` motion accents + Zajno scroll choreography + chapter-tinted paper worlds.*

### Simplicity Rules (`/ponytail` + `frontend-design`)
1. **One Cohesive System, Zero Bloat:** Use `shadcn/ui` (`components.json`) for 6 accessible base primitives (`Dialog`, `Tabs`, `Button`, `Input`, `Badge`, `Table`) and cherry-pick at most 3–4 motion components from `21st.dev` / `componentry.dev` as clean local TSX files. Never mix competing UI kits.
2. **4 Shared Engines Instead of 65 Custom Screens:** Power all 13 chapters from structured chapter data modules feeding 4 unified studio modes (`Notes & Activities`, `Interactive Lab`, `Board PYQs`, `Games & Quiz`), keeping custom code focused on the high-impact labs (`Ch01`, `Ch02`, `Ch04`, `Ch08`, `Ch09`, `Ch11`, `Ch13`) and a single data-driven SVG activity simulator for remaining chapters.
3. **Spend Boldness in One Place per Surface:** Keep reading panes and question cards quiet, wide, and crisp (`< 75ch` prose, zero all-caps eyebrow clutter, zero middle-dot filler, zero uniform SaaS shadow grids). Reserve kinetic flair for the Hero 3D/Scroll centerpiece, animated NCERT reaction/pathway scenes, and celebratory answer feedback.
4. **Already-Installed First:** `animejs` (`^5.1.0`) and `lenis` (`^1.3.32`) are already installed in `package.json`. Add `motion`, `gsap`, `three` (+ `@types/three`), and `@supabase/supabase-js` only where each earns its weight. Skip external video-rendering pipelines (in-app `animejs` SVG walkthroughs + optional YouTube URL slot cover activities directly with zero broken links).

### Governance Amendments Required
- **[AGENTS.md](file:///d:/NCERT%2010th%20Science%20Website/AGENTS.md):** Permit `three`, `gsap`, `motion`, `@supabase/supabase-js`, and Tailwind-native `shadcn` primitives (`react-unity-webgl` and Redux remain banned); document Supabase + `localStorage` (`vigyanlab10_progress_v1`) fallback. Keep strict TypeScript (`strict: true`, zero `any`), `KatexFormula.tsx` for every formula/ion/superscript/subscript, CBSE 2026–27 exclusions (Ch. 8 Evolution formative-only; Ch. 10 sunrise/sunset colour excluded; Ch. 12 motor/EMI/generator excluded), `import.meta.env.BASE_URL`, `VIGYAN_XP` bridge, and `npm run lint && npm run build` exit `0`.
- **[MOTION_PRINCIPLES.md](file:///d:/NCERT%2010th%20Science%20Website/MOTION_PRINCIPLES.md):** Update Section 4 from *"Shivaling's Portfolio"* (`#000000` canvas) to VigyanLab 10's light paper + chapter-tinted palette while keeping all 8 Zajno motion techniques and 7 engineering guardrails.

---

## 2. Layered Page-by-Page Experience

Hash/state routing (`/`, `/atlas`, `/chapter/:id`, `/creator`) works identically on Vercel (`/`) and GitHub Pages (`/vigyanlab-10/`):

1. **Layer 1 — Landing Hero (`/`)**:
   - **Above the Fold (Interactive Opening):** Headline + direct `"Start Learning"` (opens Sign-In modal or enters Atlas), `"Preview as Guest"`, and subtle `"Teacher Portal"` link paired with **one signature lazy-loaded `Three.js` + `animejs` interactive prism/molecule centerpiece** on light drafting paper.
   - **Scroll Choreography (`Lenis` + `GSAP ScrollTrigger`):** Three focused scroll chapters using Zajno's *Masking*, *Parallax*, *Zoom*, and *Sticky Dimension* rules:
     1. *One-Screen Clarity* (Reactions, colours, gases, pathways, and formulas in a single glance)
     2. *Watch & Experiment* (Animated NCERT activities + live optical, circuit, carbon, and genetics labs)
     3. *Practice & Compete* (Previous-year board PYQs, crosswords, match-ups, treasure hunts, and leaderboard)
   - *Mobile & Reduced-Motion Guardrail:* `<768px` and `prefers-reduced-motion` disable scroll-pinning/parallax and use crisp static/opacity transitions.

2. **Layer 2 — Student Sign-In Modal & 13-Chapter Atlas (`/atlas`)**:
   - **Sign-In Modal (`shadcn Dialog`):** Student enters **Name**, **Phone Number** (10 digits), and **Email ID** (plus `"Preview as Guest"` option). Restores matching existing student records via Supabase RPC and merges any guest `localStorage` XP/scores.
   - **Atlas View:** Student greeting pill + total XP + CBSE board section filter (`All 80M`, `Chemistry 25M`, `Biology 30M`, `Physics 25M`), **fixed zero-rerender `Archipelago2D` map** (DOM `transform` ref instead of `setAvatar` inside `requestAnimationFrame`), and 13 clean Chapter Cards.

3. **Layer 3 — Chapter-Themed Studio (`/chapter/:id`)**:
   - Applies chapter-specific CSS variables (`--ch-paper`, `--ch-surface`, `--ch-accent`, `--ch-wash`) and opens a clear **"What do you want to learn?"** 4-tab studio (+ a compact `Scientists` drawer trigger in the chapter header):
     1. **`Notes & Activities`** — Single-go board master sheet (Chemistry: unified Reaction & Observation Table with colour-before/after swatches, gas/precipitate tags, and board importance; Biology: clickable SVG organ/pathway diagrams & equations; Physics/Environment: laws, sign conventions & trophic cycles) + **Interactive `animejs` Activity Stepper** (plus optional YouTube embed slot).
     2. **`Interactive Lab`** — Hands-on simulation/builder (detailed in Section 4).
     3. **`Board PYQs`** — Previous-year CBSE board MCQs and 2/3/5-mark descriptive questions with full balanced KaTeX reactions/diagrams, positive reinforcement on correct answers, and guided hints + **"Practice Again"** retry on mistakes.
     4. **`Games & Quiz`** — 4 reusable data-driven games (`Match the Following`, `Fill the Blocks`, `Mini Crossword / Clue Treasure Hunt`, `Competitive Sprint Quiz`).

4. **Layer 4 — Teacher / Creator Assessment Portal (`/creator`)**:
   - Protected by Supabase Teacher Auth (email + password) so classmates' phone numbers, emails, and scores remain private.
   - Shows roster search (`name`, `phone`, `email`), chapter completion matrix, average quiz/PYQ accuracy, and per-student activity & retry breakdown.

---

## 3. Chapter-Wise Visual Worlds

All 13 chapters stay high-contrast (`#141413` ink, `#575651` muted, `>= 4.5:1` contrast) on warm, distinct tinted paper surfaces (`--ch-paper`) with vivid accents (`--ch-accent`):

- **Ch. 1–4 (Chemistry):** Cool mineral & reagent paper tints (`#F4F7FF` cobalt, `#F7F4FF` litmus violet, `#F4F9FB` metallic slate, `#F9F6F2` warm carbon) with `#1D4ED8` / `#6D28D9` / `#0369A1` / `#4338CA` accents.
- **Ch. 5–8 (Biology):** Botanical & cellular tints (`#F3FAF6` leaf sage, `#F2F9F8` synapse teal, `#FFF5F7` floral rose, `#F6FAEE` Mendel pea) with `#047857` / `#0F766E` / `#BE123C` / `#3F6212` accents.
- **Ch. 9–12 (Physics):** Optical & electromagnetic tints (`#FFF7F4` prism ivory, `#F6F5FF` spectrum indigo, `#FFFBEB` copper amber, `#F4F7FA` solenoid steel) with `#D9381E` / `#4F46E5` / `#B45309` / `#1E40AF` accents.
- **Ch. 13 (Our Environment):** Terraced ecosystem paper (`#F5FAF2`) with `#15803D` + `#B45309` accents.

---

## 4. Creative Interactive Labs & Reusable Engines

### Bespoke Labs (Upgraded + New High-Impact Builds)
1. **Ch. 1 (`Ch01ConservationScale`):** Keep spring seesaw + add reaction colour/gas/precipitate inspection mode.
2. **Ch. 2 (`Ch02PhTitrationLab`):** Keep pH meter & neutralization + add indicator colour comparison strip.
3. **Ch. 4 (`Ch04CarbonBuilder` — NEW):** Snap `C`, `H`, `O`, and halogen atoms (`single`, `double`, `triple` bonds, `-OH`, `-CHO`, `-COOH`, `-CO-`), validate carbon tetravalency, derive IUPAC names live, and solve *"Build / Name This Structure"* prompts.
4. **Ch. 8 (`Ch08MendelPunnettLab` — UPGRADED):** Add SVG **pea plant, tall/dwarf, violet/white flower, and round/wrinkled/yellow/green seed illustrations**, interactive **gamete-selection** step, and **student-fillable Punnett square** before running the 100-offspring simulation.
5. **Ch. 9 (`Ch09OpticalBench` — UPGRADED):** Add **Concave & Convex Lenses** alongside existing **Concave & Convex Mirrors** with draggable object candle, $F$/$2F$ ($C$) presets, live ray tracing, and KaTeX mirror/lens/magnification telemetry.
6. **Ch. 11 (`Ch11OhmCircuitLab`):** Keep series/parallel workbench + wire-glow Joule heating.
7. **Ch. 13 (`Ch13EcosystemBuilder` — NEW):** Replace/augment iframe with native interactive **Food Chain Builder**, **Food Web Connector**, and **Ecological Pyramid Builder** (10% energy rule + DDT biomagnification + Ozone shield).

### Single Data-Driven SVG Activity Simulator (`ParametricLab.tsx`)
Covers **Ch. 3, 5, 6, 7, 10, 12** cleanly without duplicating 6 separate boilerplate components:
- **Ch. 3:** Reactivity series metal-drop displacement & thermite animation.
- **Ch. 5:** Stomata/photosynthesis, glucose pathways, heart circulation & nephron filter explorer.
- **Ch. 6:** Reflex arc pulse tracer & auxin phototropism sun-lamp slider.
- **Ch. 7:** Interactive hibiscus pollination/fertilization layers & asexual modes.
- **Ch. 10:** Myopia/hypermetropia corrective lens toggle & glass prism dispersion (no sunrise/sunset colour).
- **Ch. 12:** Solenoid polarity & domestic circuit fuse/overload safety breaker (no motor/EMI/generator).

---

## 5. Minimal Supabase Backend & Data Splitting

### Database (`supabase/migrations/001_vigyanlab_schema.sql`)
- **`students`:** `id (uuid pk)`, `name (text)`, `phone (text unique)`, `email (text unique)`, `session_token (uuid)`, `created_at`, `last_seen_at`.
- **`student_progress`:** `student_id (uuid pk fk)`, `xp (int)`, `completed_chapters (int[])`, `visited_chapters (int[])`, `slides_read_ids (text[])`, `checkpoints_passed_ids (text[])`, `chapter_best_scores (jsonb)`, `updated_at`.
- **`activity_attempts`:** `id (uuid pk)`, `student_id (uuid fk)`, `chapter_id (int)`, `module_type ('notes'|'activity'|'lab'|'pyq'|'game'|'quiz')`, `activity_key (text)`, `score (int)`, `max_score (int)`, `attempts_count (int)`, `is_correct (boolean)`, `created_at`.
- **Security:** `anon` has zero direct `SELECT` on `students` or `activity_attempts`. Student sign-in and writes go through 2 `SECURITY DEFINER` RPCs (`upsert_student_session`, `record_attempt`) validated by `session_token`. Only authenticated Teacher accounts (`auth.role() = 'authenticated'`) can read the full roster & analytics in `/creator`. Public competitive leaderboard uses a safe RPC returning only `name` + aggregate score (never `phone` or `email`).
- **Offline Fallback:** Works seamlessly via `localStorage` when `VITE_SUPABASE_URL` is unset or offline.

### Bundle & Code Splitting
Split `src/data/curriculum.ts` into lazy-loaded per-chapter data chunks (`src/data/chapters/ch01.ts` … `ch13.ts`) plus dynamic imports for `Three.js`, labs, and `/creator` so initial load stays fast and below Vite's 500 kB chunk warning.

---

## 6. Execution Phases & Verification Loop

Implemented sequentially in **4 focused phases**, each ending with a strict verification loop (`oxlint` → `tsc -b` → `vite build` → `1440px` & `390px` browser inspection + `web-interface-guidelines` / `impeccable` check):
1. **Phase 1 — Foundation & Contracts:** Amend `AGENTS.md` + `MOTION_PRINCIPLES.md`; configure `shadcn/ui`, `animejs`, `motion`, `gsap`, `three`, `@supabase/supabase-js`; fix existing 7 KaTeX Unicode subscripts/superscripts; write Supabase SQL schema + `useStudentSession` / `useProgress` sync; split `curriculum.ts` by chapter.
2. **Phase 2 — Hero Landing, Login, Atlas & Creator Portal:** Build scroll-driven Landing Hero (`Lenis` + `GSAP` + `Three.js` centerpiece + `21st.dev`/`componentry.dev` accents), Student Sign-In modal, zero-rerender `Archipelago2D`, Chapter Theme Engine, 4-tab Studio Shell, and Teacher `/creator` Portal.
3. **Phase 3 — Priority Chemistry, Biology, Optics & Ecology Interactive Builds:** Reaction Master Sheets + `animejs` Activity Stepper, Ch. 4 Carbon Builder, Ch. 8 Genetics Visuals & Punnett Builder, Ch. 9 Mirror+Lens Bench, and Ch. 13 Food Chain/Web/Pyramid Builder.
4. **Phase 4 — Remaining Chapters, PYQs & Games Suite:** `ParametricLab` scenes for Ch. 3, 5, 6, 7, 10, 12; CBSE Board PYQ banks (all 13 chapters); reusable Match / Fill-Blocks / Crossword-Treasure-Hunt / Competitive Quiz engines with reward + retry reinforcement; full responsive & accessibility verification.
