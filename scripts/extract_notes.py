"""Extract clean, watermark-free sequential chapter notes and Aim/Obs/Conc
experiments from the 14 NCERT Class 10 Science PDFs into src/data/extracted/notes/.

Usage:
    python scripts/extract_notes.py
    python scripts/extract_notes.py --verify
"""
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path
from typing import Any

import pypdf

PDF_ROOT = Path(r"d:\all of this belongs me.... POOOJAAAAAA\HHW\10th chapters notes")
OUT_DIR = Path(__file__).resolve().parent.parent / "src" / "data" / "extracted" / "notes"

CHAPTER_FILES: list[tuple[int, list[str]]] = [
    (1, ["chap 1 chemical equations and reactionbs.pdf"]),
    (2, ["chapter 2 acid bases and salts.pdf"]),
    (3, ["chapter 3 metals and non metals.pdf"]),
    (4, ["chapter 4 carbon and its componds.pdf"]),
    (5, ["chapter 5 life process.pdf"]),
    (6, ["chapter 6 control and coordination.pdf"]),
    (7, ["chapter 7 how do organisms reproduce.pdf"]),
    (8, ["chapter 8 heridity.pdf"]),
    (9, ["chapter 9 reflection .pdf", "chapter 9 refraction.pdf"]),
    (10, ["chapter 10 human eye and colourful world.pdf"]),
    (11, ["chapter 11 electricity.pdf"]),
    (12, ["chapter 12 magentic effect.pdf"]),
    (13, ["chapter 13 our environment.pdf"]),
]

# Watermark / running header / footer scrub patterns
DROP_LINE_PATTERNS = [
    re.compile(r"Publishing\\PNCF", re.I),
    re.compile(r"LIVE\s+Module", re.I),
    re.compile(r"NCERT\s+Basics\s*:\s*Class\s*10", re.I),
    re.compile(r"^\s*\[\s*\d+\s*\]\s*$"),
    re.compile(r"^\s*\d+\s*$"),
    re.compile(r"^\s*(?:Physics|Chemistry|Biology|Science|Class\s*X|Class\s*10|CBSE)\s*$", re.I),
    re.compile(r"\b(?:allen|pncf|physics\s*wallah|byju'?s?|vedantu|toppr|doubtnut|learncbse|mycbseguide|selfstudys|tiwari\s*academy|aglasem|edurev|magnet\s*brains)\b", re.I),
    re.compile(r"https?://\S+|www\.\S+", re.I),
    re.compile(r"^\s*Check\s+your\s+(?:concepts|answers)\b", re.I),
    re.compile(r"^\s*MEMORY\s+MAP\s*$", re.I),
    re.compile(r"^\s*Active\s+(?:physics|chemistry|biology)\s*\d*\s*$", re.I),
    re.compile(r"^\s*[\uf020\uf0b7\uf0d8\u2022\u2605\u261e\u261b\s\-–—]+$"),
]

# CBSE 2026-27 excluded topics per AGENTS.md
CBSE_EXCLUDE_BY_CHAPTER: dict[int, list[re.Pattern[str]]] = {
    8: [
        re.compile(r"\b(?:evolution|darwin|lamarck|speciation|fossil|homologous\s+organ|analogous\s+organ|natural\s+selection|genetic\s+drift|acquired\s+traits?\s+and\s+inherited|tracing\s+evolutionary)\b", re.I),
    ],
    10: [
        re.compile(r"\b(?:sun\s+appears\s+red(?:dish)?|red(?:dish)?\s+(?:colour|appearance)\s+of\s+the\s+sun|sunrise\s+and\s+sunset|colour\s+of\s+(?:the\s+)?sun\s+at\s+sunrise)\b", re.I),
    ],
    12: [
        re.compile(r"\b(?:electric\s+motor|electromagnetic\s+induction|electric\s+generator|fleming'?s?\s+right[\s-]hand\s+rule|faraday'?s?\s+law\s+of\s+induction|induced\s+current|ac\s+generator|dc\s+generator|commutator|split[\s-]ring)\b", re.I),
    ],
}

WATERMARK_ASSERT_TOKENS = re.compile(
    r"(?:pncf|publishing\\|live\s+module|physics\s*wallah|allen\s+career|vedantu|byju|toppr|doubtnut|learncbse|mycbseguide)",
    re.I,
)

DOODLE_BY_CHAPTER: dict[int, str] = {
    1: "flask",
    2: "flask",
    3: "atom",
    4: "atom",
    5: "leaf",
    6: "spark",
    7: "leaf",
    8: "dna",
    9: "prism",
    10: "prism",
    11: "bulb",
    12: "magnet",
    13: "globe",
}

