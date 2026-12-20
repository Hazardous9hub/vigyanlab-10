import { useCallback, useEffect, useState } from 'react';
import type { VigyanProgress } from '../types/vigyan';

const STORAGE_KEY = 'vigyanlab10_progress_v1';

const DEFAULT_PROGRESS: VigyanProgress = {
  xp: 0,
  completedChapters: [],
  visitedChapters: [],
  slidesReadIds: [],
  checkpointsPassedIds: [],
  chapterBestScores: {},
};

interface LegacyProgressShape {
  xp?: unknown;
  completedChapters?: unknown;
  visitedChapters?: unknown;
  slidesReadIds?: unknown;
  checkpointsPassedIds?: unknown;
  chapterBestScores?: unknown;
  scores?: unknown;
}

function sanitizeNumberArray(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(value.filter((item): item is number => typeof item === 'number' && Number.isFinite(item))),
  );
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((item): item is string => typeof item === 'string')));
}

function sanitizeScoreMap(value: unknown): Record<number, number> {
  if (!value || typeof value !== 'object') return {};
  const result: Record<number, number> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const id = Number(k);
    if (Number.isInteger(id) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      result[id] = Math.round(v);
    }
  }
  return result;
}

function readStoredProgress(): VigyanProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as LegacyProgressShape;
    const bestScores = {
      ...sanitizeScoreMap(parsed.scores),
      ...sanitizeScoreMap(parsed.chapterBestScores),
    };

    return {
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) && parsed.xp >= 0 ? Math.round(parsed.xp) : 0,
      completedChapters: sanitizeNumberArray(parsed.completedChapters),
      visitedChapters: sanitizeNumberArray(parsed.visitedChapters),
      slidesReadIds: sanitizeStringArray(parsed.slidesReadIds),
      checkpointsPassedIds: sanitizeStringArray(parsed.checkpointsPassedIds),
      chapterBestScores: bestScores,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<VigyanProgress>(() => readStoredProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in restricted/private mode
    }
  }, [progress]);

  const markVisited = useCallback((chapterId: number) => {
    setProgress((prev) => {
      if (prev.visitedChapters.includes(chapterId)) return prev;
      return {
        ...prev,
        visitedChapters: [...prev.visitedChapters, chapterId],
      };
    });
  }, []);

  const markSlideRead = useCallback((slideId: string) => {
    setProgress((prev) => {
      if (prev.slidesReadIds.includes(slideId)) return prev;
      return {
        ...prev,
        slidesReadIds: [...prev.slidesReadIds, slideId],
      };
    });
  }, []);

  const awardCheckpointXp = useCallback((checkpointId: string, xpReward: number) => {
    const cleanReward = Math.max(0, Math.round(xpReward));
    setProgress((prev) => {
      if (prev.checkpointsPassedIds.includes(checkpointId)) return prev;
      return {
        ...prev,
        xp: prev.xp + cleanReward,
        checkpointsPassedIds: [...prev.checkpointsPassedIds, checkpointId],
      };
    });
  }, []);

  const awardChapterXp = useCallback((chapterId: number, score: number, markComplete = true) => {
    const cleanScore = Math.max(0, Math.round(score));
    setProgress((prev) => {
      const prevBest = prev.chapterBestScores[chapterId] ?? 0;
      const nextBest = Math.max(prevBest, cleanScore);
      const delta = nextBest - prevBest;
      const nextCompleted =
        markComplete && !prev.completedChapters.includes(chapterId)
          ? [...prev.completedChapters, chapterId]
          : prev.completedChapters;
      const nextVisited = prev.visitedChapters.includes(chapterId)
        ? prev.visitedChapters
        : [...prev.visitedChapters, chapterId];

      if (
        delta === 0 &&
        nextCompleted === prev.completedChapters &&
        nextVisited === prev.visitedChapters
      ) {
        return prev;
      }

      return {
        ...prev,
        xp: prev.xp + delta,
        completedChapters: nextCompleted,
        visitedChapters: nextVisited,
        chapterBestScores: {
          ...prev.chapterBestScores,
          [chapterId]: nextBest,
        },
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    markVisited,
    markSlideRead,
    awardCheckpointXp,
    awardChapterXp,
    resetProgress,
  };
}
