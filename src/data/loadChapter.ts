import type { ChapterMeta } from '../types/vigyan';

const CHAPTER_LOADERS: Record<number, () => Promise<{ chapter: ChapterMeta }>> = {
  1: () => import('./chapters/ch01'),
  2: () => import('./chapters/ch02'),
  3: () => import('./chapters/ch03'),
  4: () => import('./chapters/ch04'),
  5: () => import('./chapters/ch05'),
  6: () => import('./chapters/ch06'),
  7: () => import('./chapters/ch07'),
  8: () => import('./chapters/ch08'),
  9: () => import('./chapters/ch09'),
  10: () => import('./chapters/ch10'),
  11: () => import('./chapters/ch11'),
  12: () => import('./chapters/ch12'),
  13: () => import('./chapters/ch13'),
};

const cache = new Map<number, ChapterMeta>();

export async function loadChapter(chapterId: number): Promise<ChapterMeta> {
  const cached = cache.get(chapterId);
  if (cached) return cached;

  const loader = CHAPTER_LOADERS[chapterId];
  if (!loader) {
    throw new Error(`Unknown CBSE Class 10 Science chapter: ${chapterId}`);
  }

  const mod = await loader();
  cache.set(chapterId, mod.chapter);
  return mod.chapter;
}
