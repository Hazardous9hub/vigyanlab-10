# AGENTS.md — VigyanLab 10 Repository Rules

## Architecture & Stack
- **Pure 2D Web App:** React 19, TypeScript (`strict: true`, zero `any`), Vite 8 (Rolldown), Tailwind CSS v4, `animejs` v5, `lenis`, `katex`, `@lucasmarkes/hairline`, `lucide-react`.
- **Banned Dependencies:** Never install or import `three`, `@react-three/*`, `react-unity-webgl`, Redux, or heavy UI kits that fight Tailwind v4.
- **State:** Client-side React state + `localStorage` (`vigyanlab10_progress_v1`). Always merge persisted state defensively so schema additions never crash returning students.

## Visual & Accessibility Standards
- **Palette:** Paper `#FAF9F6` | Surface `#FFFFFF` | Subtle `#F3F1EB` | Ink `#141413` | Muted `#575651` | Border `1px solid #E5E3DC`.
- **Unit Accents:** Chemistry `#1D4ED8`, Biology `#047857`, Physics `#D9381E`, Environment `#B45309`.
- **Anti-AI-Slop:** No dark-mode neon gradients, no frosted glassmorphism SaaS cards, no emojis in buttons/headings/tabs.
- **Responsive & Motion:** Test `1440px` and `390px` (zero horizontal overflow). Respect `prefers-reduced-motion`. Always wrap `animejs` v5 calls in `createScope()` with `scope.revert()` cleanup inside `useEffect()`.

## Scientific & Deployment Invariants
- **KaTeX Rule:** Every formula, ion, and chemical equation must render via `KatexFormula.tsx` (no raw Unicode subscripts/superscripts).
- **CBSE 2026–27 Boundaries:** 13 chapters across 5 units. Exclude Ch. 8 Evolution (formative only), Ch. 10 sunrise/sunset colour, and Ch. 12 motor/EMI/generator.
- **Static Asset Paths:** Always prefix `/public/` URLs (such as `/games/chXX/index.html`) with `import.meta.env.BASE_URL` so both Vercel (`/`) and GitHub Pages (`/vigyanlab-10/`) work identically.
- **Playground Bridge:** External games must emit `{ type: 'VIGYAN_XP', chapterId: number, score: number }` to `window.location.origin`.
- **Verification Gate:** Never mark a task done until `npm run lint && npm run build` exits `0`.
