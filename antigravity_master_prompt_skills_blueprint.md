# Google Antigravity Master Prompt — VigyanLab 10 (3D/2D Playable Science World)

> **How to use this file:**
>
> 1. Place `ncert_class10_science_master.md` in `docs/ncert_class10_science_master.md`.
> 2. Place `AGENTS.md` in the root of your repository.
> 3. Scaffold your React + Vite + TypeScript + Tailwind CSS project first, then run **Phase 0** in your Antigravity terminal.
> 4. Paste **The Master Prompt** below into your Google Antigravity Agent.

## Phase 0: Install Skills & Dependencies

```bash
# 0. Scaffold Vite + React + TypeScript (if package.json does not exist yet)
# npm create vite@latest . -- --template react-ts

# 1. Engineering & Design Skills
npx skills@latest add mattpocock/skills
npx skills add lucasmarkes/hairline

# 2. Core 3D Hub, Motion, Smooth Scroll & Math Packages
npm install three @types/three @react-three/fiber @react-three/drei
npm install animejs lenis katex @types/katex @lucasmarkes/hairline lucide-react
# Optional (only when mounting Unity WebGL builds):
# npm install react-unity-webgl
```

---

## THE MASTER PROMPT (Paste into Google Antigravity)

```text
You are building "VigyanLab 10" — an interactive, playable 3D/2D Science Playground World for CBSE Class 10 Science, grounded 100% in `docs/ncert_class10_science_master.md` and governed by `AGENTS.md`.

Your mission: Build a tactile, joyful, zero-AI-slop digital textbook where students explore a playable 3D/2D Science Archipelago, walk into 13 Chapter Portals, and learn every NCERT concept, proof, reaction, and scientist story through hands-on play.

================================================================
1. THE PLAYABLE WORLD + PLUGGABLE PORTAL ARCHITECTURE
================================================================
- **The Hub World ("Science Archipelago"):**
  - Build a clean, stylized, low-poly/architectural 3D Hub World using `@react-three/fiber` and `@react-three/drei` (warm archival paper sky `#FAF9F6`, crisp drafting-ink outlines, soft daylight shadows—NOT dark-mode neon slop).
  - Include 5 distinct themed islands corresponding to the 5 NCERT Units (Alchemist's Forge, Living Bio-Dome, Optics Observatory, Electro-Magnetics Power Plant, Eco-Sanctuary) connected by bridges, with 13 glowing Chapter Portals.
  - Controls: Click-to-walk / WASD / Arrow keys + a clean 2D Isometric Map toggle ("2D Mode") so students on low-end phones or slow laptops can switch seamlessly without losing any functionality.
- **Pluggable Portal Engine (`PortalHost.tsx`):**
  - Stepping into any Chapter Portal opens that chapter's **3-Lens Studio**:
    1. `[PLAY — Interactive Lab / Game]`: Supports three interchangeable game adapters:
       - `native`: Built-in React + Three.js / SVG / `anime.js` interactive lab.
       - `playground`: Mounts an extracted Google Labs Playground (`.zip` HTML/JS/CSS extracted into `/public/games/chXX/index.html`) inside a full-bleed sandboxed `<iframe>` with a `window.postMessage` bridge (validating `event.origin` and payload shape) for XP/completion.
       - `unity`: Mounts a Unity Spark / Unity WebGL build from `/public/unity/chXX/` on demand.
    2. `[UNDER THE HOOD — Theory, Proofs & Reactions]`: Scroll-driven (`lenis` + `anime.js`) step-by-step derivations, balanced equations rendered via `KaTeX`, and interactive "Why?" drawers.
    3. `[WHO FOUND IT — Global & Indian Scientists]`: Editorial timeline cards connecting the chapter to both global pioneers and Indian scientists (C.V. Raman, J.C. Bose, P.C. Ray, Asima Chatterjee, Har Gobind Khorana, Panchanan Maheshwari).

================================================================
2. DESIGN, MOTION & PEDAGOGY STANDARDS
================================================================
- **Anti-AI-Slop Aesthetic:** Inspired by `wondering.app`, `hairline.lucasmarkes.com/figures`, `motion.zajno.com`, and `killerportfolio.com`. Archival paper `#FAF9F6`, drafting ink `#141413`, 1px hairline borders `#E5E3DC`, and unit-coded accents.
- **Karpathy First-Principles:** Zero black boxes. Let students manipulate variables (distance, voltage, pH, alleles) and *watch* the scientific law emerge visually.
- **Matt Pocock Tracer-Bullet Discipline:** Do NOT try to stub all 13 chapters poorly at once. Build one rock-solid vertical slice end-to-end first.

================================================================
3. PHASED EXECUTION PLAN (START WITH PHASE 1)
================================================================
Read `docs/ncert_class10_science_master.md` and `AGENTS.md` first. Then execute **Phase 1 (Tracer Bullet)**:
1. Scaffold React + Vite + TypeScript + Tailwind CSS with the Archival Lab Notebook design tokens, `lenis` smooth scroll, and `KaTeX` helper.
2. Build the **Playable 3D Science Archipelago Hub** (`@react-three/fiber`) with all 5 Islands, 13 clickable/walkable Chapter Portals, a cute minimalist explorer avatar, and a **2D Map Mode** toggle + `localStorage` XP/progress tracker.
3. Build the **Pluggable `PortalHost` + 3-Lens Studio** (supporting `native`, `playground` iframe, and `unity` WebGL adapters).
4. Build **2 complete Native Chapter Portals** end-to-end:
   - **Portal 9 (Ch. 9 — Light):** Live Optical Bench (drag candle across concave mirror; live rays, image, and $\frac{1}{v} + \frac{1}{u} = \frac{1}{f}$ calculation).
   - **Portal 1 (Ch. 1 — Chemical Reactions):** Conservation Scale Equation Balancer powered by `anime.js` spring physics.
5. Include a working **Google Playground Drop-In Demo Slot** (e.g., on Portal 13 or a "Custom Playground Testbed" portal) showing how any exported Google Playground `.zip` extracted into `/public/games/chXX/` reports XP back to the Hub.
6. Keep initial bundle `< 2MB` by code-splitting the 3D Hub (`React.lazy`) so 2D Map Mode loads without waiting for Three.js, and verify in the built-in browser at desktop (`1440px`) and mobile (`390px`) viewports (checking 60fps performance, 2D fallback toggle, KaTeX rendering, and zero console errors).
```