"""Extract clean English MCQs and mark-wise PYQs (1M, 2M, 3M, 4M Case, 5M)
from all text-extractable CBSE Sample & Board Question Papers.

Note: 9 scanned image-only board papers (31-4-1..31-6-3) have 0 extractable text
and are listed cleanly in the summary report as pending OCR.

Usage:
    python scripts/extract_papers.py
    python scripts/extract_papers.py --verify
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any

import pypdf

PAPERS_ROOT = Path(r"d:\all of this belongs me.... POOOJAAAAAA\HHW\10th chapters notes\sample paper")
OUT_DIR = Path(__file__).resolve().parent.parent / "src" / "data" / "extracted"

# Chapter classification keywords (weighted)
CHAPTER_KEYWORDS: dict[int, list[tuple[str, int]]] = {
    1: [("chemical equation", 5), ("balanced equation", 4), ("displacement", 3), ("decomposition", 4), ("oxidation", 4), ("reduction", 4), ("redox", 5), ("rancidity", 5), ("corrosion", 3), ("precipitate", 3), ("exothermic", 4), ("endothermic", 4), ("combination reaction", 5), ("ferrous sulphate", 5), ("lead nitrate", 4), ("silver chloride", 5), ("quicklime", 4)],
    2: [("acid", 3), ("base", 3), ("salt", 2), ("ph", 4), ("litmus", 5), ("phenolphthalein", 5), ("methyl orange", 5), ("neutralis", 4), ("baking soda", 5), ("washing soda", 5), ("bleaching powder", 5), ("plaster of paris", 5), ("chlor-alkali", 5), ("hydronium", 5), ("indicator", 4), ("sodium hydroxide", 3), ("tooth decay", 4), ("antacid", 5)],
    3: [("metal", 3), ("non-metal", 4), ("reactivity series", 5), ("thermit", 5), ("roasting", 5), ("calcination", 5), ("alloy", 5), ("amalgam", 5), ("malleable", 4), ("ductile", 4), ("electrolytic refining", 5), ("anode mud", 5), ("ionic bond", 4), ("ionic compound", 4), ("amphoteric", 5), ("ore", 4), ("mineral", 3), ("galvanis", 5), ("aqua regia", 5)],
    4: [("carbon", 3), ("covalent", 5), ("catenation", 5), ("tetravalen", 5), ("homologous", 5), ("alkane", 5), ("alkene", 5), ("alkyne", 5), ("ethanol", 5), ("ethanoic", 5), ("ester", 5), ("saponification", 5), ("soap", 4), ("detergent", 4), ("micelle", 5), ("hydrocarbon", 5), ("functional group", 5), ("isomer", 4), ("hydrogenation", 5), ("saturated", 3), ("unsaturated", 3)],
    5: [("photosynthesis", 5), ("chlorophyll", 4), ("stomata", 5), ("guard cell", 5), ("nutrition", 3), ("digestion", 4), ("amylase", 5), ("pepsin", 5), ("trypsin", 5), ("lipase", 5), ("bile", 5), ("villi", 5), ("respiration", 4), ("pyruvate", 5), ("atp", 4), ("alveoli", 5), ("haemoglobin", 4), ("heart", 4), ("ventricle", 5), ("atrium", 5), ("double circulation", 5), ("xylem", 5), ("phloem", 5), ("transpiration", 5), ("nephron", 5), ("kidney", 4), ("urine", 4), ("excretion", 4)],
    6: [("neuron", 5), ("synapse", 5), ("reflex arc", 5), ("reflex action", 5), ("spinal cord", 5), ("cerebrum", 5), ("cerebellum", 5), ("medulla", 5), ("brain", 4), ("auxin", 5), ("gibberellin", 5), ("cytokinin", 5), ("abscisic", 5), ("phototropism", 5), ("geotropism", 5), ("tropism", 4), ("insulin", 5), ("thyroxin", 5), ("adrenaline", 5), ("endocrine", 5), ("hormone", 4), ("pituitary", 5), ("goitre", 5), ("diabetes", 4)],
    7: [("reproduction", 4), ("binary fission", 5), ("budding", 5), ("fragmentation", 5), ("regeneration", 5), ("spore", 4), ("vegetative propagation", 5), ("bryophyllum", 5), ("pollination", 5), ("stigma", 5), ("anther", 5), ("ovule", 5), ("pollen", 5), ("fertilisation", 4), ("zygote", 4), ("embryo", 4), ("placenta", 5), ("menstruation", 5), ("contracept", 5), ("std", 4), ("planaria", 5), ("hydra", 4), ("rhizopus", 5)],
    8: [("mendel", 5), ("heredity", 5), ("trait", 4), ("allele", 5), ("dominant", 4), ("recessive", 4), ("genotype", 5), ("phenotype", 5), ("monohybrid", 5), ("dihybrid", 5), ("f1", 4), ("f2", 4), ("gene", 4), ("chromosome", 4), ("sex determination", 5), ("xx", 4), ("xy", 4), ("pea plant", 5)],
    9: [("mirror", 5), ("lens", 4), ("concave", 4), ("convex", 4), ("focal length", 5), ("refractive index", 5), ("refraction", 5), ("reflection", 4), ("snell", 5), ("magnification", 5), ("principal focus", 5), ("radius of curvature", 5), ("optical centre", 5), ("virtual image", 4), ("real image", 4), ("dioptre", 5), ("power of a lens", 5), ("glass slab", 5)],
    10: [("human eye", 5), ("myopia", 5), ("hypermetropia", 5), ("presbyopia", 5), ("cataract", 5), ("retina", 5), ("cornea", 5), ("iris", 4), ("pupil", 4), ("ciliary", 5), ("accommodation", 5), ("prism", 5), ("dispersion", 5), ("spectrum", 4), ("rainbow", 5), ("tyndall", 5), ("scattering", 5), ("twinkling", 5), ("atmospheric refraction", 5), ("vibgyor", 5)],
    11: [("ohm", 5), ("resistance", 4), ("resistivity", 5), ("resistor", 5), ("potential difference", 5), ("ammeter", 5), ("voltmeter", 5), ("series", 3), ("parallel", 3), ("joule", 5), ("electric power", 5), ("kilowatt", 5), ("kwh", 5), ("filament", 4), ("tungsten", 4), ("fuse", 4), ("current", 3), ("coulomb", 4), ("ampere", 4)],
    12: [("magnetic", 5), ("solenoid", 5), ("electromagnet", 5), ("right-hand thumb", 5), ("right hand thumb", 5), ("fleming", 5), ("compass", 5), ("field lines", 5), ("overloading", 5), ("short circuit", 5), ("earthing", 5), ("earth wire", 5), ("live wire", 5), ("neutral wire", 5), ("domestic", 4)],
    13: [("ecosystem", 5), ("food chain", 5), ("food web", 5), ("trophic", 5), ("10%", 4), ("producer", 4), ("decomposer", 5), ("biomagnification", 5), ("biological magnification", 5), ("ozone", 5), ("cfc", 5), ("biodegradable", 5), ("non-biodegradable", 5), ("uv radiation", 4)],
}

NOISE_LINE_RE = [
    re.compile(r"^\s*\*?\d+/\d+/\d+\*?", re.I),
    re.compile(r"\*ECNEICS\*", re.I),
    re.compile(r"\[\s*P\.?T\.?O\.?\s*\]", re.I),
    re.compile(r"^\s*#\s*$"),
    re.compile(r"There is no change in the Question Paper Design", re.I),
    re.compile(r"Please note that the assessment scheme", re.I),
    re.compile(r"Page\s+\d+\s+of\s+\d+", re.I),
]


def paper_label(filename: str) -> tuple[str, str]:
    low = filename.lower()
    if "sqp1" in low:
        return "SQP 2026-27", "2026-27"
    if "sqp2" in low:
        return "SQP 2025-26", "2025-26"
    if "sqp3" in low:
        return "SQP 2024-25", "2024-25"
    if "sqp4" in low:
        return "SQP 2023-24", "2023-24"
    m = re.match(r"(31-\d-\d)", filename)
    if m:
        code = m.group(1).replace("-", "/")
        return f"Board {code}", "CBSE Board"
    return filename.replace(".pdf", ""), "CBSE"


def classify_chapter(text: str) -> int:
    low = text.lower()
    best_ch = 1
    best_score = 0
    for ch_id, kws in CHAPTER_KEYWORDS.items():
        score = sum(w for kw, w in kws if kw in low)
        if score > best_score:
            best_score = score
            best_ch = ch_id
    return best_ch


def is_excluded_syllabus(text: str) -> bool:
    return bool(
        re.search(
            r"\b(?:electric\s+motor|electromagnetic\s+induction|electric\s+generator|fleming'?s?\s+right[\s-]hand\s+rule|homologous\s+organ|analogous\s+organ|speciation|darwin'?s?\s+theory|sun\s+appears\s+red(?:dish)?\s+at\s+sunrise)\b",
            text,
            re.I,
        )
    )


def extract_english_text(pdf_path: Path) -> str:
    reader = pypdf.PdfReader(str(pdf_path))
    parts: list[str] = []
    for page in reader.pages:
        raw = page.extract_text() or ""
        if not raw.strip():
            continue
        dev_count = sum(1 for c in raw if "\u0900" <= c <= "\u097F")
        if dev_count / max(1, len(raw)) > 0.08:
            continue  # Skip Hindi page in bilingual board PDFs
        cleaned_lines: list[str] = []
        skip_vi = False
        for ln in raw.splitlines():
            import unicodedata
            s = "".join(unicodedata.normalize("NFKC", c) if 0x1D400 <= ord(c) <= 0x1D7FF else c for c in ln)
            for pua, rep in (("\uf057", "Ω"), ("\uf0b4", "×"), ("\uf0d7", "."), ("\uf070", "π"), ("\uf0b7", "•"), ("\uf0e0", "→"), ("\uf0ae", "→"), ("\uf06d", "μ"), ("\uf064", "δ"), ("\uf0b5", "∝")):
                s = s.replace(pua, rep)
            s = re.sub(r"[\uE000-\uF8FF\uFFFD\U000F0000-\U0010FFFF]", "", s)
            s = re.sub(r"\s+", " ", s).strip()
            if not s:
                continue
            if any(p.search(s) for p in NOISE_LINE_RE):
                continue
            if re.search(r"For\s+visually\s+impaired\s+students", s, re.I):
                skip_vi = True
                continue
            if skip_vi:
                # Resume on next numbered question
                if re.match(r"^\d{1,2}\.\s+[A-Z]|^SECTION\s", s):
                    skip_vi = False
                else:
                    continue
            cleaned_lines.append(s)
        parts.append("\n".join(cleaned_lines))
    return "\n".join(parts)


def parse_questions(text: str, paper_code: str, year: str) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Split English exam paper text into MCQ candidates and mark-wise PYQs."""
    # Find where actual Q1 starts (after General Instructions)
    m_start = re.search(r"(?m)^(?:Section\s*[–—-]?\s*A|SECTION\s*[-–]?\s*A|1\.?\s+[A-Z])", text)
    body = text[m_start.start() :] if m_start else text
    # Skip repeated "Section A" in General Instructions if followed soon by "General Instructions" or another Section A
    sec_a_matches = list(re.finditer(r"(?m)^(?:Section|SECTION)\s*[–—-]?\s*A\b", body))
    if len(sec_a_matches) >= 2 and sec_a_matches[1].start() > 150:
        body = body[sec_a_matches[0].start() :]

    is_new_sqp = "2026-27" in paper_code or "2025-26" in paper_code

    # Split into numbered top-level questions (1..39) — supports both "1. Text" and "1 Text" (SQP format)
    q_splits = re.split(r"(?m)^(?=(?:[1-9]|[123]\d)\.?\s+[A-Za-z\(\[])", body)
    mcqs: list[dict[str, Any]] = []
    pyqs: list[dict[str, Any]] = []

    for chunk in q_splits:
        m_num = re.match(r"^(\d{1,2})\.?\s+([\s\S]+)$", chunk.strip())
        if not m_num:
            continue
        qnum = int(m_num.group(1))
        if qnum < 1 or qnum > 39:
            continue
        qtext = m_num.group(2).strip()
        # Strip trailing SECTION headers accidentally caught
        qtext = re.split(r"(?m)^(?:SECTION|Section)\s*[–—-]?\s*[A-E]\b", qtext)[0].strip()
        if len(qtext) < 22 or is_excluded_syllabus(qtext):
            continue
        if qtext.lower().startswith(("mark ", "marks ", "page ", "general instructions", "the following questions")):
            continue

        # Detect trailing mark indicator like "1", "2", "3", "4", "5"
        marks: int | None = None
        if not is_new_sqp:
            if 1 <= qnum <= 20:
                marks = 1
            elif 21 <= qnum <= 26:
                marks = 2
            elif 27 <= qnum <= 33:
                marks = 3
            elif 34 <= qnum <= 36:
                marks = 5
            elif 37 <= qnum <= 39:
                marks = 4
        else:
            # 2025-26 / 2026-27 SQP format (Bio 1-16, Chem 17-29, Phy 30-39)
            m_tail = re.search(r"\n([12345])\s*$", qtext)
            if m_tail:
                marks = int(m_tail.group(1))
                qtext = qtext[: m_tail.start()].strip()
            elif qnum in (1, 2, 3, 4, 5, 6, 7, 8, 9, 17, 18, 19, 20, 21, 22, 23, 24, 30, 31, 32):
                marks = 1
            elif qnum in (15, 28, 38):
                marks = 4
            elif qnum in (16, 29, 39):
                marks = 5
            elif qnum in (13, 14, 26, 27, 35, 36, 37):
                marks = 3
            else:
                marks = 2

        if marks is None:
            marks = 2

        ch_id = classify_chapter(qtext)

        # Clean trailing standalone mark digits
        qclean = re.sub(r"\s+[12345]\s*$", "", qtext).strip()
        qclean = re.sub(r"\n+", " ", qclean)
        qclean = re.sub(r"\s+", " ", qclean)

        # Detect 4 options (A) ... (B) ... (C) ... (D) ... OR A. ... B. ... C. ... D. ... OR (a)...(d)...
        opt_match = re.search(
            r"^(.*?)\s*(?:\(A\)|\(a\)|A\.)\s+(.+?)\s*(?:\(B\)|\(b\)|B\.)\s+(.+?)\s*(?:\(C\)|\(c\)|C\.)\s+(.+?)\s*(?:\(D\)|\(d\)|D\.)\s+(.+)$",
            qclean,
        )
        if marks == 1 and opt_match and len(opt_match.group(1).strip()) >= 15:
            stem = opt_match.group(1).strip()
            opts = [opt_match.group(i).strip()[:220] for i in range(2, 6)]
            # Strip trailing junk after option D
            opts[3] = re.split(r"\s*[-–]{4,}\s*|\s+OR\s+", opts[3])[0].strip()
            qtype = "assertion-reason" if "assertion" in stem.lower() and "reason" in stem.lower() else "standard"
            if all(len(o) >= 1 for o in opts) and len(stem) <= 650:
                mcqs.append({
                    "id": f"mcq-{paper_code.replace(' ', '-').replace('/', '-')}-q{qnum}",
                    "chapterId": ch_id,
                    "paperCode": paper_code,
                    "questionType": qtype,
                    "question": stem,
                    "options": opts,
                })
                continue

        # Otherwise add to Questions-Only PYQ Bank
        if len(qclean) > 25 and len(qclean) < 1800:
            # Skip boilerplate Assertion-Reason instruction block
            if "question number" in qclean.lower() and "both (a) and (r) are true" in qclean.lower():
                continue
            pyqs.append({
                "id": f"pyq-{paper_code.replace(' ', '-').replace('/', '-')}-q{qnum}",
                "chapterId": ch_id,
                "paperCode": paper_code,
                "year": year,
                "marks": marks,
                "section": "Case-Based" if marks == 4 else f"{marks}-Mark",
                "question": qclean,
            })

    return mcqs, pyqs