HEADING_RE = re.compile(r"^\s*(?:(\d{1,2})\.\s+([A-Z][^\n]{2,88}))$")
SUBHEADING_RE = re.compile(r"^\s*(?:\((\d{1,2})\)\s+([A-Z][A-Za-z0-9 ,\-()'/&]{2,72}))\s*$")


def clean_line(raw: str) -> str:
    import unicodedata
    s = "".join(unicodedata.normalize("NFKC", c) if 0x1D400 <= ord(c) <= 0x1D7FF else c for c in raw)
    s = s.replace("\x00", "").replace("\uf020", " ").replace("\uf0b7", "•").replace("\uf0d8", "▸")
    s = s.replace("\uf0ec", "•").replace("\uf046", "▸").replace("\uf0b5", "∝").replace("\uf06d", "μ")
    s = s.replace("\uf064", "δ").replace("\uf057", "Ω").replace("\uf0b4", "×").replace("\uf070", "π")
    s = s.replace("\uf0e0", "→").replace("\uf0ae", "→").replace("\uf0d7", ".")
    s = s.replace("⎯→", "→").replace("→", "→").replace("→", " → ")
    s = s.replace("★", "").replace("☞", "").replace("", " ")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def should_drop_line(line: str, chapter_id: int) -> bool:
    if not line or len(line) < 2:
        return True
    for pat in DROP_LINE_PATTERNS:
        if pat.search(line):
            return True
    return False


def is_excluded_by_syllabus(text: str, chapter_id: int) -> bool:
    pats = CBSE_EXCLUDE_BY_CHAPTER.get(chapter_id, [])
    return any(p.search(text) for p in pats)


def extract_pdf_lines(pdf_path: Path, chapter_id: int) -> list[str]:
    reader = pypdf.PdfReader(str(pdf_path))
    lines: list[str] = []
    for page in reader.pages:
        raw = page.extract_text() or ""
        for raw_line in raw.splitlines():
            line = clean_line(raw_line)
            if should_drop_line(line, chapter_id):
                continue
            lines.append(line)
    return lines


