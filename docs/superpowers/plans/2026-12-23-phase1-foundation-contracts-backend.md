# VigyanLab 10 Phase 1: Foundation, Contracts & Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align project governance (`AGENTS.md` + `MOTION_PRINCIPLES.md`), install the approved motion/UI/3D/backend packages, split the curriculum bundle for fast loading, fix existing KaTeX & RAF re-render violations, and establish the Supabase + `localStorage` student session and score-tracking layer.

**Architecture:** Preserve the working React 19 + Vite 8 + Tailwind v4 app while refactoring data loading from one eager 82 KB `curriculum.ts` into a lightweight chapter index plus lazy per-chapter loaders. Pair Tailwind-native `shadcn/ui` base primitives with a `SECURITY DEFINER` Supabase RPC client that gracefully falls back to `localStorage` (`vigyanlab10_progress_v1`) when offline or unconfigured.

**Tech Stack:** React 19, TypeScript (`strict: true`, `erasableSyntaxOnly: true`, `verbatimModuleSyntax: true`), Vite 8, Tailwind CSS v4, `animejs` v5, `lenis`, `motion`, `gsap`, `three` + `@types/three`, `@supabase/supabase-js`, `katex`, `lucide-react`, `oxlint`.

**Spec:** [docs/superpowers/specs/2026-12-23-vigyanlab10-redesign-design.md](file:///d:/NCERT%2010th%20Science%20Website/docs/superpowers/specs/2026-12-23-vigyanlab10-redesign-design.md)

## Global Constraints

- `strict: true`, zero `any`, `erasableSyntaxOnly: true`, `verbatimModuleSyntax: true`, `noUnusedLocals: true`, `noUnusedParameters: true` (`tsconfig.app.json`).
- Palette base: light archival paper (`#FAF9F6` / `#141413` ink / `>= 4.5:1` contrast); no dark-mode neon gradients, no frosted glassmorphism SaaS cards, no emojis in buttons/headings/tabs.
- KaTeX Rule: every formula, ion, reaction, and superscript/subscript must render via `KatexFormula.tsx` (zero raw Unicode subscripts/superscripts).
- CBSE 2026–27 Boundaries: 13 chapters across 5 units; exclude Ch. 8 Evolution (formative only), Ch. 10 sunrise/sunset colour, Ch. 12 motor/EMI/generator.
- Static paths under `/public/` must prefix `import.meta.env.BASE_URL`; `GameStage` iframe bridge validates `event.origin === window.location.origin` for `VIGYAN_XP`.
- Verification gate on every task: `npm run lint && npm run build` exits `0`.

## Review Focus

- **Unconfigured / offline Supabase env:** Missing `VITE_SUPABASE_URL` or offline mode must never throw or block students—`useStudentSession` and `useProgress` must operate seamlessly on `localStorage` and merge cleanly later.
- **Malformed `localStorage` JSON or legacy schema:** Returning students with older `vigyanlab10_progress_v1` payloads (or corrupted storage) must safely hydrate defaults without crashing.
- **Phone & Email validation edge cases:** Whitespace, `+91` prefixes, hyphens, and mixed-case emails must normalize before Supabase lookup so the same student does not create duplicate accounts.
- **RAF loop & `nearestChapter` thrashing:** Moving WASD avatar coordinates to a DOM ref must still trigger `nearestChapter` UI updates when entering/leaving a chapter radius without re-rendering every frame.
- **Vite / Rolldown base path & chunking:** Manual chunks and dynamic chapter imports must resolve identically under `/` (Vercel) and `/vigyanlab-10/` (`GITHUB_ACTIONS=true`).

---

### Task 1: Governance & Motion Contract Alignment

**Files:**
- Modify: `AGENTS.md:1-19`
- Modify: `MOTION_PRINCIPLES.md:1-111`

**Interfaces:**
- Consumes: Approved decisions from `docs/superpowers/specs/2026-12-23-vigyanlab10-redesign-design.md`.
- Produces: Updated repository invariants allowing `three`, `gsap`, `motion`, `@supabase/supabase-js`, Tailwind-native `shadcn` primitives, and light archival + chapter-tinted Zajno motion guidelines.

- [ ] **Step 1: Update `AGENTS.md` architecture & state rules**

Edit `AGENTS.md` to permit `three` (`@types/three`), `gsap`, `motion`, `@supabase/supabase-js`, and cherry-picked `shadcn/ui` Tailwind primitives while keeping `react-unity-webgl` and Redux banned, and documenting Supabase + `localStorage` fallback. Preserve all visual, KaTeX, CBSE 2026–27, `BASE_URL`, `VIGYAN_XP`, and verification rules.

- [ ] **Step 2: Update `MOTION_PRINCIPLES.md` identity & Section 4 palette table**

Replace *"Shivaling's Portfolio (Data Science, Analytics Engineering, and Petroleum Logistics / BPCL)"* and `#000000` canvas references in lines 3, 14, 72, 83, 89–98, and 111 with **VigyanLab 10 (CBSE Class 10 Science Studio)** and the light archival paper (`#FAF9F6`) + chapter-tinted palette, keeping all 8 Zajno techniques and 7 engineering guardrails intact.

- [ ] **Step 3: Verify lint and build still pass**

Run: `npm run lint && npm run build`
Expected: Exits `0` with 0 oxlint errors/warnings.

---

### Task 2: Install Dependencies, Path Aliases, Vite Chunking & `shadcn/ui` Base Primitives

**Files:**
- Modify: `package.json`
- Modify: `tsconfig.json`
- Modify: `tsconfig.app.json`
- Modify: `vite.config.ts`
- Create: `components.json`
- Create: `src/lib/utils.ts`
- Create: `src/components/ui/button.tsx`
- Create: `src/components/ui/badge.tsx`
- Create: `src/components/ui/input.tsx`
- Create: `src/components/ui/dialog.tsx`
- Create: `src/components/ui/tabs.tsx`
- Create: `src/components/ui/table.tsx`

**Interfaces:**
- Consumes: `AGENTS.md` updated stack.
- Produces: Installed `animejs`, `motion`, `gsap`, `three`, `@types/three`, `@supabase/supabase-js`, `clsx`, `tailwind-merge`, `@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `@/` path alias, Vite manual chunks, and 6 accessible Tailwind v4 UI primitives in `src/components/ui/`.

- [ ] **Step 1: Install required runtime & type packages**

Run: `npm install animejs motion gsap three @supabase/supabase-js clsx tailwind-merge @radix-ui/react-dialog @radix-ui/react-tabs && npm install -D @types/three`
Expected: `package.json` and `package-lock.json` updated cleanly with zero peer errors.

- [ ] **Step 2: Configure `@/` alias and Rolldown manualChunks**

Update `tsconfig.json` and `tsconfig.app.json` with `"baseUrl": "."` and `"paths": { "@/*": ["./src/*"] }`. Update `vite.config.ts` to resolve `@` to `./src` and configure `build.rolldownOptions.output.manualChunks` grouping `three`, `gsap`, `motion`, `katex`, and `@supabase/supabase-js`.

- [ ] **Step 3: Create `components.json`, `src/lib/utils.ts`, and the 6 `shadcn/ui` primitives**

Add `cn(...inputs: ClassValue[])` in `src/lib/utils.ts` and implement accessible `Button`, `Badge`, `Input`, `Dialog`, `Tabs`, and `Table` components in `src/components/ui/` styled to VigyanLab 10 (`#FAF9F6` / `#FFFFFF` / `#141413` / `1px solid #E5E3DC`, visible `:focus-visible` ring, mobile hit targets `>= 44px`).

- [ ] **Step 4: Verify TypeScript, lint, and Vite production build**

Run: `npm run lint && npm run build`
Expected: Exits `0` cleanly.

---

### Task 3: Fix KaTeX Unicode Violations & Split `curriculum.ts` into Lazy Chapter Chunks

**Files:**
- Modify: `src/components/KatexFormula.tsx` (add `RichTextWithMath` helper for inline `$...$` LaTeX in questions/options/explanations)
- Modify: `src/components/studio/SlideDeck.tsx` (render slide question/options/explanation via `RichTextWithMath`)
- Modify: `src/components/studio/VideoLessonPlayer.tsx` (render checkpoint question/options/explanation via `RichTextWithMath`)
- Create: `src/data/chaptersIndex.ts`
- Create: `src/data/chapters/ch01.ts` … `src/data/chapters/ch13.ts` (split from `src/data/curriculum.ts` + fix lines 1034, 1037, 1043, 1065, 1066, 1445 Unicode subscripts/superscripts to `$F_1$`, `$F_2$`, `$10^6$`, `$10^3$`)
- Create: `src/data/loadChapter.ts`
- Modify: `src/App.tsx`, `src/components/Archipelago2D.tsx` (consume `ISLANDS` & `CHAPTER_SUMMARIES` from `chaptersIndex.ts` and lazy-load full `ChapterMeta` via `loadChapter(id)`)
- Remove or re-export: `src/data/curriculum.ts` (keep clean re-export or delete once all callers use `chaptersIndex.ts` + `loadChapter.ts`)
- Test: `scripts/verify-phase1.mjs`

**Interfaces:**
- Consumes: `ChapterMeta`, `IslandMeta` from `src/types/vigyan.ts`.
- Produces:
  - `RichTextWithMath({ text }: { text: string })` in `src/components/KatexFormula.tsx`
  - `ISLANDS`, `ISLAND_BY_ID`, `CHAPTER_SUMMARIES` (`ChapterSummary[]`) in `src/data/chaptersIndex.ts`
  - `loadChapter(chapterId: number): Promise<ChapterMeta>` in `src/data/loadChapter.ts`

- [ ] **Step 1: Write failing verification check for KaTeX compliance & chapter index**

Create `scripts/verify-phase1.mjs` asserting:
1. Zero raw Unicode subscripts/superscripts (`[\u2080-\u2089\u00B2\u00B3\u2070-\u2079]`) across `src/data/chapters/*.ts`.
2. All 13 chapter IDs (`1..13`) exist in `chaptersIndex.ts`.

Run: `node scripts/verify-phase1.mjs`
Expected: FAIL before splitting/fixing `curriculum.ts`.

- [ ] **Step 2: Add `RichTextWithMath` to `src/components/KatexFormula.tsx` and wire into `SlideDeck.tsx` and `VideoLessonPlayer.tsx`**

Parse inline `$...$` spans cleanly into `KatexFormula` components without external dependencies (`ponytail` rule).

- [ ] **Step 3: Split `curriculum.ts` into `chaptersIndex.ts`, `chapters/ch01.ts`…`ch13.ts`, and `loadChapter.ts` with Unicode fixes**

Replace `F₁`, `F₂`, `10⁶`, `10³` with `$F_1$`, `$F_2$`, `$10^6$`, `$10^3$`. Update `App.tsx` and `Archipelago2D.tsx` to use `CHAPTER_SUMMARIES` synchronously and `loadChapter(id)` on chapter enter.

- [ ] **Step 4: Run verification check + lint + build**

Run: `node scripts/verify-phase1.mjs && npm run lint && npm run build`
Expected: Script PASSES and `dist/assets/index-*.js` drops well below Vite's 500 kB chunk warning.

---

### Task 4: Extended Domain Types, Chapter Theme Palette & Zero-Rerender `Archipelago2D`

**Files:**
- Modify: `src/types/vigyan.ts`
- Create: `src/data/chapterThemes.ts`
- Modify: `src/components/Archipelago2D.tsx:39-165`

**Interfaces:**
- Consumes: `src/types/vigyan.ts`, `src/data/chaptersIndex.ts`.
- Produces:
  - Extended types in `src/types/vigyan.ts`: `StudentProfile`, `ChapterTheme`, `ModuleType`, `ActivityAttemptInput`, `ReactionEntry`, `BoardPyqItem`, `ChapterGamesData`, `StudioMode = 'learn' | 'lab' | 'pyqs' | 'games'`
  - `CHAPTER_THEMES: Record<number, ChapterTheme>` & `getChapterCssVars(chapterId: number)` in `src/data/chapterThemes.ts`
  - Zero-rerender RAF avatar movement in `Archipelago2D.tsx`

- [ ] **Step 1: Extend `src/types/vigyan.ts` and create `src/data/chapterThemes.ts`**

Define all 13 distinct light-paper chapter themes (`paper`, `surface`, `wash`, `accent`, `accentSoft`, `motifLabel`) with `#141413` primary ink (`>= 4.5:1` contrast).

- [ ] **Step 2: Refactor `Archipelago2D.tsx` avatar loop to zero-rerender DOM ref**

Store `avatarPosRef` (`{ x: 50, y: 48 }`) and `avatarElRef` (`HTMLDivElement`) instead of `useState` for 60fps position updates; mutate `avatarElRef.current.style.left` / `top` inside `requestAnimationFrame` and only call `setNearestChapterId(nextId)` when the nearest chapter ID actually changes.

- [ ] **Step 3: Verify lint and build**

Run: `npm run lint && npm run build`
Expected: Exits `0`.

---

### Task 5: Supabase Schema, RPC Security & `useStudentSession` + `useProgress` Sync

**Files:**
- Create: `supabase/migrations/001_vigyanlab_schema.sql`
- Create: `.env.example`
- Create: `src/lib/supabase.ts`
- Create: `src/lib/studentAuth.ts` (normalization, validation & guest-merge helpers)
- Create: `src/hooks/useStudentSession.ts`
- Modify: `src/hooks/useProgress.ts`
- Modify: `scripts/verify-phase1.mjs` (add unit assertions for phone/email normalization & legacy progress merge)

**Interfaces:**
- Consumes: `StudentProfile`, `VigyanProgress`, `ActivityAttemptInput` (`src/types/vigyan.ts`).
- Produces:
  - `normalizePhone(raw: string): string | null` & `normalizeEmail(raw: string): string | null` (`src/lib/studentAuth.ts`)
  - `useStudentSession()` returning `{ student, isGuest, isSyncing, signInStudent, continueAsGuest, signOut }`
  - `useProgress(student)` returning `{ progress, markVisited, markSlideRead, awardCheckpointXp, awardChapterXp, logActivityAttempt, resetProgress }`

- [ ] **Step 1: Add normalization & progress-merge tests to `scripts/verify-phase1.mjs`**

Assert:
1. `normalizePhone('+91 98765-43210') === '9876543210'` and rejects `'12345'`.
2. `normalizeEmail(' Student@Example.COM ') === 'student@example.com'` and rejects `'bad-email'`.
3. `mergeVigyanProgress(guest, remote)` takes `Math.max` of XP/scores and deduplicates arrays.

Run: `node scripts/verify-phase1.mjs`
Expected: FAIL before creating `studentAuth.ts`.

- [ ] **Step 2: Author `supabase/migrations/001_vigyanlab_schema.sql` and `.env.example`**

Create tables `students`, `student_progress`, `activity_attempts`; enable RLS denying `anon` direct `SELECT` on student PII; create `SECURITY DEFINER` RPCs `upsert_student_session(p_name, p_phone, p_email)`, `record_student_attempt(...)`, and `get_public_leaderboard(p_chapter_id)` (returning display name + score only); add `authenticated` read policies for Teacher `/creator` analytics. Document `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_TEACHER_EMAIL` in `.env.example`.

- [ ] **Step 3: Implement `src/lib/supabase.ts`, `src/lib/studentAuth.ts`, `src/hooks/useStudentSession.ts`, and upgrade `src/hooks/useProgress.ts`**

Keep full `localStorage` fallback (`vigyanlab10_progress_v1` + `vigyanlab10_student_v1`) when `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` is missing or network fails, and merge guest progress on sign-in.

- [ ] **Step 4: Run full Phase 1 verification**

Run: `node scripts/verify-phase1.mjs && npm run lint && npm run build`
Expected: All assertions pass, `oxlint` reports 0 errors/warnings, `tsc -b && vite build` exits `0` with zero chunk-size warnings.
