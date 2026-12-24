import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  mergeVigyanProgress,
  normalizeEmail,
  normalizePhone,
} from '../src/lib/studentAuth.ts';

const ROOT = process.cwd();
const UNICODE_SUB_SUP_RE = /[\u2080-\u2089\u00B2\u00B3\u2070-\u2079]/;

// 1. Verify chaptersIndex.ts + chapters/ch01..ch13 exist and contain zero raw Unicode subscripts/superscripts
const indexPath = path.join(ROOT, 'src', 'data', 'chaptersIndex.ts');
assert.ok(fs.existsSync(indexPath), 'Missing src/data/chaptersIndex.ts');

const chaptersDir = path.join(ROOT, 'src', 'data', 'chapters');
assert.ok(fs.existsSync(chaptersDir), 'Missing src/data/chapters/ directory');

for (let id = 1; id <= 13; id += 1) {
  const slug = `ch${String(id).padStart(2, '0')}.ts`;
  const filePath = path.join(chaptersDir, slug);
  assert.ok(fs.existsSync(filePath), `Missing chapter data file ${slug}`);
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    !UNICODE_SUB_SUP_RE.test(content),
    `Found raw Unicode subscript/superscript in ${slug}`,
  );
}

// 2. Phone & email normalization
assert.equal(normalizePhone('+91 98765-43210'), '9876543210');
assert.equal(normalizePhone('09876543210'), '9876543210');
assert.equal(normalizePhone('12345'), null);
assert.equal(normalizeEmail(' Student@Example.COM '), 'student@example.com');
assert.equal(normalizeEmail('bad-email'), null);

// 3. Guest-to-remote progress merge
const merged = mergeVigyanProgress(
  {
    xp: 120,
    completedChapters: [1],
    visitedChapters: [1, 2],
    slidesReadIds: ['ch01-s1'],
    checkpointsPassedIds: ['slide:ch01-s1'],
    chapterBestScores: { 1: 90, 2: 40 },
  },
  {
    xp: 150,
    completedChapters: [2],
    visitedChapters: [2, 9],
    slidesReadIds: ['ch02-s1'],
    checkpointsPassedIds: ['ch02-v1'],
    chapterBestScores: { 1: 80, 2: 100 },
  },
);

assert.equal(merged.xp, 150);
assert.deepEqual(merged.completedChapters.sort((a, b) => a - b), [1, 2]);
assert.deepEqual(merged.visitedChapters.sort((a, b) => a - b), [1, 2, 9]);
assert.equal(merged.chapterBestScores[1], 90);
assert.equal(merged.chapterBestScores[2], 100);

// 4. Verify all 13 chapter crosswords have valid bounds and zero intersection letter collisions
for (let id = 1; id <= 13; id += 1) {
  const slug = `ch${String(id).padStart(2, '0')}.ts`;
  const mod = await import(`../src/data/chapters/${slug}`);
  const cw = mod.chapter?.games?.crossword;
  assert.ok(cw && cw.clues.length >= 3, `Missing crossword in ${slug}`);
  const grid = new Map();
  for (const clue of cw.clues) {
    const word = clue.answer.toUpperCase();
    for (let i = 0; i < word.length; i += 1) {
      const r = clue.direction === 'across' ? clue.row : clue.row + i;
      const c = clue.direction === 'across' ? clue.col + i : clue.col;
      assert.ok(r >= 0 && r < cw.rows && c >= 0 && c < cw.cols, `Out-of-bounds crossword cell in ${slug} (${r},${c})`);
      const key = `${r}-${c}`;
      if (grid.has(key)) {
        assert.equal(grid.get(key), word[i], `Crossword collision in ${slug} at (${r},${c}): ${grid.get(key)} vs ${word[i]}`);
      } else {
        grid.set(key, word[i]);
      }
    }
  }
}

console.log('verify-phase1: all KaTeX, split, auth, merge, and crossword checks passed.');
