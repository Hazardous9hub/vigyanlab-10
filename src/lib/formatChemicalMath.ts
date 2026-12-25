const FORMULA_MAP: Array<[RegExp, string]> = [
  [/\bFe2O3·xH2O\b/g, '$\\text{Fe}_2\\text{O}_3 \\cdot x\\text{H}_2\\text{O}$'],
  [/\bPb\(NO3\)2\b/g, '$\\text{Pb(NO}_3)_2$'],
  [/\bCa\(OH\)2\b/g, '$\\text{Ca(OH)}_2$'],
  [/\bMg\(OH\)2\b/g, '$\\text{Mg(OH)}_2$'],
  [/\bBa\(OH\)2\b/g, '$\\text{Ba(OH)}_2$'],
  [/\bFe\(OH\)3\b/g, '$\\text{Fe(OH)}_3$'],
  [/\bAl2\(SO4\)3\b/g, '$\\text{Al}_2(\\text{SO}_4)_3$'],
  [/\bCa\(HCO3\)2\b/g, '$\\text{Ca(HCO}_3)_2$'],
  [/\bK2Cr2O7\b/g, '$\\text{K}_2\\text{Cr}_2\\text{O}_7$'],
  [/\bKMnO4\b/g, '$\\text{KMnO}_4$'],
  [/\bFe2O3\b/g, '$\\text{Fe}_2\\text{O}_3$'],
  [/\bAl2O3\b/g, '$\\text{Al}_2\\text{O}_3$'],
  [/\bAl3O4\b/g, '$\\text{Al}_3\\text{O}_4$'],
  [/\bFe3O4\b/g, '$\\text{Fe}_3\\text{O}_4$'],
  [/\bH2SO4\b/g, '$\\text{H}_2\\text{SO}_4$'],
  [/\bHNO3\b/g, '$\\text{HNO}_3$'],
  [/\bH2CO3\b/g, '$\\text{H}_2\\text{CO}_3$'],
  [/\bCH3COOH\b/g, '$\\text{CH}_3\\text{COOH}$'],
  [/\bCH3COONa\b/g, '$\\text{CH}_3\\text{COONa}$'],
  [/\bCH3OH\b/g, '$\\text{CH}_3\\text{OH}$'],
  [/\bCH3Cl\b/g, '$\\text{CH}_3\\text{Cl}$'],
  [/\bC2H5OH\b/g, '$\\text{C}_2\\text{H}_5\\text{OH}$'],
  [/\bC6H12O6\b/g, '$\\text{C}_6\\text{H}_{12}\\text{O}_6$'],
  [/\bC4H10\b/g, '$\\text{C}_4\\text{H}_{10}$'],
  [/\bC4H8\b/g, '$\\text{C}_4\\text{H}_8$'],
  [/\bC3H8\b/g, '$\\text{C}_3\\text{H}_8$'],
  [/\bC3H6\b/g, '$\\text{C}_3\\text{H}_6$'],
  [/\bC2H6\b/g, '$\\text{C}_2\\text{H}_6$'],
  [/\bC2H4\b/g, '$\\text{C}_2\\text{H}_4$'],
  [/\bNa2CO3\b/g, '$\\text{Na}_2\\text{CO}_3$'],
  [/\bNaHCO3\b/g, '$\\text{NaHCO}_3$'],
  [/\bNa2SO4\b/g, '$\\text{Na}_2\\text{SO}_4$'],
  [/\bCaCO3\b/g, '$\\text{CaCO}_3$'],
  [/\bCaOCl2\b/g, '$\\text{CaOCl}_2$'],
  [/\bCaSO4\b/g, '$\\text{CaSO}_4$'],
  [/\bCuSO4\b/g, '$\\text{CuSO}_4$'],
  [/\bFeSO4\b/g, '$\\text{FeSO}_4$'],
  [/\bZnSO4\b/g, '$\\text{ZnSO}_4$'],
  [/\bBaSO4\b/g, '$\\text{BaSO}_4$'],
  [/\bBaCl2\b/g, '$\\text{BaCl}_2$'],
  [/\bAgNO3\b/g, '$\\text{AgNO}_3$'],
  [/\bKNO3\b/g, '$\\text{KNO}_3$'],
  [/\bPbI2\b/g, '$\\text{PbI}_2$'],
  [/\bCuCl2\b/g, '$\\text{CuCl}_2$'],
  [/\bMgCl2\b/g, '$\\text{MgCl}_2$'],
  [/\bZnCl2\b/g, '$\\text{ZnCl}_2$'],
  [/\bCaCl2\b/g, '$\\text{CaCl}_2$'],
  [/\bMgO2\b/g, '$\\text{MgO}_2$'],
  [/\bMnO2\b/g, '$\\text{MnO}_2$'],
  [/\bNH4OH\b/g, '$\\text{NH}_4\\text{OH}$'],
  [/\bNH4Cl\b/g, '$\\text{NH}_4\\text{Cl}$'],
  [/\bNaAlO2\b/g, '$\\text{NaAlO}_2$'],
  [/\bNH3\b/g, '$\\text{NH}_3$'],
  [/\bNO2\b/g, '$\\text{NO}_2$'],
  [/\bSO2\b/g, '$\\text{SO}_2$'],
  [/\bSO3\b/g, '$\\text{SO}_3$'],
  [/\bCO2\b/g, '$\\text{CO}_2$'],
  [/\bH2O\b/g, '$\\text{H}_2\\text{O}$'],
  [/\bH2\b/g, '$\\text{H}_2$'],
  [/\bO2\b/g, '$\\text{O}_2$'],
  [/\bO3\b/g, '$\\text{O}_3$'],
  [/\bN2\b/g, '$\\text{N}_2$'],
  [/\bCl2\b/g, '$\\text{Cl}_2$'],
  [/\bCH4\b/g, '$\\text{CH}_4$'],
  [/\bH3O\+/g, '$\\text{H}_3\\text{O}^+$'],
];

