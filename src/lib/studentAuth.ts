import type { StudentProfile, VigyanProgress } from '../types/vigyan';

export const STUDENT_STORAGE_KEY = 'vigyanlab10_student_v1';

export const DEFAULT_PROGRESS: VigyanProgress = {
  xp: 0,
  completedChapters: [],
  visitedChapters: [],
  slidesReadIds: [],
  checkpointsPassedIds: [],
  pyqsSolvedIds: [],
  chapterBestScores: {},
};

/** Short human-friendly Student ID derived consistently from UUID (e.g. VL-3044BE). */
export function formatStudentCode(id: string): string {
  const clean = id.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (!clean) return 'VL-GUEST';
  if (id.startsWith('guest-')) return `GUEST-${clean.slice(-4)}`;
  if (id.startsWith('local-')) return `LOC-${clean.slice(-4)}`;
  return `VL-${clean.slice(0, 6)}`;
}

interface RawProgressShape {
  xp?: unknown;
  completedChapters?: unknown;
  visitedChapters?: unknown;
  slidesReadIds?: unknown;
  checkpointsPassedIds?: unknown;
  pyqsSolvedIds?: unknown;
  chapterBestScores?: unknown;
  scores?: unknown;
}

export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return null;
}

export function normalizeEmail(raw: string): string | null {
  const trimmed = raw.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : null;
}

/** Mask a 10-digit phone number for safe display on shared devices (e.g. 98******10). */
export function maskPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  return `${digits.slice(0, 2)}${'*'.repeat(Math.max(2, digits.length - 4))}${digits.slice(-2)}`;
}

/** Mask an email address for safe display on shared devices (e.g. a***@gmail.com). */
export function maskEmail(raw: string): string {
  const at = raw.indexOf('@');
  if (at <= 0) return '•••';
  return `${raw.slice(0, 1)}***${raw.slice(at)}`;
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

export function sanitizeProgressPayload(raw: unknown): VigyanProgress {
  if (!raw || typeof raw !== 'object') return DEFAULT_PROGRESS;
  const parsed = raw as RawProgressShape;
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
    pyqsSolvedIds: sanitizeStringArray(parsed.pyqsSolvedIds),
    chapterBestScores: bestScores,
  };
}

export function mergeVigyanProgress(local: VigyanProgress, remote: VigyanProgress): VigyanProgress {
  const mergedScores: Record<number, number> = { ...local.chapterBestScores };
  for (const [k, v] of Object.entries(remote.chapterBestScores)) {
    const id = Number(k);
    mergedScores[id] = Math.max(mergedScores[id] ?? 0, v);
  }

  return {
    xp: Math.max(local.xp, remote.xp),
    completedChapters: Array.from(new Set([...local.completedChapters, ...remote.completedChapters])),
    visitedChapters: Array.from(new Set([...local.visitedChapters, ...remote.visitedChapters])),
    slidesReadIds: Array.from(new Set([...local.slidesReadIds, ...remote.slidesReadIds])),
    checkpointsPassedIds: Array.from(
      new Set([...local.checkpointsPassedIds, ...remote.checkpointsPassedIds]),
    ),
    pyqsSolvedIds: Array.from(
      new Set([...(local.pyqsSolvedIds ?? []), ...(remote.pyqsSolvedIds ?? [])]),
    ),
    chapterBestScores: mergedScores,
  };
}

export function readStoredStudent(): StudentProfile | null {
  try {
    const raw = window.localStorage.getItem(STUDENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    if (typeof parsed.id !== 'string' || typeof parsed.name !== 'string') return null;
    return {
      id: parsed.id,
      name: parsed.name,
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      sessionToken: typeof parsed.sessionToken === 'string' ? parsed.sessionToken : undefined,
      isGuest: Boolean(parsed.isGuest),
    };
  } catch {
    return null;
  }
}

export function writeStoredStudent(profile: StudentProfile | null): void {
  try {
    if (!profile) {
      window.localStorage.removeItem(STUDENT_STORAGE_KEY);
    } else {
      window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(profile));
    }
  } catch {
    // Ignore storage quota errors in restricted/private mode
  }
}
