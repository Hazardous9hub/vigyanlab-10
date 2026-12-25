import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_PROGRESS,
  mergeVigyanProgress,
  sanitizeProgressPayload,
} from '../lib/studentAuth';
import { supabase } from '../lib/supabase';
import type { ActivityAttemptInput, StudentProfile, VigyanProgress } from '../types/vigyan';

const STORAGE_KEY = 'vigyanlab10_progress_v1';

function readStoredProgress(): VigyanProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return sanitizeProgressPayload(JSON.parse(raw));
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useProgress(student?: StudentProfile | null) {
  const [progress, setProgress] = useState<VigyanProgress>(() => readStoredProgress());
  const syncTimerRef = useRef<number | null>(null);
  const activeStudentIdRef = useRef<string | null>(student?.id ?? null);

  useEffect(() => {
    activeStudentIdRef.current = student?.id ?? null;
  }, [student?.id]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in restricted/private mode
    }
  }, [progress]);

  // Sync progress snapshot to Supabase when signed in with a valid session token
  useEffect(() => {
    const client = supabase;
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    if (!client || !student || student.isGuest || !student.sessionToken) return;
    const targetId = student.id;
    const targetToken = student.sessionToken;

    syncTimerRef.current = window.setTimeout(() => {
      syncTimerRef.current = null;
      if (activeStudentIdRef.current !== targetId) return;
      void client
        .rpc('sync_student_progress', {
          p_student_id: targetId,
          p_session_token: targetToken,
          p_xp: progress.xp,
          p_completed: progress.completedChapters,
          p_visited: progress.visitedChapters,
          p_slides: progress.slidesReadIds,
          p_checkpoints: progress.checkpointsPassedIds,
          p_best_scores: progress.chapterBestScores,
          p_pyqs: progress.pyqsSolvedIds ?? [],
        })
        .then(({ error }) => {
          if (error) console.error('Supabase progress sync failed:', error.message);
        });
    }, 2500);
    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, [progress, student]);

  const mergeRemoteProgress = useCallback((remote: VigyanProgress) => {
    setProgress((prev) => mergeVigyanProgress(prev, remote));
  }, []);

  const replaceProgress = useCallback((next: VigyanProgress) => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    setProgress(sanitizeProgressPayload(next));
  }, []);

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

  const markPyqSolved = useCallback((pyqId: string, solved: boolean) => {
    setProgress((prev) => {
      const current = prev.pyqsSolvedIds ?? [];
      if (solved && current.includes(pyqId)) return prev;
      if (!solved && !current.includes(pyqId)) return prev;
      return {
        ...prev,
        pyqsSolvedIds: solved ? [...current, pyqId] : current.filter((id) => id !== pyqId),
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

  const logActivityAttempt = useCallback(
    (attempt: ActivityAttemptInput) => {
      if (!supabase || !student || student.isGuest || !student.sessionToken) return;
      void supabase
        .rpc('record_student_attempt', {
          p_student_id: student.id,
          p_session_token: student.sessionToken,
          p_chapter_id: attempt.chapterId,
          p_module_type: attempt.moduleType,
          p_activity_key: attempt.activityKey,
          p_score: Math.max(0, Math.round(attempt.score)),
          p_max_score: Math.max(0, Math.round(attempt.maxScore)),
          p_attempts_count: Math.max(1, Math.round(attempt.attemptsCount)),
          p_is_correct: attempt.isCorrect,
        })
        .then(({ error }) => {
          if (error) {
            console.warn('Supabase attempt log failed:', error.message);
          }
        });
    },
    [student],
  );

  const resetProgress = useCallback(() => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    mergeRemoteProgress,
    replaceProgress,
    markVisited,
    markSlideRead,
    markPyqSolved,
    awardCheckpointXp,
    awardChapterXp,
    logActivityAttempt,
    resetProgress,
  };
}
