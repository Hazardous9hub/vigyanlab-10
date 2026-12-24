# VigyanLab 10 Phase 2: Landing Hero, Student Login, Chapter Themes & Creator Portal Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task cleanly in Native execution.

**Goal:** Transform the entry experience into a 4-layer educational web app: Zajno scroll-driven Welcome Landing Hero (`Lenis` + `GSAP ScrollTrigger` + `Motion` + lazy `Three.js`), frictionless Student Sign-In (`Name`, `Phone`, `Email` + `Preview as Guest`), Chapter-Themed 4-Tab Studio Shell, and an Auth-Protected Teacher `/creator` Assessment Portal.

**Architecture:** Hash-backed route state (`#/`, `#/atlas`, `#/chapter/:id`, `#/creator`) preserves Vercel and GitHub Pages compatibility with zero router bloat. Heavy Three.js hero geometry and the `/creator` dashboard load via `React.lazy`, while `GSAP ScrollTrigger` runs inside `gsap.matchMedia()` for desktop motion only.

**Tech Stack:** React 19, TypeScript (`strict: true`), Tailwind CSS v4, `shadcn/ui` primitives, `motion/react`, `gsap` (`ScrollTrigger`), `lenis`, `three`, `animejs` v5, `@supabase/supabase-js`.

**Spec:** [docs/superpowers/specs/2026-12-23-vigyanlab10-redesign-design.md](file:///d:/NCERT%2010th%20Science%20Website/docs/superpowers/specs/2026-12-23-vigyanlab10-redesign-design.md)

## Global Constraints

- `strict: true`, zero `any`, `erasableSyntaxOnly: true`, `verbatimModuleSyntax: true`.
- Light archival paper + per-chapter tinted paper palette (`#141413` Ink, `>= 4.5:1` contrast); zero dark-mode neon gradients, zero emojis in buttons/headings/tabs.
- Zero `useState` updates inside scroll/mousemove/RAF callbacks; GPU-only properties (`transform`, `opacity`, `clip-path`).
- Desktop-only scroll pinning/parallax (`(min-width: 768px)` + `(prefers-reduced-motion: no-preference)`).
- Verification gate: `npm run lint && npm run build` exits `0` + responsive browser check (`1440px` & `390px`).

---

### Task 1: Hash Routing Hook & Editorial Motion Primitives

**Files:**
- Create: `src/hooks/useAppRoute.ts`
- Create: `src/components/motion/EditorialPrimitives.tsx`
- Modify: `src/index.css`

**Interfaces:**
- Produces: `AppRoute` (`landing | atlas | chapter | creator`), `useAppRoute()`, `MaskHeadline`, `SpotlightCard`, `RewardToast`.

- [ ] **Step 1: Implement `useAppRoute.ts`** — parses `#/`, `#/atlas`, `#/chapter/:id`, `#/creator`, listens to `hashchange`, and exposes `navigateTo(...)` restoring scroll top smoothly.
- [ ] **Step 2: Create `EditorialPrimitives.tsx`** — `MaskHeadline` (`clip-path` Zajno reveal), `SpotlightCard` (CSS variable `--mx`/`--my` hover light guarded by `@media (hover: hover) and (pointer: fine)`), and `RewardToast` (`AnimatePresence` spring XP alert).
- [ ] **Step 3: Enhance `src/index.css`** — chapter CSS variable fallbacks, `tabular-nums`, `text-wrap: balance`, focus ring styling, and selection tint.
- [ ] **Step 4: Verify** — `npm run lint && npm run build`.

---

### Task 2: Lazy `Three.js` Science Centerpiece & Zajno Scroll Landing Hero

**Files:**
- Create: `src/components/landing/SciencePrismCanvas.tsx`
- Create: `src/components/landing/LandingHero.tsx`

**Interfaces:**
- Consumes: `EditorialPrimitives`, `CHAPTER_SUMMARIES`, `ISLANDS`, `Button`.
- Produces: `LandingHero({ student, onStartLearning, onPreviewGuest, onOpenCreator, onQuickEnterChapter })`.

- [ ] **Step 1: Build `SciencePrismCanvas.tsx`** — WebGL Three.js r188 refractive icosahedron + three inclined orbital rings on transparent light canvas, pixel ratio capped at `2`, gentle pointer parallax on desktop, complete geometry/material/renderer `dispose()` cleanup, and clean SVG fallback under `prefers-reduced-motion` or missing WebGL.
- [ ] **Step 2: Build `LandingHero.tsx`** — Immediate-paint hero (`"Enter Name & Start Learning"`, `"Preview as Guest"`, `"Teacher Portal"`), followed by `Lenis` + `GSAP ScrollTrigger` (`gsap.matchMedia()`) parallax depth layers and sticky stacked learning-stage cards (*Single-Go Master Notes*, *Animated Labs & Builders*, *Board PYQs & Chapter Games*) plus Unit Blueprint quick jumps.
- [ ] **Step 3: Verify** — `npm run lint && npm run build`.

---

### Task 3: Student Sign-In Dialog (`Name`, `Phone`, `Email` + Guest Preview)

**Files:**
- Create: `src/components/auth/StudentSignInDialog.tsx`

**Interfaces:**
- Consumes: `Dialog`, `Input`, `Button` (`src/components/ui/`), `SignInResult`, `VigyanProgress`.
- Produces: `StudentSignInDialog({ open, onOpenChange, isSyncing, onSignIn, onGuestContinue, onMergeProgress, onComplete })`.

- [ ] **Step 1: Implement `StudentSignInDialog.tsx`** — autofocuses `Name`, validates `Name` (`>= 2` chars), `Phone` (10 digits), and `Email`, displays inline errors with `aria-live="polite"`, syncs via `onSignIn` + `onMergeProgress`, and allows instant `"Preview as Guest"`.
- [ ] **Step 2: Verify** — `npm run lint && npm run build`.

---

### Task 4: Chapter-Themed 4-Tab Studio Shell (`PortalHost.tsx` Upgrade)

**Files:**
- Modify: `src/components/PortalHost.tsx`

**Interfaces:**
- Consumes: `getChapterCssVars`, `getChapterTheme` (`src/data/chapterThemes.ts`), `Tabs` & `Dialog` (`src/components/ui/`), `motion/react` `layoutId`.
- Produces: 4-mode Chapter Studio (`Notes & Activities`, `Interactive Lab`, `Board PYQs`, `Games & Quiz`) styled with per-chapter `--ch-paper` / `--ch-wash` / `--ch-accent` + header `Scientists` modal trigger.

- [ ] **Step 1: Refactor `PortalHost.tsx`** — wrap studio in chapter CSS theme variables, present clear `"What do you want to learn?"` 4-tab bar with `motion` `layoutId` active indicator, combine `SlideDeck` + `VideoLessonPlayer` cleanly under `Notes & Activities` sub-switcher, surface existing `whyDrawers`/`equations`/`checkpoints` in the `Board PYQs` panel (ready for Phase 4 full PYQ banks), and move `ScientistDossier` into a clean header `Dialog`.
- [ ] **Step 2: Verify** — `npm run lint && npm run build`.

---

### Task 5: Teacher `/creator` Assessment Portal & Full App Wiring

**Files:**
- Create: `src/components/creator/CreatorPortal.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `supabase`, `isSupabaseConfigured`, `Table`, `Input`, `Badge`, `Button`, `useStudentSession`, `useProgress`, `useAppRoute`, `LandingHero`, `StudentSignInDialog`, `Archipelago2D`, `PortalHost`.
- Produces: Complete 4-layer application wired end-to-end with XP `RewardToast` and Teacher `/creator` analytics.

- [ ] **Step 1: Build `CreatorPortal.tsx`** — Teacher Supabase Auth login (`signInWithPassword` + `signOut`), searchable student roster (`name`, `phone`, `email`), summary KPIs, chapter mastery chips, and `activity_attempts` inspection table; falls back cleanly to a clearly labeled Local Session Preview mode when Supabase env vars are not yet configured.
- [ ] **Step 2: Wire `src/App.tsx`** — connect `useAppRoute`, `useStudentSession`, `useProgress(student)`, `LandingHero`, `StudentSignInDialog`, `Archipelago2D`, `PortalHost`, lazy `CreatorPortal`, and `RewardToast` on XP gains.
- [ ] **Step 3: Full Verification** — run `node scripts/verify-phase1.mjs && npm run lint && npm run build`, start `vite preview` + run Playwright/browser check across `1440px` and `390px` verifying zero console errors, zero horizontal overflow, and full navigation flow!
