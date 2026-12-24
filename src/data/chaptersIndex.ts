import type { ChapterSummary, IslandMeta } from '../types/vigyan';

export const ISLANDS: IslandMeta[] = [
  {
    id: 'chemistry',
    roman: 'I',
    name: "The Alchemist's Forge",
    unitLabel: 'Unit I — Chemical Substances',
    boardSection: 'Chemistry',
    marksWeight: 25,
    accent: '#1D4ED8',
    mapPos: { x: 22, y: 28 },
  },
  {
    id: 'biology',
    roman: 'II',
    name: 'The Living Bio-Dome',
    unitLabel: 'Unit II — World of Living',
    boardSection: 'Biology',
    marksWeight: 25,
    accent: '#047857',
    mapPos: { x: 50, y: 18 },
  },
  {
    id: 'optics',
    roman: 'III',
    name: 'The Optics Observatory',
    unitLabel: 'Unit III — Natural Phenomena',
    boardSection: 'Physics',
    marksWeight: 12,
    accent: '#D9381E',
    mapPos: { x: 78, y: 30 },
  },
  {
    id: 'electromagnetics',
    roman: 'IV',
    name: 'Electro-Magnetics Power Plant',
    unitLabel: 'Unit IV — Effects of Current',
    boardSection: 'Physics',
    marksWeight: 13,
    accent: '#D9381E',
    mapPos: { x: 68, y: 74 },
  },
  {
    id: 'environment',
    roman: 'V',
    name: 'The Eco-Sanctuary',
    unitLabel: 'Unit V — Natural Resources',
    boardSection: 'Biology',
    marksWeight: 5,
    accent: '#B45309',
    mapPos: { x: 30, y: 74 },
  },
];

export const ISLAND_BY_ID: Record<IslandMeta['id'], IslandMeta> = ISLANDS.reduce(
  (acc, island) => {
    acc[island.id] = island;
    return acc;
  },
  {} as Record<IslandMeta['id'], IslandMeta>,
);

