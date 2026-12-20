# VigyanLab 10 — 3D/2D Playable NCERT Class 10 Science World Bible
> **Scope:** Complete Rationalized NCERT Class 10 Science Syllabus (13 Chapters, 5 Units).
> **Architecture:** A playable **3D/2.5D Hub World** ("The Science Archipelago") built in React Three Fiber (with a lightweight 2D isometric fallback for low-end mobile devices) + **Pluggable Chapter Portals** that seamlessly load Native Web Labs, exported **Google Labs Playground** games (`.zip` HTML/JS), or **Unity Spark / Unity WebGL** builds.

---

## 1. How Google Playground + Unity + Web Work Together (Practical Blueprint)

Based on the **Google Labs Playground** & **Unity Spark** ecosystem:
* **Google Labs Playground (`labs.google/playground`) & Pillowfort (`labs.google/pillowfort`):** Lets you prototype 2D/3D mini-games using natural language prompts and **export them as a `.zip` archive** containing standalone HTML, JavaScript, CSS, and assets.
* **Unity Spark / Unity WebGL:** Unlocks high-fidelity 3D physics, custom shaders, and complex 3D simulations exported as WebGL builds.
* **The Hybrid "Portal" Pattern (Fast & Practical for Schools):**
  * **Never** put all 13 chapters into one massive 300MB Unity file (it will crash school phones/laptops).
  * Instead, build a **lightweight, instant-loading 3D/2D Hub World** in React (`@react-three/fiber` + `@react-three/drei` + `anime.js`).
  * Students walk/explore the 5 Unit Islands and step into any **Chapter Portal**.
  * Each portal mounts one of three interchangeable adapters:
    1. `engine: "native"` — Instant React/SVG/Canvas/Three.js lab (best for exact formulas, KaTeX proofs, and sliders).
    2. `engine: "playground"` — Drop a Google Playground `.zip` export into `/public/games/chXX/` and mount it via a full-bleed sandboxed `<iframe>` with a `postMessage` XP bridge.
    3. `engine: "unity"` — Drop a Unity WebGL / Unity Spark build into `/public/unity/chXX/` and mount it via `react-unity-webgl` on demand.

---

## 2. The 5 Explorable Islands & 13 Chapter Portals

### ISLAND I: The Alchemist's Forge (Unit I — Chemical Substances)
*Visual Theme:* Cobalt blue (`#1D4ED8`), brass glassware, bubbling vats, floating molecular crystals.

#### Portal 1: Chemical Reactions & Equations (Ch. 1)
* **Playable Experience:** *The Conservation Scale* — Balance stoichiometric coefficients on a live physics seesaw; trigger combination, thermal/electrolytic/photolytic decomposition, displacement, and redox reactions.
* **Key Equations:**
  * $2\text{Mg}(s) + \text{O}_2(g) \rightarrow 2\text{MgO}(s)$
  * $2\text{FeSO}_4(s) \xrightarrow{\Delta} \text{Fe}_2\text{O}_3(s) + \text{SO}_2(g) + \text{SO}_3(g)$
  * $2\text{H}_2\text{O}(l) \xrightarrow{\text{Electricity}} 2\text{H}_2(g) + \text{O}_2(g)$
  * $\text{CuO} + \text{H}_2 \xrightarrow{\Delta} \text{Cu} + \text{H}_2\text{O}$
* **Under the Hood:** Law of Conservation of Mass, bond-breaking (endothermic) vs. bond-forming (exothermic), electron-loss oxidation vs. electron-gain reduction.
* **Scientists:** Antoine Lavoisier; **Acharya Prafulla Chandra Ray** (Father of Indian Chemistry).
* **Google Playground Prompt Seed:** *"Create a 2D physics puzzle game where players drop Mg, O, Fe, and H atom blocks onto a glowing brass balance scale to balance chemical equations before the reaction timer runs out."*

#### Portal 2: Acids, Bases and Salts (Ch. 2)
* **Playable Experience:** *Mystery Beaker pH Lab* — Dip litmus, phenolphthalein, and universal indicator strips into mystery liquids; zoom in to watch $\text{H}_3\text{O}^+$ and $\text{OH}^-$ ion counts shift live.
* **Key Reactions & Formulas:**
  * $\text{Zn}(s) + \text{H}_2\text{SO}_4(aq) \rightarrow \text{ZnSO}_4(aq) + \text{H}_2(g)\uparrow$
  * Chlor-Alkali: $2\text{NaCl}(aq) + 2\text{H}_2\text{O}(l) \xrightarrow{\text{Electricity}} 2\text{NaOH}(aq) + \text{Cl}_2(g) + \text{H}_2(g)$
  * Salts: $\text{CaOCl}_2$, $\text{NaHCO}_3$, $\text{Na}_2\text{CO}_3 \cdot 10\text{H}_2\text{O}$, $\text{CaSO}_4 \cdot \frac{1}{2}\text{H}_2\text{O}$.