def extract_experiments_from_lines(lines: list[str], chapter_id: int) -> list[dict[str, Any]]:
    """Extract structured Aim / Materials / Method / Observation / Conclusion blocks."""
    text = "\n".join(lines)
    chunks = re.split(r"(?m)^Aim\s*:?\s*", text)
    experiments: list[dict[str, Any]] = []
    if len(chunks) <= 1:
        return experiments

    for idx, chunk in enumerate(chunks[1:], start=1):
        # Cut off if a numbered major heading starts after Conclusion
        body = chunk
        m_end = re.search(r"(?m)^\d{1,2}\.\s+[A-Z]", body)
        if m_end and m_end.start() > 80:
            body = body[: m_end.start()]

        def grab(start_pat: str, end_pats: list[str]) -> str:
            m = re.search(start_pat, body, re.I | re.M)
            if not m:
                return ""
            after = body[m.end() :]
            cut = len(after)
            for ep in end_pats:
                em = re.search(ep, after, re.I | re.M)
                if em and em.start() < cut:
                    cut = em.start()
            return re.sub(r"\s+", " ", after[:cut]).strip()

        aim = grab(r"^", [r"^Materials?\s+required", r"^Method", r"^Procedure", r"^Observation", r"^Conclusion"])
        materials_raw = grab(r"^Materials?\s+required\s*:?", [r"^Method", r"^Procedure", r"^Observation", r"^Conclusion"])
        method_raw = grab(r"^(?:Method|Procedure)\s*:?", [r"^Observation", r"^Conclusion"])
        observation = grab(r"^Observation\s*:?", [r"^Conclusion"])
        conclusion_raw = grab(r"^Conclusion\s*:?", [r"^Note\s*:", r"^Check\s+your", r"^Example\s+\d", r"^Key\s+concepts"])

        # Strip leading colon/space if matched inline "Aim: ..."
        aim = re.sub(r"^[:\-–—\s]+", "", aim).strip()
        if len(aim) < 12 or is_excluded_by_syllabus(aim + " " + conclusion_raw, chapter_id):
            continue

        # Trim over-long trailing notes from conclusion
        conclusion = conclusion_raw[:480].strip()
        if not observation and not conclusion:
            continue

        # Split materials
        materials = [m.strip(" .") for m in re.split(r",| and ", materials_raw) if len(m.strip(" .")) > 1][:10]
        # Split steps by (i), (ii), (1), etc.
        step_parts = re.split(r"(?:\((?:i|ii|iii|iv|v|vi|1|2|3|4|5)\)|(?<!\w)\d\.)", method_raw)
        steps = [re.sub(r"\s+", " ", s).strip(" .") for s in step_parts if len(s.strip(" .")) > 8][:8]
        if not steps and method_raw:
            steps = [method_raw[:240].strip()]

        # Extract reaction line if present
        rxn_match = re.search(r"([A-Z][A-Za-z0-9()+\s·.,↓↑\-]{3,90}→[A-Za-z0-9()+\s·.,↓↑\-Δ]{3,110})", body)
        rxn_text = rxn_match.group(1).strip() if rxn_match else None

        # Detect gas/ppt/colour mentions
        combined = f"{observation} {conclusion}".lower()
        gas = None
        if "hydrogen" in combined and ("gas" in combined or "bubble" in combined or "pop" in combined):
            gas = "H2 gas (burns with a pop sound)"
        elif "carbon dioxide" in combined or "co2" in combined:
            gas = "CO2 gas (turns limewater milky)"
        elif "no2" in combined or "brown fumes" in combined or "nitrogen dioxide" in combined:
            gas = "NO2 gas (brown fumes)"
        elif "so2" in combined or "sulphur dioxide" in combined or "burning sulphur" in combined:
            gas = "SO2 / SO3 gas (smell of burning sulphur)"
        elif "oxygen" in combined and "gas" in combined:
            gas = "O2 gas"
        elif "chlorine" in combined and "gas" in combined:
            gas = "Cl2 gas"

        ppt = None
        if "yellow" in combined and ("precipitate" in combined or "ppt" in combined):
            ppt = "Yellow precipitate"
        elif "white" in combined and ("precipitate" in combined or "ppt" in combined):
            ppt = "White precipitate"
        elif "brown" in combined and ("precipitate" in combined or "ppt" in combined):
            ppt = "Brown precipitate"

        # Strip "Caution..." safety notes from title so titles stay crisp & complete
        title_base = re.split(r"\bCaution\b", aim, flags=re.I)[0].strip()
        if title_base.lower().startswith("to "):
            title_base = title_base[3:].strip()
        if not title_base:
            title_base = f"Activity {chapter_id}.{idx}"
        title_base = title_base[0].upper() + title_base[1:]
        title_base = title_base.rstrip(" .:,;-")
        # Truncate cleanly on word boundary if long
        if len(title_base) > 90:
            title = title_base[:90].rsplit(" ", 1)[0].rstrip(" .:,;-") + "…"
        else:
            title = title_base

        energy = "none"
        if "exothermic" in combined or "heat is released" in combined or "heat is evolved" in combined or "becomes warm" in combined or "becomes hot" in combined:
            energy = "exothermic"
        elif "endothermic" in combined or "heat is absorbed" in combined or "becomes cold" in combined:
            energy = "endothermic"

        experiments.append({
            "id": f"ch{chapter_id:02d}-pdf-exp-{idx}",
            "chapterId": chapter_id,
            "refLabel": f"Activity {chapter_id}.{idx}",
            "source": "pdf",
            "title": title,
            "aim": aim[:320],
            "materials": materials,
            "steps": steps,
            "equationRaw": rxn_text,
            "gasEvolved": gas,
            "precipitate": ppt,
            "energyChange": energy,
            "observation": observation[:420] if observation else conclusion[:240],
            "conclusion": conclusion[:420] if conclusion else observation[:240],
        })

    return experiments