export const CHAPTER_SUMMARIES: ChapterSummary[] = [
  {
    "id": 1,
    "slug": "ch01-chemical-reactions",
    "title": "Chemical Reactions & Equations",
    "unitId": "chemistry",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "The Conservation Scale",
    "experienceSummary": "Balance stoichiometric coefficients on an animated spring seesaw across combination, decomposition, and redox reactions.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 13,
      "y": 19
    }
  },
  {
    "id": 2,
    "slug": "ch02-acids-bases-salts",
    "title": "Acids, Bases and Salts",
    "unitId": "chemistry",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "Virtual pH Meter & Neutralization Lab",
    "experienceSummary": "Test NCERT Activity 2.11 samples with universal indicator, litmus, and phenolphthalein while animating hydronium and hydroxide concentrations.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 24,
      "y": 16
    }
  },
  {
    "id": 3,
    "slug": "ch03-metals-non-metals",
    "title": "Metals and Non-metals",
    "unitId": "chemistry",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "Reactivity Series & Ionic Lattice Lab",
    "experienceSummary": "Explore displacement battles along the reactivity series, ionic electron-transfer bonding, and thermite reduction.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 33,
      "y": 32
    }
  },
  {
    "id": 4,
    "slug": "ch04-carbon-compounds",
    "title": "Carbon and its Compounds",
    "unitId": "chemistry",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "2D Hydrocarbon & Functional Group Builder",
    "experienceSummary": "Explore catenation, homologous series, esterification, hydrogenation, and micelle soap cleansing action.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 18,
      "y": 38
    }
  },
  {
    "id": 5,
    "slug": "ch05-life-processes",
    "title": "Life Processes",
    "unitId": "biology",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "Double Circulation & Nephron Flow",
    "experienceSummary": "Trace autotrophic photosynthesis, human digestive enzymes, aerobic vs. anaerobic respiration, and kidney filtration.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 39,
      "y": 12
    }
  },
  {
    "id": 6,
    "slug": "ch06-control-coordination",
    "title": "Control and Coordination",
    "unitId": "biology",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "Reflex Arc & Auxin Tropism Explorer",
    "experienceSummary": "Trace synaptic neural impulses, forebrain/midbrain/hindbrain roles, plant tropisms, and endocrine feedback.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 48,
      "y": 9
    }
  },
  {
    "id": 7,
    "slug": "ch07-organisms-reproduce",
    "title": "How do Organisms Reproduce?",
    "unitId": "biology",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "Botanical & Cellular Reproduction Atlas",
    "experienceSummary": "Compare binary fission, budding, fragmentation, spore formation, double fertilization in flowers, and human reproduction.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 56,
      "y": 11
    }
  },
  {
    "id": 8,
    "slug": "ch08-heredity",
    "title": "Heredity",
    "unitId": "biology",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "Mendel's Pea Garden & Genetics Studio",
    "experienceSummary": "Cross parent genotypes across 100 simulated pea plants to verify 3:1 monohybrid, 9:3:3:1 dihybrid, and 50% XX/XY inheritance.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 61,
      "y": 20
    }
  },
  {
    "id": 9,
    "slug": "ch09-light-reflection-refraction",
    "title": "Light — Reflection and Refraction",
    "unitId": "optics",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "Mirrors & Lenses Interactive Optical Bench",
    "experienceSummary": "Drag an object candle across concave/convex mirrors and lenses with live ray tracing and Cartesian telemetry.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 76,
      "y": 21
    }
  },
  {
    "id": 10,
    "slug": "ch10-human-eye",
    "title": "The Human Eye and the Colourful World",
    "unitId": "optics",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "Eye Accommodation & Prism Dispersion Lab",
    "experienceSummary": "Diagnose myopia/hypermetropia with corrective lenses, split white light into VIBGYOR, and inspect Tyndall scattering.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 84,
      "y": 38
    }
  },
  {
    "id": 11,
    "slug": "ch11-electricity",
    "title": "Electricity",
    "unitId": "electromagnetics",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "Series & Parallel Circuit Workbench",
    "experienceSummary": "Wire resistors in series or parallel, slide Voltage and Resistance, and inspect animated current flow and Joule heating.",
    "gameMode": "native",
    "slideCount": 3,
    "mapPos": {
      "x": 63,
      "y": 66
    }
  },
  {
    "id": 12,
    "slug": "ch12-magnetic-effects",
    "title": "Magnetic Effects of Electric Current",
    "unitId": "electromagnetics",
    "engine": "native",
    "hasNativeLab": true,
    "experienceTitle": "Compass, Solenoid & Domestic Wiring Lab",
    "experienceSummary": "Explore magnetic field lines, Right-Hand Thumb Rule, Fleming’s Left-Hand Rule, and domestic fuse/earthing safety.",
    "gameMode": "native",
    "slideCount": 4,
    "mapPos": {
      "x": 75,
      "y": 80
    }
  },
  {
    "id": 13,
    "slug": "ch13-our-environment",
    "title": "Our Environment",
    "unitId": "environment",
    "engine": "playground",
    "hasNativeLab": true,
    "experienceTitle": "Food Chain, 10% Pyramid & Ozone Builder",
    "experienceSummary": "Build interactive food chains, trace 10% trophic energy loss and DDT biomagnification, and simulate stratospheric ozone balance.",
    "gameMode": "iframe",
    "slideCount": 4,
    "mapPos": {
      "x": 30,
      "y": 82
    }
  }
];

export const CHAPTER_SUMMARY_BY_ID: Record<number, ChapterSummary> = CHAPTER_SUMMARIES.reduce(
  (acc, chapter) => {
    acc[chapter.id] = chapter;
    return acc;
  },
  {} as Record<number, ChapterSummary>,
);
