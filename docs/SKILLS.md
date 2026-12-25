# VigyanLab 10 — Skills & Motion Engineering Rules

- **Design Contract (`AGENTS.md` + `impeccable` + `frontend-design` + `ui-ux-pro-max`):** Warm archival paper `#FAF9F6`, per-chapter tint via `getChapterTheme()`, ink `#141413`, muted `#575651`, crisp `1px solid #E5E3DC` borders, `>=4.5:1` contrast, `>=44px` touch targets, zero dark-mode neon or emoji UI labels.
- **Zajno Motion (`motion` v15 + `gsap` v3.15.1 + `animejs` v5 + `lenis`):**
  - `motion/react` for `layoutId` pills, `AnimatePresence`, springs (`stiffness: 110, damping: 18`), and `useScroll`/`useTransform` progress rail.
  - `gsap` (`DrawSVGPlugin`, `MotionPathPlugin`) registered once, cleaned up via `gsap.context()` on unmount.
  - `animejs` v5 always inside `createScope()` with `scope.revert()`.
  - GPU-only properties (`transform`, `opacity`, `clip-path`, `stroke-dashoffset`), stagger cap `<=0.5s`, full `prefers-reduced-motion` support.
- **Scientific Accuracy (`KatexFormula.tsx`):** Every formula, ion, and reaction renders via KaTeX — zero raw Unicode subscripts/superscripts. Enforce CBSE 2026–27 exclusions (Ch. 8 Evolution, Ch. 10 sunrise/sunset colour, Ch. 12 motor/EMI/generator).
- **Ponytail Simplicity:** Reuse existing Python (`pdfplumber`/`pypdf`), `shadcn/ui`, `@oreo-design/doodle-icons`, `page-mascot`, `sound.ts`, and Supabase RPCs — zero unnecessary new npm packages.
- **Verification Gate:** `npm run lint && npm run build` must exit `0`, plus automated watermark & schema checks on extracted JSONs.
