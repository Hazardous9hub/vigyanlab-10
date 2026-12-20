import { useCallback, useEffect, useState } from 'react';
import type { VigyanProgress } from '../types/vigyan';

const STORAGE_KEY = 'vigyanlab10_progress_v1';

const DEFAULT_PROGRESS: VigyanProgress = {
  xp: 0,
  completedChapters: [],
  visitedChapters: [],
  scores: {},
};

function readStoredProgress(): VigyanProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<VigyanProgress>;
    return {
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : 0,
      completedChapters: Array.isArray(parsed.completedChapters)
        ? parsed.completedChapters.filter((n): n is number => typeof n === 'number')
        : [],
      visitedChapters: Array.isArray(parsed.visitedChapters)
        ? parsed.visitedChapters.filter((n): n is number => typeof n === 'number')
        : [],
      scores:
        parsed.scores && typeof parsed.scores === 'object'
          ? (parsed.scores as Record<number, number>)
          : {},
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
      // Ignore storage quota errors in private browsing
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

  const awardXp = useCallback((chapterId: number, earnedXp: number, markComplete = true) => {
    const cleanXp = Math.max(0, Math.round(earnedXp));
    setProgress((prev) => {
      const prevBest = prev.scores[chapterId] ?? 0;
      const delta = Math.max(0, cleanXp - prevBest);
      const nextBest = Math.max(prevBest, cleanXp);
      const nextCompleted =
        markComplete && !prev.completedChapters.includes(chapterId)
          ? [...prev.completedChapters, chapterId]
          : prev.completedChapters;
      const nextVisited = prev.visitedChapters.includes(chapterId)
        ? prev.visitedChapters
        : [...prev.visitedChapters, chapterId];

      if (delta === 0 && nextCompleted === prev.completedChapters && nextVisited === prev.visitedChapters) {
        return prev;
      }

      return {
        xp: prev.xp + delta,
        completedChapters: nextCompleted,
        visitedChapters: nextVisited,
        scores: {
          ...prev.scores,
          [chapterId]: nextBest,
        },
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return { progress, markVisited, awardXp, resetProgress };
}
