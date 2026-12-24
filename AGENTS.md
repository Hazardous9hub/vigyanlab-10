# AGENTS.md — VigyanLab 10 Repository Rules

## Architecture & Stack
- **Interactive 2D/3D Web App:** React 19, TypeScript (`strict: true`, zero `any`), Vite 8 (Rolldown), Tailwind CSS v4, `shadcn/ui` Tailwind primitives, `animejs` v5, `lenis`, `motion`, `gsap`, `three`, `katex`, `@lucasmarkes/hairline`, `lucide-react`, `@supabase/supabase-js`.
- **Banned Dependencies:** Never install or import `react-unity-webgl`, Redux, or heavy non-Tailwind UI kits that fight Tailwind v4.
- **State:** Supabase (`students`, `student_progress`, `activity_attempts` via `SECURITY DEFINER` RPCs) with defensive client-side `localStorage` fallback (`vigyanlab10_progress_v1`, `vigyanlab10_student_v1`) so offline/guest sessions and legacy schemas never crash.

## Visual & Accessibility Standards
- **Palette:** Light archival paper base (`#FAF9F6`) with per-chapter warm tinted paper surfaces (`#FFFFFF` / tinted surface, `#141413` Ink, `#575651` Muted, `1px solid #E5E3DC`, `>= 4.5:1` text contrast).
- **Unit Accents:** Chemistry `#1D4ED8`, Biology `#047857`, Physics `#D9381E`, Environment `#B45309` (plus chapter-specific accents).
- **Anti-AI-Slop:** No dark-mode neon gradients, no frosted glassmorphism SaaS cards, no emojis in buttons/headings/tabs.
- **Responsive & Motion:** Test `1440px` and `390px` (zero horizontal overflow). Respect `prefers-reduced-motion`. Always wrap `animejs` v5 calls in `createScope()` with `scope.revert()` cleanup inside `useEffect()`, and follow [MOTION_PRINCIPLES.md](./MOTION_PRINCIPLES.md).

## Scientific & Deployment Invariants
- **KaTeX Rule:** Every formula, ion, and chemical equation must render via `KatexFormula.tsx` (no raw Unicode subscripts/superscripts).
- **CBSE 2026–27 Boundaries:** 13 chapters across 5 units. Exclude Ch. 8 Evolution (formative only), Ch. 10 sunrise/sunset colour, and Ch. 12 motor/EMI/generator.
- **Static Asset Paths:** Always prefix `/public/` URLs (such as `/games/chXX/index.html`) with `import.meta.env.BASE_URL` so both Vercel (`/`) and GitHub Pages (`/vigyanlab-10/`) work identically.
- **Playground Bridge:** External games must emit `{ type: 'VIGYAN_XP', chapterId: number, score: number }` to `window.location.origin`.
- **Verification Gate:** Never mark a task done until `npm run lint && npm run build` exits `0`.