* **Under the Hood:** Aqueous dissociation into hydronium ions; why acid must always be added slowly to water.
* **Scientists:** Søren Sørensen (pH scale); Svante Arrhenius.

#### Portal 3: Metals and Non-metals (Ch. 3)
* **Playable Experience:** *Reactivity Arena* — Drop metals ($\text{K, Na, Ca, Mg, Al, Zn, Fe, Cu, Ag}$) into salt solutions to trigger displacement battles, ionic electron-transfer animations, and the Thermite railway-welding sequence.
* **Key Reactions:** $\text{Fe}_2\text{O}_3(s) + 2\text{Al}(s) \rightarrow 2\text{Fe}(l) + \text{Al}_2\text{O}_3(s) + \text{Heat}$; $\text{Na}(2,8,1) + \text{Cl}(2,8,7) \rightarrow \text{Na}^+\text{Cl}^-$.
* **Under the Hood:** Electrostatic attraction in ionic lattices, amphoteric oxides ($\text{Al}_2\text{O}_3$, $\text{ZnO}$), electrolytic refining.
* **Scientists:** Ancient Indian Metallurgists (Iron Pillar of Delhi, Wootz Steel); Humphry Davy.

#### Portal 4: Carbon and its Compounds (Ch. 4)
* **Playable Experience:** *3D Hydrocarbon Snap-Builder* — Snap C, H, and O atoms in 3D/2D to construct alkanes, alkenes, alkynes, and functional groups with live IUPAC naming and a Micelle soap-cleaning mini-game.
* **Key Reactions:** Esterification ($\text{CH}_3\text{COOH} + \text{C}_2\text{H}_5\text{OH} \xrightarrow{\text{Acid}} \text{CH}_3\text{COOC}_2\text{H}_5 + \text{H}_2\text{O}$), Hydrogenation, Saponification.
* **Under the Hood:** Catenation, tetravalency, why carbon shares electrons instead of forming $\text{C}^{4+}/\text{C}^{4-}$.
* **Scientists:** Friedrich Wöhler; **Asima Chatterjee** (Indian organic chemistry pioneer).

---

### ISLAND II: The Living Bio-Dome (Unit II — World of Living)
*Visual Theme:* Botanical emerald (`#047857`), translucent glass domes, pulsing vascular pathways, interactive flora.

#### Portal 5: Life Processes (Ch. 5)
* **Playable Experience:** *Bloodstream & Nephron Voyage* — Ride a red blood cell through the 4-chambered heart (double circulation) or operate enzyme gates along the human digestive tract and nephron filter.
* **Key Formula:** $6\text{CO}_2 + 12\text{H}_2\text{O} \xrightarrow{\text{Chlorophyll, Sunlight}} \text{C}_6\text{H}_{12}\text{O}_6 + 6\text{O}_2 + 6\text{H}_2\text{O}$.
* **Under the Hood:** Stomatal guard-cell turgor, aerobic vs. anaerobic (lactic acid / ethanol) ATP yield, selective reabsorption.
* **Scientists:** William Harvey; **Sushruta** (ancient Indian surgical & anatomical pioneer).

#### Portal 6: Control and Coordination (Ch. 6)
* **Playable Experience:** *Reflex Arc Speed Lab* — Trigger a heat stimulus and race the electrical impulse across sensory neuron $\rightarrow$ spinal cord $\rightarrow$ motor neuron; bend a plant stem by dragging a sun lamp to watch Auxin migrate to the shady side.
* **Under the Hood:** Synapse neurotransmitter crossing, brain regions (Fore/Mid/Hindbrain), endocrine feedback loops (Insulin, Adrenaline, Thyroxin).
* **Scientists:** **Sir Jagadish Chandra Bose** (Crescograph & plant response); Santiago Ramón y Cajal.

#### Portal 7: How do Organisms Reproduce? (Ch. 7)
* **Playable Experience:** *Interactive Botanical & Cell Dissector* — Peel back isometric SVG/3D layers of a hibiscus flower to trigger pollination and double fertilization; compare binary fission, budding, and regeneration.
* **Under the Hood:** Role of DNA copying variations in species survival; menstrual cycle hormone curves.
* **Scientists:** **Panchanan Maheshwari** (Father of Indian Plant Embryology).

#### Portal 8: Heredity (Ch. 8)
* **Playable Experience:** *Mendel's Pea Garden Sandbox* — Cross any two parent genotypes and watch 100 simulated pea plants sprout with live statistical convergence to $3:1$ (monohybrid) and $9:3:3:1$ (dihybrid).
* **Under the Hood:** Gene $\rightarrow$ Enzyme $\rightarrow$ Hormone $\rightarrow$ Trait pathway; $XX / XY$ sex determination probability tree.
* **Scientists:** Gregor Johann Mendel; **Har Gobind Khorana** (Nobel Prize for cracking the genetic code).