const PUA_FALLBACK_MAP: Record<string, string> = {
  '\uf057': 'Ω',
  '\uf0b4': '×',
  '\uf0d7': '.',
  '\uf070': 'π',
  '\uf0b7': '•',
  '\uf0e0': '→',
  '\uf0ae': '→',
  '\uf06d': 'μ',
  '\uf064': 'δ',
  '\uf0b5': '∝',
  '\uf046': '▸',
  '\uf0ec': '•',
};

/** Single root-cause sanitizer: strips stray PDF PUA/tofu glyphs and normalizes math-italics. */
export function sanitizeSciText(input: string): string {
  if (!input) return input;
  let out = input.normalize('NFKC');
  for (const [k, v] of Object.entries(PUA_FALLBACK_MAP)) {
    if (out.includes(k)) out = out.replaceAll(k, v);
  }
  return out.replace(/[\uE000-\uF8FF\uFFFD]/g, '').replace(/[\u{F0000}-\u{10FFFF}]/gu, '');
}

/** Converts plain extracted PDF chemical formulas into inline KaTeX tokens for RichTextWithMath. */
export function formatChemicalText(input: string): string {
  if (!input) return input;
  let out = sanitizeSciText(input);
  if (out.includes('$')) return out;
  for (const [pattern, replacement] of FORMULA_MAP) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

/** Converts a raw extracted equation string like "Pb(NO3)2(aq) + 2KI(aq) → PbI2(s) + 2KNO3(aq)" into clean LaTeX. */
export function rawEquationToLatex(raw: string): string {
  return raw
    .replace(/→/g, ' \\rightarrow ')
    .replace(/↓/g, ' \\downarrow ')
    .replace(/↑/g, ' \\uparrow ')
    .replace(/Δ/g, ' \\Delta ')
    .replace(/([A-Za-z)\]])(\d+)/g, '$1_{$2}')
    .replace(/\(([a-z]+)\)/g, '\\text{($1)}');
}