def build_note_blocks(lines: list[str], chapter_id: int) -> list[dict[str, Any]]:
    """Group cleaned PDF lines into ordered, readable NoteBlock items."""
    blocks: list[dict[str, Any]] = []
    cur_heading = "Chapter Overview"
    cur_lines: list[str] = []
    in_excluded_section = False

    def flush() -> None:
        nonlocal cur_lines
        if in_excluded_section or not cur_lines:
            cur_lines = []
            return
        # Deduplicate exact lines and drop Aim/Materials fragments already inside experiments
        paragraphs: list[str] = []
        bullets: list[str] = []
        buf: list[str] = []

        def flush_buf() -> None:
            nonlocal buf
            if not buf:
                return
            joined = " ".join(buf).strip()
            buf = []
            if len(joined) < 18:
                return
            if is_excluded_by_syllabus(joined, chapter_id):
                return
            if joined not in paragraphs:
                paragraphs.append(joined)

        for ln in cur_lines:
            if re.match(r"^(?:Aim|Materials?\s+required|Method|Observation|Conclusion)\s*:?$", ln, re.I):
                flush_buf()
                continue
            if re.match(r"^(?:\([iIvVxX0-9a-z]\)|•|▸|-\s)", ln):
                flush_buf()
                item = re.sub(r"^(?:\([iIvVxX0-9a-z]\)|•|▸|-\s*)\s*", "", ln).strip()
                if len(item) >= 12 and not is_excluded_by_syllabus(item, chapter_id):
                    bullets.append(item[:320])
            else:
                buf.append(ln)
                # Break paragraphs smoothly
                if ln.endswith((".", ":", "?")) and sum(len(x) for x in buf) > 180:
                    flush_buf()
        flush_buf()

        # Trim verbose PDF blocks into crisp scannable chunks (keep top quality, no noise)
        paragraphs = paragraphs[:8]
        bullets = bullets[:10]
        if not paragraphs and not bullets:
            cur_lines = []
            return

        # Clean heading
        heading = re.sub(r"\s+", " ", cur_heading).strip(" .:-")
        if len(heading) > 84:
            heading = heading[:81].rstrip() + "…"

        blocks.append({
            "id": f"ch{chapter_id:02d}-n{len(blocks) + 1}",
            "order": len(blocks) + 1,
            "heading": heading,
            "paragraphs": paragraphs,
            "bullets": bullets,
            "doodleKey": DOODLE_BY_CHAPTER.get(chapter_id, "note"),
        })
        cur_lines = []

    UNNUMBERED_HEAD_RE = re.compile(r"^[A-Z][A-Za-z0-9 ,'\-/&()]{3,58}$")

    for ln in lines:
        m_head = HEADING_RE.match(ln)
        if m_head:
            title_cand = m_head.group(2).strip()
            # Filter false positives like "2.5 cm" or numeric sentences
            if not re.search(r"\b(?:cm|mm|kg|m/s|volt|ohm|watt)\b", title_cand.lower()) and len(title_cand.split()) <= 11:
                flush()
                cur_heading = title_cand
                in_excluded_section = is_excluded_by_syllabus(title_cand, chapter_id)
                continue
        # For concise summary PDFs (Ch. 3, 7, 8, 13), split cleanly on short title-case headings
        if (
            chapter_id in (3, 4, 5, 7, 8, 13)
            and UNNUMBERED_HEAD_RE.match(ln)
            and not ln.endswith((".", ",", ";", ":"))
            and 2 <= len(ln.split()) <= 7
            and sum(len(x) for x in cur_lines) > 260
            and not any(ch in ln for ch in ("→", "=", "+", "("))
        ):
            flush()
            cur_heading = ln.strip()
            in_excluded_section = is_excluded_by_syllabus(ln, chapter_id)
            continue
        cur_lines.append(ln)

    flush()
    # Cap ultra-long chapters cleanly while keeping full sequential coverage (max 14 blocks)
    return blocks[:14]


def run(verify_only: bool = False) -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    watermark_hits: list[str] = []
    syllabus_hits: list[str] = []
    total_blocks = 0
    total_exps = 0

    for ch_id, filenames in CHAPTER_FILES:
        all_lines: list[str] = []
        for fn in filenames:
            pdf_path = PDF_ROOT / fn
            if not pdf_path.exists():
                print(f"[WARN] Missing PDF: {pdf_path}")
                continue
            part_lines = extract_pdf_lines(pdf_path, ch_id)
            if ch_id == 9:
                label = "Reflection of Light" if "reflection" in fn.lower() else "Refraction of Light"
                all_lines.append(f"0. {label}")
            all_lines.extend(part_lines)

        exps = extract_experiments_from_lines(all_lines, ch_id)
        blocks = build_note_blocks(all_lines, ch_id)

        payload = {
            "chapterId": ch_id,
            "sourceFiles": filenames,
            "notes": blocks,
            "pdfExperiments": exps,
        }
        serialized = json.dumps(payload, ensure_ascii=False, indent=2)

        # Verify zero watermarks & zero excluded CBSE topics
        for wm in WATERMARK_ASSERT_TOKENS.findall(serialized):
            watermark_hits.append(f"Ch.{ch_id}: {wm}")
        for pat in CBSE_EXCLUDE_BY_CHAPTER.get(ch_id, []):
            for hit in pat.findall(serialized):
                syllabus_hits.append(f"Ch.{ch_id}: {hit}")

        if not verify_only:
            out_path = OUT_DIR / f"ch{ch_id:02d}.json"
            out_path.write_text(serialized, encoding="utf-8")

        total_blocks += len(blocks)
        total_exps += len(exps)
        print(f"Ch {ch_id:02d} | {len(blocks):2d} note blocks | {len(exps):2d} PDF Aim/Obs/Conc experiments | {len(serialized):6d} bytes")

    print(f"\nTOTAL: {total_blocks} sequential note blocks | {total_exps} PDF experiments")
    if watermark_hits:
        print(f"[FAIL] Watermark leaks: {watermark_hits[:10]}")
        return 1
    if syllabus_hits:
        print(f"[FAIL] CBSE 2026-27 excluded topic leaks: {syllabus_hits[:10]}")
        return 1
    print("[PASS] 0 watermark leaks | 0 CBSE 2026-27 excluded topic leaks")
    return 0


if __name__ == "__main__":
    raise SystemExit(run(verify_only="--verify" in sys.argv))
