# AGENTS.md — VigyanLab 10 Engineering & Design Constitution

> **Purpose:** Persistent instructions for Google Antigravity and all coding agents working on VigyanLab 10. Read this before editing any file.

---

## 1. Scientific Truth & Curriculum Fidelity
* **Single Source of Truth:** All scientific formulas, balanced chemical equations, biological pathways, and scientist biographies MUST strictly match `docs/ncert_class10_science_master.md` (Rationalized NCERT Class 10 Science, 13 Chapters).
* **Zero Hallucinated Science:** Never simplify a formula to the point of being scientifically wrong. Always render math and chemical equations with `KaTeX` (never raw Unicode hacks like `H2O` or `1/v + 1/u` in theory blocks).
* **Equal Representation:** Every chapter's "Who Found It?" lens must highlight both global pioneers and relevant Indian scientists (e.g., C.V. Raman, J.C. Bose, P.C. Ray, Asima Chatterjee, Har Gobind Khorana, Panchanan Maheshwari, Satyendra Nath Bose).

## 2. Anti-AI-Slop Visual & UX Guardrails
* **Banned Patterns:**
  * NO dark-mode purple/cyan neon gradients.
  * NO generic glassmorphism SaaS cards or "Unlock Your Potential" marketing copy.
  * NO emoji spam in headings or buttons (use `lucide-react` or `@lucasmarkes/hairline` SVGs).
* **Required Aesthetic ("Archival Lab Notebook + Tactile Instrument"):**
  * Surface: `#FAF9F6` (Archival Paper) | Ink: `#141413` | Hairlines: `1px solid #E5E3DC`.
  * Unit Accents: Chemistry `#1D4ED8`, Biology `#047857`, Physics `#D9381E`, Environment `#B45309`.
  * Motion (`anime.js` + `lenis`): Motion must demonstrate physics or spatial hierarchy, never distract. Always respect `prefers-reduced-motion`.

## 3. 3D/2D Playground & Performance Rules
* **Mobile & School-Laptop First:** Many Indian students use mid-range Android phones or school Chromebooks.
  * Keep the 3D Hub World (`@react-three/fiber`) lightweight: low-poly procedural geometry, instanced meshes where possible, `< 2MB` initial bundle.
  * Always maintain the **2D Map Mode** fallback toggle with 100% feature parity.
* **Pluggable Portal Isolation:**
  * Every chapter lives in its own self-contained folder: `src/chapters/chXX-slug/`.
  * External **Google Labs Playground** exports go in `public/games/chXX/` and communicate completion via `window.parent.postMessage({ type: 'VIGYAN_XP', chapterId, score }, '*')`.
  * External **Unity Spark / WebGL** builds go in `public/unity/chXX/` and are lazy-loaded only when the student enters that portal, then cleanly unmounted on exit to free WebGL memory.

## 4. Coding Discipline (Karpathy + Matt Pocock)
* **Keep It Flat & Simple:** Prefer plain TypeScript modules, small focused React components, and `localStorage` for progress. No Redux, no backend database, no over-engineered abstractions.
* **Strict TypeScript:** Zero `any` types in chapter data schemas, simulation physics states, or portal props.
* **Tracer-Bullet Verification:** Before marking any chapter or feature complete, verify it in the live browser at both `1440px` (desktop) and `390px` (mobile), ensuring zero console errors, zero broken KaTeX, and smooth 60fps interaction.