/** Generates a concise non-spoiler NCERT-aligned hint for a PYQ based on chapter & question text. */
export function buildNonSpoilerHint(chapterId: number, question: string): string {
  const q = question.toLowerCase();
  if (q.includes('equation') || q.includes('balanced')) {
    return 'Start by writing the formulas of all reactants and products with state symbols (s), (l), (g), or (aq), then balance atoms element by element.';
  }
  if (q.includes('assertion') && q.includes('reason')) {
    return 'Test Assertion (A) independently as True/False first, then test Reason (R), and finally check whether R explains the cause of A.';
  }
  if (q.includes('diagram') || q.includes('label') || q.includes('draw')) {
    return 'Sketch cleanly with a pencil, use straight leader lines pointing to the exact structure, and check the chapter Experiments tab for labelled diagrams.';
  }
  if (q.includes('focal') || q.includes('mirror') || q.includes('lens') || q.includes('image')) {
    return 'Apply the New Cartesian Sign Convention first (u is always negative; concave mirror/lens has negative f, convex has positive f).';
  }
  if (q.includes('current') || q.includes('resistor') || q.includes('ohm') || q.includes('power') || q.includes('voltage')) {
    return 'List given quantities (V, I, R, t) in SI units first, check series vs parallel equivalent resistance, then select V = IR, P = VI, or H = I²Rt.';
  }
  if (q.includes('ph') || q.includes('acid') || q.includes('base') || q.includes('salt')) {
    return 'Compare ion concentrations (H⁺/H₃O⁺ vs OH⁻) and recall indicator colours (litmus, phenolphthalein, methyl orange) on the 0–14 pH scale.';
  }
  if (q.includes('mendel') || q.includes('cross') || q.includes('trait') || q.includes('f1') || q.includes('f2')) {
    return 'Write parent genotypes first, list distinct gametes, then build a quick Punnett square to read exact phenotypic and genotypic ratios.';
  }
  if (q.includes('food chain') || q.includes('trophic') || q.includes('ozone') || q.includes('energy')) {
    return 'Remember the 10% energy transfer law across trophic levels and unidirectional energy flow from producers upward.';
  }
  const defaults: Record<number, string> = {
    1: 'Identify the reaction type (combination, decomposition, displacement, double displacement, or redox) and watch for colour/gas/ppt clues.',
    2: 'Recall the properties of acids, bases, salts, water of crystallisation, and pH roles in everyday life.',
    3: 'Check metal position in the reactivity series and whether oxidation/reduction/roasting/calcination applies.',
    4: 'Check carbon valency (4), homologous series formula, functional group suffix, or cleansing micelle action.',
    5: 'Connect the organ structure directly to its enzyme, vascular chamber, or filtration/transport process.',
    6: 'Distinguish fast electrical nerve impulses (reflex arc/synapse) from slower chemical hormone coordination.',
    7: 'Identify whether the organism uses asexual fission/budding/vegetative propagation or sexual fertilisation.',
    8: 'Apply Mendel’s dominance and segregation laws — focus strictly on heredity (Evolution is excluded in 2026–27).',
    9: 'Check object position relative to F and 2F/C before choosing the mirror/lens ray rule or Snell’s law.',
    10: 'Relate defect/phenomenon to eye lens curvature, prism dispersion order (VIBGYOR), or atmospheric refraction.',
    11: 'Write formulas clearly with SI units (A, V, Ω, W, J, kWh) and show each substitution step.',
    12: 'Use Right-Hand Thumb Rule for wire/solenoid field direction or Fleming’s Left-Hand Rule for force.',
    13: 'Distinguish biodegradable vs non-biodegradable waste, biomagnification, and UV-ozone balance.',
  };
  return defaults[chapterId] ?? 'Break the question into definition, key scientific law or formula, and one clear NCERT example.';
}
