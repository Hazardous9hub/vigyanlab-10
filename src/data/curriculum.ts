import type { ChapterMeta, IslandMeta } from '../types/vigyan';

export const ISLANDS: IslandMeta[] = [
  {
    id: 'chemistry',
    roman: 'I',
    name: "The Alchemist's Forge",
    unitLabel: 'Unit I — Chemical Substances',
    accent: '#1D4ED8',
    position: [-14, 0, -6],
    mapPos: { x: 22, y: 28 },
    radius: 6.2,
  },
  {
    id: 'biology',
    roman: 'II',
    name: 'The Living Bio-Dome',
    unitLabel: 'Unit II — World of Living',
    accent: '#047857',
    position: [0, 0, -13],
    mapPos: { x: 50, y: 18 },
    radius: 6.4,
  },
  {
    id: 'optics',
    roman: 'III',
    name: 'The Optics Observatory',
    unitLabel: 'Unit III — Natural Phenomena',
    accent: '#D9381E',
    position: [14, 0, -5],
    mapPos: { x: 78, y: 30 },
    radius: 5.5,
  },
  {
    id: 'electromagnetics',
    roman: 'IV',
    name: 'Electro-Magnetics Power Plant',
    unitLabel: 'Unit IV — Effects of Current',
    accent: '#D9381E',
    position: [9, 0, 10],
    mapPos: { x: 68, y: 74 },
    radius: 5.5,
  },
  {
    id: 'environment',
    roman: 'V',
    name: 'The Eco-Sanctuary',
    unitLabel: 'Unit V — Natural Resources',
    accent: '#B45309',
    position: [-9, 0, 10],
    mapPos: { x: 30, y: 74 },
    radius: 5.2,
  },
];

