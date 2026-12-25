"""OCR the 9 scanned image-only CBSE board papers (31-4-1..31-6-3) using
pypdfium2 (page rendering) + built-in Windows.Media.Ocr (zero external installs),
then merge & deduplicate results directly into src/data/extracted/{raw_mcqs,pyqs}.json.

Usage:
    python scripts/ocr_scanned_papers.py --probe
    python scripts/ocr_scanned_papers.py
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

import pypdfium2 as pdfium

# Reuse parser & deduper directly from extract_papers.py (ponytail: single source of truth)
sys.path.insert(0, str(Path(__file__).resolve().parent))
import extract_papers as ep  # noqa: E402

PAPERS_ROOT = ep.PAPERS_ROOT
OUT_DIR = ep.OUT_DIR
WIN_OCR_PS1 = Path(__file__).resolve().parent / "win_ocr.ps1"

SCANNED_FILES = [
    "31-4-1_Science.pdf",
    "31-4-2_Science.pdf",
    "31-4-3_Science.pdf",
    "31-5-1_Science.pdf",
    "31-5-2_Science.pdf",
    "31-5-3_Science.pdf",
    "31-6-1_Science.pdf",
    "31-6-2_Science.pdf",
    "31-6-3_Science.pdf",
]


def render_pages(pdf_path: Path, page_indices: list[int], out_dir: Path, scale: float = 1.65) -> None:
    doc = pdfium.PdfDocument(str(pdf_path))
    n = len(doc)
    for idx in page_indices:
        if idx >= n:
            continue
        page = doc[idx]
        pil_img = page.render(scale=scale).to_pil()
        # Grayscale reduces disk size & improves OCR contrast
        pil_img = pil_img.convert("L")
        pil_img.save(out_dir / f"p{idx + 1:03d}.png")
    doc.close()


def run_win_ocr(img_dir: Path, out_json: Path) -> dict[str, str]:
    cmd = [
        "powershell",
        "-NoProfile",
        "-ExecutionPolicy",
        "Bypass",
        "-File",
        str(WIN_OCR_PS1),
        "-ImageDir",
        str(img_dir),
        "-OutJson",
        str(out_json),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0:
        raise RuntimeError(f"win_ocr.ps1 failed ({res.returncode}): {res.stderr}\n{res.stdout}")
    return json.loads(out_json.read_text(encoding="utf-8-sig"))


def filter_english_ocr_pages(page_texts: dict[str, str]) -> str:
    """Keep only English pages (score by common English science/exam words vs noise)."""
    eng_markers = re.compile(
        r"\b(?:the|and|which|following|question|section|marks|given|write|explain|solution|reaction|state|answer|name|figure|choose|correct|option|assertion|reason|below|from|with|when)\b",
        re.I,
    )
    parts: list[str] = []
    for key in sorted(page_texts.keys()):
        txt = page_texts[key] or ""
        if len(eng_markers.findall(txt)) < 12:
            continue  # Skip Hindi or blank cover pages
        cleaned_lines: list[str] = []
        skip_vi = False
        for ln in txt.splitlines():
            s = re.sub(r"\s+", " ", ln).strip()
            if not s:
                continue
            if any(p.search(s) for p in ep.NOISE_LINE_RE):
                continue
            if re.search(r"For\s+visually\s+impaired", s, re.I):
                skip_vi = True
                continue
            if skip_vi:
                if re.match(r"^\d{1,2}\.\s+[A-Z]|^SECTION\s", s):
                    skip_vi = False
                else:
                    continue
            cleaned_lines.append(s)
        parts.append("\n".join(cleaned_lines))
    return "\n".join(parts)


def probe() -> int:
    tmp = Path(tempfile.mkdtemp(prefix="vigyan_ocr_probe_"))
    try:
        for sample in ["31-4-1_Science.pdf", "31-5-1_Science.pdf", "31-6-1_Science.pdf"]:
            sub = tmp / sample.replace(".pdf", "")
            sub.mkdir(parents=True, exist_ok=True)
            render_pages(PAPERS_ROOT / sample, [0, 1, 2, 3, 4], sub, scale=1.5)
            out_json = sub / "ocr.json"
            data = run_win_ocr(sub, out_json)
            print(f"\n=== PROBE {sample} ===")
            for k, v in data.items():
                eng_hits = len(re.findall(r"\b(?:the|and|which|question|section|marks|given|write)\b", v, re.I))
                print(f"  {k}: {len(v):4d} chars | eng_hits={eng_hits:2d} | {v[:110].replace(chr(10), ' ')}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return 0


def run_all() -> int:
    tmp = Path(tempfile.mkdtemp(prefix="vigyan_ocr_all_"))
    ocr_cache_dir = OUT_DIR / "_ocr_cache"
    ocr_cache_dir.mkdir(parents=True, exist_ok=True)

    # Start with existing text-extracted papers so we never lose data
    existing_mcqs_path = OUT_DIR / "raw_mcqs.json"
    existing_pyqs_path = OUT_DIR / "pyqs.json"
    all_mcqs: list[dict[str, Any]] = (
        json.loads(existing_mcqs_path.read_text(encoding="utf-8")) if existing_mcqs_path.exists() else []
    )
    all_pyqs: list[dict[str, Any]] = (
        json.loads(existing_pyqs_path.read_text(encoding="utf-8")) if existing_pyqs_path.exists() else []
    )
    before_m, before_p = len(all_mcqs), len(all_pyqs)

    try:
        for fn in SCANNED_FILES:
            pdf_path = PAPERS_ROOT / fn
            if not pdf_path.exists():
                print(f"[SKIP] Missing {fn}")
                continue
            cache_file = ocr_cache_dir / f"{pdf_path.stem}.json"
            if cache_file.exists():
                page_texts = json.loads(cache_file.read_text(encoding="utf-8"))
            else:
                doc = pdfium.PdfDocument(str(pdf_path))
                n_pages = len(doc)
                doc.close()
                # CBSE bilingual scanned papers place English on odd 1-based pages (indices 2,4,6,... -> 0-based even!)
                # Start at index 2 (page 3) skipping bilingual instruction cover pages
                eng_indices = list(range(2, n_pages, 2))
                sub = tmp / pdf_path.stem
                sub.mkdir(parents=True, exist_ok=True)
                render_pages(pdf_path, eng_indices, sub, scale=1.8)
                page_texts = run_win_ocr(sub, sub / "ocr.json")
                cache_file.write_text(json.dumps(page_texts, ensure_ascii=False, indent=2), encoding="utf-8")
                shutil.rmtree(sub, ignore_errors=True)

            eng_text = filter_english_ocr_pages(page_texts)
            code, year = ep.paper_label(fn)
            mcqs, pyqs = ep.parse_questions(eng_text, code, year)
            # Tag OCR source cleanly
            all_mcqs.extend(mcqs)
            all_pyqs.extend(pyqs)
            print(f"[OCR] {fn:22s} ({code:12s}) | {len(page_texts):2d} pages | {len(mcqs):2d} MCQs | {len(pyqs):2d} PYQs")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    uniq_mcqs = ep.dedupe_by_text(all_mcqs)
    uniq_pyqs = ep.dedupe_by_text(all_pyqs)

    mark_counts: dict[int, int] = {}
    for q in uniq_pyqs:
        mark_counts[q["marks"]] = mark_counts.get(q["marks"], 0) + 1

    existing_mcqs_path.write_text(json.dumps(uniq_mcqs, ensure_ascii=False, indent=2), encoding="utf-8")
    existing_pyqs_path.write_text(json.dumps(uniq_pyqs, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"\n=== MERGED TOTALS ===")
    print(f"MCQs: {before_m} -> {len(uniq_mcqs)} (+{len(uniq_mcqs) - before_m} new unique from scanned papers!)")
    print(f"PYQs: {before_p} -> {len(uniq_pyqs)} (+{len(uniq_pyqs) - before_p} new unique from scanned papers!)")
    print(f"PYQs by marks: {dict(sorted(mark_counts.items()))}")
    return 0


if __name__ == "__main__":
    if "--probe" in sys.argv:
        raise SystemExit(probe())
    raise SystemExit(run_all())