def dedupe_by_text(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    seen: set[str] = set()
    out: list[dict[str, Any]] = []
    for item in items:
        norm = re.sub(r"[^a-z0-9]", "", item["question"].lower())[:120]
        h = hashlib.md5(norm.encode("utf-8")).hexdigest()
        if h in seen:
            continue
        seen.add(h)
        out.append(item)
    return out


def run(verify_only: bool = False) -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    all_mcqs: list[dict[str, Any]] = []
    all_pyqs: list[dict[str, Any]] = []
    scanned_skipped: list[str] = []

    for pdf_path in sorted(PAPERS_ROOT.glob("*.pdf")):
        eng = extract_english_text(pdf_path)
        if len(eng.strip()) < 500:
            scanned_skipped.append(pdf_path.name)
            continue
        code, year = paper_label(pdf_path.name)
        mcqs, pyqs = parse_questions(eng, code, year)
        all_mcqs.extend(mcqs)
        all_pyqs.extend(pyqs)
        print(f"{pdf_path.name:22s} ({code:14s}) | {len(mcqs):2d} MCQs | {len(pyqs):2d} PYQs")

    uniq_mcqs = dedupe_by_text(all_mcqs)
    uniq_pyqs = dedupe_by_text(all_pyqs)

    mark_counts: dict[int, int] = {}
    for q in uniq_pyqs:
        mark_counts[q["marks"]] = mark_counts.get(q["marks"], 0) + 1

    print(f"\nDEDUPED MCQs: {len(uniq_mcqs)} (from {len(all_mcqs)})")
    print(f"DEDUPED PYQs: {len(uniq_pyqs)} (from {len(all_pyqs)}) | by marks: {dict(sorted(mark_counts.items()))}")
    print(f"SCANNED (pending OCR, 0 text chars): {len(scanned_skipped)} files -> {scanned_skipped}")

    if not verify_only:
        (OUT_DIR / "raw_mcqs.json").write_text(json.dumps(uniq_mcqs, ensure_ascii=False, indent=2), encoding="utf-8")
        (OUT_DIR / "pyqs.json").write_text(json.dumps(uniq_pyqs, ensure_ascii=False, indent=2), encoding="utf-8")

    return 0 if len(uniq_pyqs) > 0 and len(uniq_mcqs) > 0 else 1


if __name__ == "__main__":
    raise SystemExit(run(verify_only="--verify" in sys.argv))