export const ISLAND_BY_ID: Record<IslandMeta['id'], IslandMeta> = ISLANDS.reduce(
  (acc, island) => {
    acc[island.id] = island;
    return acc;
  },
  {} as Record<IslandMeta['id'], IslandMeta>,
);

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 1,
    slug: 'ch01-chemical-reactions',
    title: 'Chemical Reactions & Equations',
    unitId: 'chemistry',
    engine: 'native',
    phase1Ready: true,
    experienceTitle: 'The Conservation Scale',
    experienceSummary:
      'Balance stoichiometric coefficients on a live physics seesaw and trigger combination, decomposition, and redox reactions.',
    promptSeed:
      'Create a 2D physics puzzle game where players drop Mg, O, Fe, and H atom blocks onto a glowing brass balance scale to balance chemical equations before the reaction timer runs out.',
    portalPosition: [-17.5, 0, -8.5],
    mapPos: { x: 13, y: 20 },
    equations: [
      {
        label: 'Combination (Magnesium Oxidation)',
        latex: String.raw`2\text{Mg}(s) + \text{O}_2(g) \rightarrow 2\text{MgO}(s)`,
      },
      {
        label: 'Thermal Decomposition (Ferrous Sulphate)',
        latex: String.raw`2\text{FeSO}_4(s) \xrightarrow{\Delta} \text{Fe}_2\text{O}_3(s) + \text{SO}_2(g) + \text{SO}_3(g)`,
      },
      {
        label: 'Electrolytic Decomposition (Water)',
        latex: String.raw`2\text{H}_2\text{O}(l) \xrightarrow{\text{Electricity}} 2\text{H}_2(g) + \text{O}_2(g)`,
      },
      {
        label: 'Redox (Copper Oxide + Hydrogen)',
        latex: String.raw`\text{CuO} + \text{H}_2 \xrightarrow{\Delta} \text{Cu} + \text{H}_2\text{O}`,
      },
    ],
    underTheHood: [
      'Law of Conservation of Mass: Total mass and atom counts of each element remain equal before and after a chemical reaction.',
      'Bond breaking absorbs energy (endothermic, e.g., thermal/electrolytic/photolytic decomposition); bond formation releases energy (exothermic).',
      'Oxidation involves gain of oxygen or loss of hydrogen/electrons; reduction involves loss of oxygen or gain of hydrogen/electrons.',
    ],
    whyDrawers: [
      {
        question: 'Why must magnesium ribbon be cleaned with sandpaper before burning?',
        answer:
          'Magnesium reacts slowly with moist air to form a protective layer of basic magnesium carbonate / oxide on its surface. Cleaning exposes fresh Mg so it burns readily in oxygen.',
      },
      {
        question: 'Why is hydrogen gas volume double that of oxygen during water electrolysis?',
        answerLatex: String.raw`2\text{H}_2\text{O}(l) \xrightarrow{\text{Electricity}} 2\text{H}_2(g) + \text{O}_2(g)`,
        answer:
          'Each water molecule has 2 hydrogen atoms and 1 oxygen atom, producing H₂ and O₂ gas in a 2:1 molar and volume ratio.',
      },
    ],
    scientists: [
      {
        name: 'Acharya Prafulla Chandra Ray',
        origin: 'Indian',
        era: '1861–1944',
        contribution:
          'Father of Indian Chemistry; discovered mercurous nitrite, authored A History of Hindu Chemistry, and founded Bengal Chemicals.',
      },
      {
        name: 'Antoine Lavoisier',
        origin: 'Global',
        era: '1743–1794',
        contribution:
          'Formulated the Law of Conservation of Mass and established modern oxygen-based combustion chemistry.',
      },
    ],
  },
  {
    id: 2,
    slug: 'ch02-acids-bases-salts',
    title: 'Acids, Bases and Salts',
    unitId: 'chemistry',
    engine: 'native',
    phase1Ready: false,
    experienceTitle: 'Mystery Beaker pH Lab',
    experienceSummary:
      'Dip litmus, phenolphthalein, and universal indicator strips into solutions while tracking hydronium and hydroxide ion counts.',
    portalPosition: [-14.2, 0, -9.8],
    mapPos: { x: 24, y: 17 },
    equations: [
      {
        label: 'Acid + Metal Reaction',
        latex: String.raw`\text{Zn}(s) + \text{H}_2\text{SO}_4(aq) \rightarrow \text{ZnSO}_4(aq) + \text{H}_2(g)\uparrow`,
      },
      {
        label: 'Chlor-Alkali Process',
        latex: String.raw`2\text{NaCl}(aq) + 2\text{H}_2\text{O}(l) \xrightarrow{\text{Electricity}} 2\text{NaOH}(aq) + \text{Cl}_2(g) + \text{H}_2(g)`,
      },
      {
        label: 'Common NCERT Salts',
        latex: String.raw`\text{CaOCl}_2,\quad \text{NaHCO}_3,\quad \text{Na}_2\text{CO}_3 \cdot 10\text{H}_2\text{O},\quad \text{CaSO}_4 \cdot \tfrac{1}{2}\text{H}_2\text{O}`,
      },
    ],
    underTheHood: [
      'Acids produce H⁺(aq) / hydronium ions (H₃O⁺) only in aqueous solution; bases produce OH⁻(aq) ions.',
      'Diluting concentrated acid is highly exothermic—acid is always added slowly to water with constant stirring, never water to acid.',
    ],
    whyDrawers: [
      {
        question: 'Why does dry HCl gas not change the colour of dry blue litmus paper?',
        answer:
          'Hydrogen ions (H₃O⁺) dissociate from HCl only in the presence of water, so dry HCl gas exhibits no acidic behaviour on dry litmus.',
      },
    ],
    scientists: [
      {
        name: 'Søren Sørensen',
        origin: 'Global',
        era: '1868–1939',
        contribution: 'Introduced the logarithmic pH scale in 1909 to measure hydrogen ion concentration.',
      },
      {
        name: 'Svante Arrhenius',
        origin: 'Global',
        era: '1859–1927',
        contribution: 'Defined electrolytic dissociation of acids (H⁺) and bases (OH⁻) in aqueous solution.',
      },
      {
        name: 'Acharya Prafulla Chandra Ray',
        origin: 'Indian',
        era: '1861–1944',
        contribution: 'Pioneered inorganic nitrite and salt chemistry research in India.',
      },
    ],
  },
  {
    id: 3,
    slug: 'ch03-metals-non-metals',
    title: 'Metals and Non-metals',
    unitId: 'chemistry',
    engine: 'native',
    phase1Ready: false,
    experienceTitle: 'Reactivity Arena',
    experienceSummary:
      'Drop metals from K to Ag into salt solutions to trigger displacement battles, ionic electron transfers, and the Thermite reaction.',
    portalPosition: [-10.5, 0, -7.2],
    mapPos: { x: 33, y: 32 },
    equations: [
      {
        label: 'Thermite Welding Reaction',
        latex: String.raw`\text{Fe}_2\text{O}_3(s) + 2\text{Al}(s) \rightarrow 2\text{Fe}(l) + \text{Al}_2\text{O}_3(s) + \text{Heat}`,
      },
      {
        label: 'Ionic Bond Formation (NaCl)',
        latex: String.raw`\text{Na}(2,8,1) + \text{Cl}(2,8,7) \rightarrow \text{Na}^+\text{Cl}^-`,
      },
    ],
    underTheHood: [
      'Electrostatic attraction between oppositely charged ions gives ionic solids high melting points and electrical conductivity when molten or aqueous.',
      'Amphoteric oxides (Al₂O₃, ZnO) react with both acids and bases to form salt and water.',
    ],
    whyDrawers: [
      {
        question: 'Why does the Iron Pillar of Delhi resist rusting for over 1600 years?',
        answer:
          'Ancient Indian metallurgists forged wrought iron with high phosphorus content and low sulphur/manganese, forming a protective passive misawite film.',
      },
    ],
    scientists: [
      {
        name: 'Ancient Indian Metallurgists',
        origin: 'Indian',
        era: 'c. 400 CE',
        contribution: 'Engineered the corrosion-resistant Iron Pillar of Delhi and high-carbon Wootz steel.',
      },
      {
        name: 'Humphry Davy',
        origin: 'Global',
        era: '1778–1829',
        contribution: 'Isolated reactive alkali and alkaline earth metals (Na, K, Ca, Mg) via electrolysis.',
      },
    ],
  },
  {
    id: 4,
    slug: 'ch04-carbon-compounds',
    title: 'Carbon and its Compounds',
    unitId: 'chemistry',
    engine: 'native',
    phase1Ready: false,
    experienceTitle: '3D Hydrocarbon Snap-Builder',
    experienceSummary:
      'Snap C, H, and O atoms into alkanes, alkenes, alkynes, and functional groups with live IUPAC naming and micelle soap cleaning.',
    portalPosition: [-15.2, 0, -2.6],
    mapPos: { x: 18, y: 38 },
    equations: [
      {
        label: 'Esterification Reaction',
        latex: String.raw`\text{CH}_3\text{COOH} + \text{C}_2\text{H}_5\text{OH} \xrightarrow{\text{Acid}} \text{CH}_3\text{COOC}_2\text{H}_5 + \text{H}_2\text{O}`,
      },
    ],
    underTheHood: [
      'Catenation (self-linking of carbon atoms) and tetravalency allow millions of stable chains, branches, and rings.',
      'Carbon forms covalent bonds by sharing valence electrons rather than gaining or losing 4 electrons to form C⁴⁻ or C⁴⁺.',
    ],
    whyDrawers: [
      {
        question: 'Why does carbon not form C⁴⁺ or C⁴⁻ ions?',
        answer:
          'Removing 4 electrons requires immense ionization energy, while a nucleus with 6 protons cannot stably hold 10 electrons in C⁴⁻.',
      },
    ],
    scientists: [
      {
        name: 'Asima Chatterjee',
        origin: 'Indian',
        era: '1917–2006',
        contribution:
          'Pioneered Indian organic chemistry, natural product alkaloids, and anti-epileptic / anti-malarial compounds.',
      },
      {
        name: 'Friedrich Wöhler',
        origin: 'Global',
        era: '1800–1882',
        contribution: 'Synthesized urea from inorganic ammonium cyanate, founding modern organic chemistry.',
      },
    ],
  },
  {
    id: 5,
    slug: 'ch05-life-processes',
    title: 'Life Processes',
    unitId: 'biology',
    engine: 'native',
    phase1Ready: false,
    experienceTitle: 'Bloodstream & Nephron Voyage',
    experienceSummary:
      'Follow a red blood cell through double circulation in the 4-chambered heart and operate digestive enzyme and nephron gates.',
    portalPosition: [-3.8, 0, -15.4],
    mapPos: { x: 39, y: 12 },
    equations: [
      {
        label: 'Photosynthesis',
        latex: String.raw`6\text{CO}_2 + 12\text{H}_2\text{O} \xrightarrow{\text{Chlorophyll, Sunlight}} \text{C}_6\text{H}_{12}\text{O}_6 + 6\text{O}_2 + 6\text{H}_2\text{O}`,
      },
    ],
    underTheHood: [
      'Stomatal guard cells swell with water to open pores for gas exchange and shrink to close them.',
      'Aerobic respiration yields far more ATP than anaerobic breakdown to lactic acid (muscle) or ethanol + CO₂ (yeast).',
      'Nephron filtration is followed by selective reabsorption of glucose, amino acids, salts, and major water amounts.',
    ],
    whyDrawers: [
      {
        question: 'Why is double circulation essential in mammals and birds?',
        answer:
          'Separating oxygenated and deoxygenated blood ensures highly efficient oxygen delivery to sustain high metabolic energy needs for constant body temperature.',
      },
    ],
    scientists: [
      {
        name: 'Sushruta',
        origin: 'Indian',
        era: 'c. 6th century BCE',
        contribution: 'Ancient Indian surgical and anatomical pioneer who documented human physiology and circulation in Sushruta Samhita.',
      },
      {
        name: 'William Harvey',
        origin: 'Global',
        era: '1578–1657',
        contribution: 'Described systemic blood circulation driven by the pumping action of the heart.',
      },
    ],
  },
  {
    id: 6,
    slug: 'ch06-control-coordination',
    title: 'Control and Coordination',
    unitId: 'biology',
    engine: 'native',
    phase1Ready: false,
    experienceTitle: 'Reflex Arc Speed Lab',
    experienceSummary:
      'Race an impulse across sensory neuron → spinal cord → motor neuron and drag a sun lamp to see Auxin bend a stem.',
    portalPosition: [-0.8, 0, -16.8],
    mapPos: { x: 48, y: 9 },
    equations: [
      {
        label: 'Reflex Arc Signal Route',
        latex: String.raw`\text{Receptor} \rightarrow \text{Sensory Neuron} \rightarrow \text{Spinal Cord} \rightarrow \text{Motor Neuron} \rightarrow \text{Effector}`,
      },
    ],
    underTheHood: [
      'Electrical impulses convert into chemical neurotransmitters at a synapse to cross the gap to the next neuron.',
      'Forebrain handles thinking and voluntary actions; midbrain/hindbrain (medulla, cerebellum) regulate involuntary actions and posture.',
      'Endocrine feedback loops tune hormones such as Insulin, Adrenaline, and Thyroxin.',
    ],
    whyDrawers: [
      {
        question: 'How does Auxin cause a shoot to bend toward light (phototropism)?',
        answer:
          'Auxin diffuses toward the shady side of the shoot tip, stimulating cells on the darker side to elongate faster and bend the stem toward light.',
      },
    ],
    scientists: [
      {
        name: 'Sir Jagadish Chandra Bose',
        origin: 'Indian',
        era: '1858–1937',
        contribution: 'Invented the Crescograph to measure plant growth and electrical responses to stimuli.',
      },
      {
        name: 'Santiago Ramón y Cajal',
        origin: 'Global',
        era: '1852–1934',
        contribution: 'Established the neuron doctrine showing the nervous system consists of discrete signaling cells.',
      },
    ],
  },
  {
    id: 7,
    slug: 'ch07-organisms-reproduce',
    title: 'How do Organisms Reproduce?',
    unitId: 'biology',
    engine: 'native',
    phase1Ready: false,
    experienceTitle: 'Interactive Botanical & Cell Dissector',
    experienceSummary:
      'Peel layers of a hibiscus flower to trigger pollination and fertilization, and compare fission, budding, and regeneration.',
    portalPosition: [2.4, 0, -16.2],
    mapPos: { x: 56, y: 11 },
    equations: [
      {
        label: 'Sexual Reproduction Ploidy Conservation',
        latex: String.raw`\text{Germ Cell } (n) + \text{Germ Cell } (n) \rightarrow \text{Zygote } (2n)`,
      },
    ],
    underTheHood: [
      'DNA copying introduces slight biochemical variations that create resilience if a species’ ecological niche shifts.',
      'Meiosis halves chromosome number in germ cells so fertilization restores the species’ diploid DNA content.',
    ],
    whyDrawers: [
      {
        question: 'Why is variation beneficial to a species over time even if not always to an individual?',
        answer:
          'If environmental temperature or water availability changes abruptly, a few variants may possess traits that let the population survive.',
      },
    ],
    scientists: [
      {
        name: 'Panchanan Maheshwari',
        origin: 'Indian',
        era: '1904–1966',
        contribution: 'Father of Indian Plant Embryology; pioneered test-tube fertilization of angiosperms.',
      },
      {
        name: 'Eduard Strasburger',
        origin: 'Global',
        era: '1844–1912',
        contribution: 'Discovered nuclear division phases and fertilization mechanisms in flowering plants.',
      },
    ],
  },
  {
    id: 8,
    slug: 'ch08-heredity',
    title: 'Heredity',
    unitId: 'biology',
    engine: 'native',
    phase1Ready: false,
    experienceTitle: "Mendel's Pea Garden Sandbox",
    experienceSummary:
      'Cross parent genotypes and sprout 100 simulated pea plants with live convergence to 3:1 monohybrid and 9:3:3:1 dihybrid ratios.',
    portalPosition: [4.2, 0, -12.8],
    mapPos: { x: 61, y: 20 },
    equations: [
      {
        label: 'Monohybrid F₂ Phenotypic Ratio',
        latex: String.raw`\text{Tall } : \text{Short} = 3 : 1 \quad (\text{Genotype } 1\,\text{TT} : 2\,\text{Tt} : 1\,\text{tt})`,
      },
      {
        label: 'Dihybrid F₂ Phenotypic Ratio',
        latex: String.raw`9 : 3 : 3 : 1`,
      },
    ],
    underTheHood: [
      'Gene → Enzyme → Hormone → Trait pathway explains how DNA segments control physical characteristics such as plant height.',
      'In humans, XX mothers always contribute an X chromosome while XY fathers contribute X or Y with 50% probability.',
    ],
    whyDrawers: [
      {
        question: 'How do proteins control traits like tallness in pea plants?',
        answer:
          'A dominant gene produces an efficient enzyme that synthesizes growth hormone, making the plant tall; a less efficient allele yields lower hormone and a shorter stem.',
      },
    ],
    scientists: [
      {
        name: 'Har Gobind Khorana',
        origin: 'Indian',
        era: '1922–2011',
        contribution: 'Nobel laureate who cracked how nucleotide triplets in genetic code direct protein synthesis.',
      },
      {
        name: 'Gregor Johann Mendel',
        origin: 'Global',
        era: '1822–1884',
        contribution: 'Formulated the laws of inheritance through systematic pea plant hybridization experiments.',
      },
    ],
  },
  {
    id: 9,
    slug: 'ch09-light-reflection-refraction',
    title: 'Light — Reflection and Refraction',
    unitId: 'optics',
    engine: 'native',
    phase1Ready: true,
    experienceTitle: 'Live Optical Bench',
    experienceSummary:
      'Drag a candle along the principal axis of concave/convex mirrors and lenses with live ray tracing, image inversion, and sign-convention telemetry.',
    unityBuildPath: '/unity/ch09/',
    promptSeed:
      'Build a 3D optical laser puzzle room where players position concave mirrors, convex lenses, and glass slabs to focus a beam onto a target screen, displaying live focal length and magnification.',
    portalPosition: [14, 0, -8.5],
    mapPos: { x: 76, y: 22 },
    equations: [
      {
        label: 'Mirror Formula',
        latex: String.raw`\frac{1}{v} + \frac{1}{u} = \frac{1}{f}`,
      },
      {
        label: 'Lens Formula',
        latex: String.raw`\frac{1}{v} - \frac{1}{u} = \frac{1}{f}`,
      },
      {
        label: 'Linear Magnification (Mirror / Lens)',
        latex: String.raw`m_{\text{mirror}} = -\frac{v}{u}, \qquad m_{\text{lens}} = \frac{v}{u}`,
      },
      {
        label: "Snell's Law & Lens Power",
        latex: String.raw`\frac{\sin i}{\sin r} = n_{21}, \qquad P = \frac{1}{f\text{ (m)}}`,
      },
    ],
    underTheHood: [
      'New Cartesian Sign Convention: Pole / optical centre is the origin; incident light travels left-to-right (+x), so object distance u is negative.',
      'Snell’s Law emerges from light changing phase speed across media interfaces (n₂₁ = v₁ / v₂).',
    ],
    whyDrawers: [
      {
        question: 'Why does a concave mirror form a virtual, erect, magnified image when the object is between P and F?',
        answerLatex: String.raw`\text{If } |u| < |f|,\quad \frac{1}{v} = \frac{1}{f} - \frac{1}{u} > 0 \implies v > 0,\quad m = -\frac{v}{u} > +1`,
        answer:
          'Reflected rays diverge after striking the mirror, so extending them backward behind the mirror (+v) produces an enlarged, upright virtual image.',
      },
      {
        question: 'Why is a convex mirror preferred as a rear-view mirror in vehicles?',
        answer:
          'It always forms an erect, diminished image and curves outward to provide a much wider field of view than a plane mirror.',
      },
    ],
    scientists: [
      {
        name: 'Sir C.V. Raman',
        origin: 'Indian',
        era: '1888–1970',
        contribution: 'Nobel laureate in optics and light scattering; laid foundations for modern Indian optical physics.',
      },
      {
        name: 'Ibn al-Haytham',
        origin: 'Global',
        era: '965–1040',
        contribution: 'Pioneered experimental optics in Kitab al-Manazir, proving vision occurs when light enters the eye.',
      },
      {
        name: 'Willebrord Snellius',
        origin: 'Global',
        era: '1580–1626',
        contribution: 'Formulated the sine law of refraction governing bending of light between media.',
      },
    ],
  },
  {
    id: 10,
    slug: 'ch10-human-eye',
    title: 'The Human Eye and the Colourful World',
    unitId: 'optics',
    engine: 'native',
    phase1Ready: false,
    experienceTitle: 'Optometrist Lens Fixer & Prism Studio',
    experienceSummary:
      'Diagnose Myopia and Hypermetropia with corrective lenses and rotate a glass prism to disperse white light into VIBGYOR.',
    portalPosition: [16.5, 0, -2.5],
    mapPos: { x: 84, y: 38 },
    equations: [
      {
        label: 'Corrective Lens Power',
        latex: String.raw`P = \frac{1}{f\text{ (m)}}`,
      },
      {
        label: 'Wavelength Order in Dispersion',
        latex: String.raw`\lambda_{\text{red}} > \lambda_{\text{violet}} \implies \text{Violet bends most}`,
      },
    ],
    underTheHood: [
      'Ciliary muscles adjust the crystalline eye lens curvature (accommodation) for near and distant objects.',
      'Atmospheric refraction causes stars to twinkle and the Sun to appear ~2 minutes before actual sunrise.',
      'Tyndall scattering scatters shorter blue wavelengths more strongly than red.',
    ],
    whyDrawers: [
      {
        question: 'Why does a clear sky appear blue while danger signals are red?',
        answer:
          'Fine atmospheric particles scatter shorter blue wavelengths strongly into our line of sight, whereas long-wavelength red light scatters least through fog or smoke.',
      },
    ],
    scientists: [
      {
        name: 'Sir C.V. Raman',
        origin: 'Indian',
        era: '1888–1970',
        contribution: 'Explained sea colour scattering and won the 1930 Nobel Prize for Raman Scattering.',
      },
      {
        name: 'Isaac Newton',
        origin: 'Global',
        era: '1643–1727',
        contribution: 'Demonstrated with twin prisms that white sunlight comprises seven spectral colours.',
      },
    ],
  },
  {
    id: 11,
    slug: 'ch11-electricity',
    title: 'Electricity',
    unitId: 'electromagnetics',
    engine: 'native',
    phase1Ready: false,
    experienceTitle: 'Live Circuit Workbench',
    experienceSummary:
      'Wire resistors in series or parallel, slide Voltage (V) and Resistance (R), and watch current, Joule heating, and meter needles.',
    portalPosition: [7.2, 0, 8.2],
    mapPos: { x: 63, y: 66 },
    equations: [
      {
        label: "Current & Ohm's Law",
        latex: String.raw`I = \frac{Q}{t}, \qquad V = IR, \qquad R = \rho\frac{l}{A}`,
      },
      {
        label: 'Series & Parallel Equivalents',
        latex: String.raw`R_s = \sum R_i, \qquad \frac{1}{R_p} = \sum \frac{1}{R_i}`,
      },
      {
        label: 'Joule Heating & Electric Power',
        latex: String.raw`H = I^2Rt, \qquad P = VI = I^2R = \frac{V^2}{R}, \qquad 1\text{ kWh} = 3.6 \times 10^6\text{ J}`,
      },
    ],
    underTheHood: [
      'Series circuits conserve current across every component; parallel circuits keep potential difference equal across branches.',
      'Conventional current direction is opposite to negative electron drift velocity.',
    ],
    whyDrawers: [
      {
        question: 'Why are domestic appliances wired in parallel rather than series?',
        answer:
          'Each appliance receives the full mains voltage independently, can be switched separately, and one faulty device does not break the circuit for others.',
      },
    ],
    scientists: [
      {
        name: 'Satyendra Nath Bose',
        origin: 'Indian',
        era: '1894–1974',
        contribution: 'Co-developed Bose-Einstein statistics foundational to quantum conduction and photon physics.',
      },
      {
        name: 'Georg Simon Ohm',
        origin: 'Global',
        era: '1789–1854',
        contribution: 'Discovered the proportionality between potential difference and electric current at constant temperature.',
      },
      {
        name: 'James Prescott Joule',
        origin: 'Global',
        era: '1818–1889',
        contribution: 'Quantified electrical heating (H = I²Rt) and energy conservation.',
      },
    ],
  },
  {
    id: 12,
    slug: 'ch12-magnetic-effects',
    title: 'Magnetic Effects of Electric Current',
    unitId: 'electromagnetics',
    engine: 'native',
    phase1Ready: false,
    experienceTitle: '3D Compass & Solenoid Explorer',
    experienceSummary:
      'Drag a compass around a live wire or solenoid to test the Right-Hand Thumb Rule, Fleming’s Left-Hand Rule, and domestic fuse safety.',
    portalPosition: [11.5, 0, 12.2],
    mapPos: { x: 75, y: 80 },
    equations: [
      {
        label: 'Force Direction & Domestic Mains',
        latex: String.raw`\vec{F} \perp \vec{I},\; \vec{B}\text{ (Fleming's Left-Hand Rule)}, \qquad 220\text{ V},\; 50\text{ Hz AC (India)}`,
      },
    ],
    underTheHood: [
      'Magnetic field lines never intersect because a compass needle cannot point in two directions at one point.',
      'Domestic wiring uses Live (red/brown), Neutral (black/blue), and Earth (green) insulation with Fuse/MCB overload protection.',
    ],
    whyDrawers: [
      {
        question: 'Why do two magnetic field lines never cross each other?',
        answer:
          'If they intersected, a compass placed at the intersection would have to point along two distinct tangents simultaneously, which is impossible.',
      },
    ],
    scientists: [
      {
        name: 'Hans Christian Oersted',
        origin: 'Global',
        era: '1777–1851',
        contribution: 'Discovered in 1820 that an electric current deflects a nearby magnetic compass needle.',
      },
      {
        name: 'Michael Faraday',
        origin: 'Global',
        era: '1791–1867',
        contribution: 'Pioneered magnetic field lines and electromagnetic force principles.',
      },
      {
        name: 'Sir Jagadish Chandra Bose',
        origin: 'Indian',
        era: '1858–1937',
        contribution: 'Advanced early electromagnetic wave detectors and millimeter-wave research in Kolkata.',
      },
    ],
  },
  {
    id: 13,
    slug: 'ch13-our-environment',
    title: 'Our Environment',
    unitId: 'environment',
    engine: 'playground',
    phase1Ready: true,
    experienceTitle: '10% Energy Pyramid & Ozone Shield (Playground Drop-In)',
    experienceSummary:
      'Interactive Google Playground-format HTML/JS mini-game mounted via sandboxed iframe + postMessage XP bridge.',
    playgroundPath: '/games/ch13/index.html',
    portalPosition: [-9, 0, 10],
    mapPos: { x: 30, y: 81 },
    equations: [
      {
        label: '10% Energy Transfer Law',
        latex: String.raw`E_{n+1} = 0.10 \times E_n`,
      },
      {
        label: 'Stratospheric Ozone Formation',
        latex: String.raw`\text{O}_2 \xrightarrow{\text{UV}} \text{O} + \text{O}, \qquad \text{O} + \text{O}_2 \rightarrow \text{O}_3`,
      },
    ],
    underTheHood: [
      'Energy flow in a food chain is unidirectional: ~90% is lost as metabolic heat at each trophic level, capping chains at 3–4 levels.',
      'Non-biodegradable toxins like DDT cannot be broken down or excreted easily, causing biological magnification up trophic levels.',
    ],
    whyDrawers: [
      {
        question: 'Why do food chains rarely extend beyond 3 or 4 trophic levels?',
        answer:
          'Only ~10% of energy passes from one level to the next, leaving too little usable energy after four steps to sustain a viable population.',
      },
    ],
    scientists: [
      {
        name: 'M.S. Swaminathan & Salim Ali',
        origin: 'Indian',
        era: '20th Century',
        contribution:
          'Championed sustainable ecology, biodiversity conservation, and ecological agriculture in India.',
      },
      {
        name: 'Raymond Lindeman',
        origin: 'Global',
        era: '1915–1942',
        contribution: 'Formulated the trophic-dynamic 10% ecological energy transfer principle.',
      },
    ],
  },
];

export function getChapterById(id: number): ChapterMeta | undefined {
  return CHAPTERS.find((chapter) => chapter.id === id);
}
