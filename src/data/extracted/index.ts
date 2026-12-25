import type {
  CompetitiveMcqItem,
  ExtractedChapterPayload,
  SamplePaperPyqItem,
} from '../../types/vigyan';

const NOTE_LOADERS: Record<number, () => Promise<{ default: ExtractedChapterPayload }>> = {
  1: () => import('./notes/ch01.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  2: () => import('./notes/ch02.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  3: () => import('./notes/ch03.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  4: () => import('./notes/ch04.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  5: () => import('./notes/ch05.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  6: () => import('./notes/ch06.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  7: () => import('./notes/ch07.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  8: () => import('./notes/ch08.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  9: () => import('./notes/ch09.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  10: () => import('./notes/ch10.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  11: () => import('./notes/ch11.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  12: () => import('./notes/ch12.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
  13: () => import('./notes/ch13.json') as unknown as Promise<{ default: ExtractedChapterPayload }>,
};

const noteCache = new Map<number, ExtractedChapterPayload>();
let pyqCache: SamplePaperPyqItem[] | null = null;
let mcqCache: CompetitiveMcqItem[] | null = null;

export async function loadExtractedNotes(chapterId: number): Promise<ExtractedChapterPayload> {
  const cached = noteCache.get(chapterId);
  if (cached) return cached;
  const loader = NOTE_LOADERS[chapterId] ?? NOTE_LOADERS[1];
  const mod = await loader();
  noteCache.set(chapterId, mod.default);
  return mod.default;
}

export async function loadSamplePyqs(): Promise<SamplePaperPyqItem[]> {
  if (pyqCache) return pyqCache;
  const mod = (await import('./pyqs.json')) as unknown as { default: SamplePaperPyqItem[] };
  pyqCache = mod.default;
  return pyqCache;
}

export async function loadSampleMcqs(): Promise<CompetitiveMcqItem[]> {
  if (mcqCache) return mcqCache;
  const mod = (await import('./raw_mcqs.json')) as unknown as { default: CompetitiveMcqItem[] };
  mcqCache = mod.default;
  return mcqCache;
}