---

### ISLAND III: The Optics Observatory (Unit III — Natural Phenomena)
*Visual Theme:* Signal vermilion (`#D9381E`), brass telescopes, crystal prisms, laser light tables.

#### Portal 9: Light — Reflection and Refraction (Ch. 9)
* **Playable Experience:** *Live Optical Bench* — Drag a candle along the principal axis of concave/convex mirrors and lenses; watch real-time ray tracing, image inversion, and live sign-convention telemetry.
* **Key Formulas:** $\frac{1}{v} + \frac{1}{u} = \frac{1}{f}$, $\frac{1}{v} - \frac{1}{u} = \frac{1}{f}$, $m = -\frac{v}{u}$ (mirror) / $\frac{v}{u}$ (lens), $\frac{\sin i}{\sin r} = n_{21}$, $P = \frac{1}{f\text{ (m)}}$.
* **Under the Hood:** Wave-speed derivation of Snell's Law; Cartesian sign convention proof.
* **Scientists:** Ibn al-Haytham; Willebrord Snellius; **Sir C.V. Raman**.
* **Unity Spark / 3D Prompt Seed:** *"Build a 3D optical laser puzzle room where players position concave mirrors, convex lenses, and glass slabs to focus a beam onto a target screen, displaying live focal length and magnification."*

#### Portal 10: The Human Eye and the Colourful World (Ch. 10)
* **Playable Experience:** *Optometrist Lens Fixer & Prism Studio* — Diagnose Myopia/Hypermetropia by snapping the right corrective lens onto a live 3D eye model; rotate a glass prism to split white light into VIBGYOR.
* **Under the Hood:** Wavelength-dependent dispersion ($\lambda_{\text{red}} > \lambda_{\text{violet}}$), atmospheric refraction (twinkling stars, advanced sunrise), Tyndall scattering.
* **Scientists:** Isaac Newton; **Sir C.V. Raman** (Nobel Prize for Raman Scattering).

---

### ISLAND IV: The Electro-Magnetics Power Plant (Unit IV — Effects of Current)
*Visual Theme:* Copper coils, analog voltmeters, glowing tungsten filaments, compass needles.

#### Portal 11: Electricity (Ch. 11)
* **Playable Experience:** *Live Circuit Workbench* — Wire resistors in series or parallel, slide Voltage ($V$) and Resistance ($R$), and watch electron drift speed, Joule heating glow, and live Ammeter/Voltmeter needles.
* **Key Formulas:** $I = \frac{Q}{t}$, $V = IR$, $R = \rho \frac{l}{A}$, $R_s = \sum R_i$, $\frac{1}{R_p} = \sum \frac{1}{R_i}$, $H = I^2 R t$, $P = VI = I^2 R = \frac{V^2}{R}$, $1\text{ kWh} = 3.6 \times 10^6\text{ J}$.
* **Under the Hood:** Conservation of charge/energy proofs for series and parallel circuits; electron drift vs. conventional current.
* **Scientists:** Georg Simon Ohm; James Prescott Joule; **Satyendra Nath Bose**.

#### Portal 12: Magnetic Effects of Electric Current (Ch. 12)
* **Playable Experience:** *3D Compass & Solenoid Explorer* — Drag a magnetic compass around a live wire or solenoid; flip current direction to test the Right-Hand Thumb Rule and Fleming's Left-Hand Rule; protect a house from overload using a Fuse/MCB.
* **Under the Hood:** Why field lines never intersect; Live (red/brown), Neutral (black/blue), and Earth (green) domestic wiring safety.
* **Scientists:** Hans Christian Oersted; André-Marie Ampère; Michael Faraday.

---

### ISLAND V: The Eco-Sanctuary (Unit V — Natural Resources)
*Visual Theme:* Warm ochre (`#B45309`), terraced ecosystems, solar pyramids, atmospheric ozone dome.

#### Portal 13: Our Environment (Ch. 13)
* **Playable Experience:** *10% Energy Pyramid & Toxin Tracker* — Balance producers, herbivores, and carnivores; watch energy drop by $10\times$ per trophic level while DDT biomagnification concentrates at the top; repair the Ozone ($\text{O}_3$) shield from CFCs.
* **Key Reactions:** $\text{O}_2 \xrightarrow{\text{UV}} \text{O} + \text{O}$; $\text{O} + \text{O}_2 \rightarrow \text{O}_3$.
* **Under the Hood:** Unidirectional energy flow (90% lost as heat/metabolism), why food chains cap at 3–4 levels.
* **Scientists:** Raymond Lindeman (10% Law); **M.S. Swaminathan** & **Salim Ali**.