import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { ArrowLeft, Download, Search, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CHAPTER_SUMMARY_BY_ID } from '@/data/chaptersIndex';
import { formatStudentCode } from '@/lib/studentAuth';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { ModuleType, StudentProfile, VigyanProgress } from '@/types/vigyan';

interface CreatorPortalProps {
  localStudent: StudentProfile | null;
  localProgress: VigyanProgress;
  onBack: () => void;
}

interface StudentRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  created_at?: string;
  last_seen_at: string;
}

interface ProgressRow {
  student_id: string;
  xp: number;
  completed_chapters: number[];
  visited_chapters: number[];
  slides_read_ids?: string[];
  checkpoints_passed_ids?: string[];
  pyqs_solved_ids?: string[];
  chapter_best_scores: Record<string, number>;
  updated_at?: string;
}

interface AttemptRow {
  id: string;
  student_id: string;
  chapter_id: number;
  module_type: string;
  activity_key: string;
  score: number;
  max_score: number;
  attempts_count: number;
  is_correct: boolean;
  created_at: string;
}

interface EnrichedStudent extends StudentRow {
  xp: number;
  completedChapters: number[];
  visitedChapters: number[];
  slidesReadIds: string[];
  checkpointsPassedIds: string[];
  pyqsSolvedIds: string[];
  chapterBestScores: Record<string, number>;
  attempts: AttemptRow[];
}

const MODULE_FILTERS: Array<{ id: 'all' | ModuleType; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'notes', label: 'Notes' },
  { id: 'activity', label: 'Experiments' },
  { id: 'pyq', label: 'PYQs' },
  { id: 'quiz', label: 'MCQ Sprint' },
  { id: 'game', label: 'Games' },
  { id: 'lab', label: 'Labs' },
  { id: 'feedback', label: 'Ratings' },
];

function formatRelativeTime(iso?: string): string {
  if (!iso || iso === 'Local session') return iso || '—';
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return iso;
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

function isActiveWithinHours(iso: string | undefined, hours: number): boolean {
  if (!iso || iso === 'Local session') return false;
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts <= hours * 3600 * 1000;
}

function escapeCsvCell(val: string | number): string {
  const raw = String(val);
  // Neutralize Excel/Sheets formula injection (=, +, -, @, tab, CR) before RFC 4180 quoting.
  const s = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

function exportRosterCsv(students: EnrichedStudent[]): void {
  const header = [
    'Student ID',
    'Name',
    'Phone',
    'Email',
    'Chapters Completed',
    'Notes Read',
    'PYQs Solved',
    'Checks Passed',
    'Total XP',
    'Logged Attempts',
    'Last Seen',
  ];
  const rows = students.map((s) => [
    formatStudentCode(s.id),
    s.name,
    s.phone,
    s.email,
    `${s.completedChapters.length}/13`,
    s.slidesReadIds.length,
    s.pyqsSolvedIds.length,
    s.checkpointsPassedIds.length,
    s.xp,
    s.attempts.length,
    s.last_seen_at,
  ]);
  const csv = [header, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vigyanlab10-roster-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function CreatorPortal({
  localStudent,
  localProgress,
  onBack,
}: CreatorPortalProps) {
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [moduleFilter, setModuleFilter] = useState<'all' | ModuleType>('all');
  const [roster, setRoster] = useState<EnrichedStudent[]>([]);
  const [lastSyncedTime, setLastSyncedTime] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState<'connecting' | 'realtime' | 'polling' | 'local'>(
    isSupabaseConfigured ? 'connecting' : 'local',
  );
  const rosterReqSeqRef = useRef(0);

  const loadRoster = useCallback(async (opts?: { silent?: boolean }) => {
    const client = supabase;
    if (!client) return;
    const reqId = ++rosterReqSeqRef.current;
    if (!opts?.silent) setIsLoading(true);
    try {
      // Primary: SECURITY DEFINER RPC for authenticated teachers
      const rosterRpc = await client.rpc('get_teacher_roster');
      if (reqId !== rosterReqSeqRef.current) return;
      const rpcPayload = rosterRpc.data as {
        students?: StudentRow[];
        progress?: ProgressRow[];
        attempts?: AttemptRow[];
      } | null;

      if (!rosterRpc.error && rpcPayload?.students) {
        const rpcProgMap = new Map<string, ProgressRow>();
        (rpcPayload.progress ?? []).forEach((row) => rpcProgMap.set(row.student_id, row));
        const rpcAttMap = new Map<string, AttemptRow[]>();
        (rpcPayload.attempts ?? []).forEach((row) => {
          const list = rpcAttMap.get(row.student_id) ?? [];
          list.push(row);
          rpcAttMap.set(row.student_id, list);
        });
        const rpcCombined: EnrichedStudent[] = rpcPayload.students.map((st) => {
          const prog = rpcProgMap.get(st.id);
          return {
            ...st,
            xp: prog?.xp ?? 0,
            completedChapters: prog?.completed_chapters ?? [],
            visitedChapters: prog?.visited_chapters ?? [],
            slidesReadIds: prog?.slides_read_ids ?? [],
            checkpointsPassedIds: prog?.checkpoints_passed_ids ?? [],
            pyqsSolvedIds: prog?.pyqs_solved_ids ?? [],
            chapterBestScores: prog?.chapter_best_scores ?? {},
            attempts: rpcAttMap.get(st.id) ?? [],
          };
        });
        setRoster(rpcCombined);
        setLastSyncedTime(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        );
        setAuthError(null);
        return;
      }

      const [studentsRes, progressRes, attemptsRes] = await Promise.all([
        client
          .from('students')
          .select('id, name, phone, email, created_at, last_seen_at')
          .order('last_seen_at', { ascending: false }),
        client
          .from('student_progress')
          .select(
            'student_id, xp, completed_chapters, visited_chapters, slides_read_ids, checkpoints_passed_ids, pyqs_solved_ids, chapter_best_scores, updated_at',
          ),
        client
          .from('activity_attempts')
          .select(
            'id, student_id, chapter_id, module_type, activity_key, score, max_score, attempts_count, is_correct, created_at',
          )
          .order('created_at', { ascending: false })
          .limit(1000),
      ]);
      if (reqId !== rosterReqSeqRef.current) return;

      if (studentsRes.error || progressRes.error || attemptsRes.error) {
        setAuthError(
          studentsRes.error?.message ??
            progressRes.error?.message ??
            attemptsRes.error?.message ??
            'Could not load student assessment data.',
        );
        return;
      }

      const progressMap = new Map<string, ProgressRow>();
      (progressRes.data as ProgressRow[] | null)?.forEach((row) => {
        progressMap.set(row.student_id, row);
      });

      const attemptsMap = new Map<string, AttemptRow[]>();
      (attemptsRes.data as AttemptRow[] | null)?.forEach((row) => {
        const list = attemptsMap.get(row.student_id) ?? [];
        list.push(row);
        attemptsMap.set(row.student_id, list);
      });

      const combined: EnrichedStudent[] = ((studentsRes.data as StudentRow[] | null) ?? []).map((st) => {
        const prog = progressMap.get(st.id);
        return {
          ...st,
          xp: prog?.xp ?? 0,
          completedChapters: prog?.completed_chapters ?? [],
          visitedChapters: prog?.visited_chapters ?? [],
          slidesReadIds: prog?.slides_read_ids ?? [],
          checkpointsPassedIds: prog?.checkpoints_passed_ids ?? [],
          pyqsSolvedIds: prog?.pyqs_solved_ids ?? [],
          chapterBestScores: prog?.chapter_best_scores ?? {},
          attempts: attemptsMap.get(st.id) ?? [],
        };
      });

      setRoster(combined);
      setLastSyncedTime(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      );
      setAuthError(null);
    } finally {
      if (reqId === rosterReqSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    void client.auth.getSession().then(({ data }) => {
      const email = data.session?.user.email ?? null;
      setAuthEmail(email);
      if (email) void loadRoster();
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      const email = session?.user.email ?? null;
      setAuthEmail(email);
      if (email) void loadRoster();
      else setRoster([]);
    });

    return () => sub.subscription.unsubscribe();
  }, [loadRoster]);

  // Live auto-refresh + window focus + Supabase Realtime listener while Teacher is signed in
  useEffect(() => {
    const client = supabase;
    if (!client || !authEmail) return;

    const onFocus = () => void loadRoster({ silent: true });
    window.addEventListener('focus', onFocus);

    let realtimeSubscribed = false;
    let realtimeDebounceId: number | null = null;
    const scheduleRealtimeReload = () => {
      if (realtimeDebounceId !== null) return;
      realtimeDebounceId = window.setTimeout(() => {
        realtimeDebounceId = null;
        void loadRoster({ silent: true });
      }, 3000);
    };

    const pollId = window.setInterval(() => {
      if (!realtimeSubscribed) {
        void loadRoster({ silent: true });
      }
    }, 30000);

    const channel = client
      .channel('creator-live-roster')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'students' }, scheduleRealtimeReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'student_progress' }, scheduleRealtimeReload)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity_attempts' }, scheduleRealtimeReload)
      .subscribe((status) => {
        realtimeSubscribed = status === 'SUBSCRIBED';
        setLiveStatus(status === 'SUBSCRIBED' ? 'realtime' : 'polling');
      });

    return () => {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(pollId);
      if (realtimeDebounceId !== null) window.clearTimeout(realtimeDebounceId);
      void client.removeChannel(channel);
    };
  }, [authEmail, loadRoster]);

  const handleTeacherSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = supabase;
    if (!client) return;
    setAuthError(null);
    setIsLoading(true);
    try {
      const { error } = await client.auth.signInWithPassword({
        email: teacherEmail.trim(),
        password: teacherPassword,
      });
      if (error) {
        setAuthError(error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAuthEmail(null);
    setRoster([]);
    setSelectedId(null);
    setLastSyncedTime(null);
    setAuthError(null);
    setTeacherPassword('');
    setLiveStatus('connecting');
  };

  // Fallback local view when Supabase env vars are not yet configured
  const previewStudents: EnrichedStudent[] = useMemo(() => {
    if (isSupabaseConfigured) return roster;
    return [
      {
        id: localStudent?.id ?? 'local-preview',
        name: localStudent?.name ?? 'Local Preview Student',
        phone: localStudent?.phone || 'Not entered',
        email: localStudent?.email || 'Guest session',
        last_seen_at: 'Local session',
        xp: localProgress.xp,
        completedChapters: localProgress.completedChapters,
        visitedChapters: localProgress.visitedChapters,
        slidesReadIds: localProgress.slidesReadIds,
        checkpointsPassedIds: localProgress.checkpointsPassedIds,
        pyqsSolvedIds: localProgress.pyqsSolvedIds ?? [],
        chapterBestScores: Object.fromEntries(
          Object.entries(localProgress.chapterBestScores).map(([k, v]) => [String(k), v]),
        ),
        attempts: localProgress.completedChapters.map((chId) => ({
          id: `local-${chId}`,
          student_id: localStudent?.id ?? 'local-preview',
          chapter_id: chId,
          module_type: 'lab',
          activity_key: `ch${chId}`,
          score: localProgress.chapterBestScores[chId] ?? 0,
          max_score: 100,
          attempts_count: 1,
          is_correct: true,
          created_at: 'Local session',
        })),
      },
    ];
  }, [roster, localStudent, localProgress]);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return previewStudents;
    return previewStudents.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        formatStudentCode(s.id).toLowerCase().includes(q),
    );
  }, [previewStudents, query]);

  const selectedStudent = useMemo(
    () => filteredStudents.find((s) => s.id === selectedId) ?? filteredStudents[0] ?? null,
    [filteredStudents, selectedId],
  );

  const selectedAttempts = useMemo(() => {
    if (!selectedStudent) return [];
    if (moduleFilter === 'all') return selectedStudent.attempts;
    return selectedStudent.attempts.filter((a) => a.module_type === moduleFilter);
  }, [selectedStudent, moduleFilter]);

  const classStats = useMemo(() => {
    const count = filteredStudents.length;
    const avgXp =
      count === 0 ? 0 : Math.round(filteredStudents.reduce((sum, s) => sum + s.xp, 0) / count);
    const activeToday = filteredStudents.filter((s) => isActiveWithinHours(s.last_seen_at, 24)).length;
    const totalAttempts = filteredStudents.reduce((sum, s) => sum + s.attempts.length, 0);
    const allAttempts = filteredStudents.flatMap((s) => s.attempts);
    const graded = allAttempts.filter((a) => a.module_type !== 'feedback');
    const accuracy =
      graded.length === 0
        ? 0
        : Math.round((graded.filter((a) => a.is_correct).length / graded.length) * 100);

    // Chapter insights
    const chMap = new Map<number, { count: number; ratings: number[]; passed: number }>();
    for (const a of allAttempts) {
      const entry = chMap.get(a.chapter_id) ?? { count: 0, ratings: [], passed: 0 };
      entry.count += 1;
      if (a.module_type === 'feedback') entry.ratings.push(a.score);
      if (a.is_correct) entry.passed += 1;
      chMap.set(a.chapter_id, entry);
    }
    const chapterInsights = Array.from(chMap.entries())
      .map(([chapterId, data]) => ({
        chapterId,
        title: CHAPTER_SUMMARY_BY_ID[chapterId]?.title ?? `Chapter ${chapterId}`,
        attempts: data.count,
        avgRating:
          data.ratings.length > 0
            ? (data.ratings.reduce((s, x) => s + x, 0) / data.ratings.length).toFixed(1)
            : null,
        passPct: Math.round((data.passed / data.count) * 100),
      }))
      .sort((a, b) => b.attempts - a.attempts)
      .slice(0, 6);

    return { count, avgXp, activeToday, totalAttempts, accuracy, chapterInsights };
  }, [filteredStudents]);

  return (
    <section className="flex min-w-0 flex-col gap-5">
      {/* Header */}
      <div className="journal-card flex flex-wrap items-center justify-between gap-4 bg-[var(--journal-header)] p-5">
        <div className="flex items-start gap-3">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Back</span>
          </Button>
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#1D4ED8]">
              <DoodleIcon name="shield-check" size={18} strokeWidth={3.2} />
              <span>Teacher &amp; Creator Assessment Portal</span>
            </div>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-[var(--journal-ink)]">
              Live Student Progress, Attempts &amp; Mastery Tracker
            </h2>
          </div>
        </div>

        {authEmail && (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" className="max-w-full truncate">
              {authEmail}
            </Badge>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--journal-border)] bg-[var(--journal-surface)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--journal-ink)]">
              <span
                className={`h-2 w-2 rounded-full ${
                  liveStatus === 'realtime'
                    ? 'bg-[#047857]'
                    : liveStatus === 'polling'
                      ? 'bg-[#D97706]'
                      : 'bg-[#64748B]'
                }`}
              />
              {liveStatus === 'realtime'
                ? `Live${lastSyncedTime ? ` • ${lastSyncedTime}` : ''}`
                : liveStatus === 'polling'
                  ? `Auto-Sync${lastSyncedTime ? ` • ${lastSyncedTime}` : ''}`
                  : 'Local'}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportRosterCsv(filteredStudents)}
              disabled={filteredStudents.length === 0}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => void loadRoster()} disabled={isLoading}>
              <DoodleIcon name="refresh-cw" size={15} strokeWidth={3.2} />
              <span>Refresh</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => void handleSignOut()}>
              <DoodleIcon name="log-out" size={15} strokeWidth={3.2} />
              <span>Sign Out</span>
            </Button>
          </div>
        )}
      </div>

      {authError && authEmail && (
        <div
          role="alert"
          className="rounded-2xl border-2 border-[#D9381E] bg-[var(--marker-rose)] p-4 text-xs font-bold text-[#D9381E]"
        >
          <strong>Roster Sync Notice:</strong> {authError}
        </div>
      )}

      {isSupabaseConfigured && !authEmail ? (
        <div className="journal-card mx-auto w-full max-w-md p-6">
          <h3 className="text-base font-extrabold text-[var(--journal-ink)]">Teacher Sign In</h3>
          <p className="mt-1 text-xs leading-relaxed text-[var(--journal-muted)]">
            Sign in with your Supabase teacher account to track live student IDs, notes read, PYQs solved, MCQ sprints, labs, games, and clarity ratings.
          </p>

          <form onSubmit={(e) => void handleTeacherSignIn(e)} className="mt-4 flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="teacher-email" className="text-xs font-bold text-[var(--journal-ink)]">
                Teacher Email
              </label>
              <Input
                id="teacher-email"
                type="email"
                autoComplete="email"
                required
                value={teacherEmail}
                onChange={(e) => setTeacherEmail(e.target.value)}
                placeholder="teacher@school.edu…"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="teacher-password" className="text-xs font-bold text-[var(--journal-ink)]">
                Password
              </label>
              <Input
                id="teacher-password"
                type="password"
                autoComplete="current-password"
                required
                value={teacherPassword}
                onChange={(e) => setTeacherPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl border-2 border-[#D9381E] bg-[#D9381E]/10 px-3 py-2 text-xs font-bold text-[#D9381E]"
              >
                {authError}
              </div>
            )}

            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Verifying…' : 'Open Teacher Dashboard'}
            </Button>
          </form>
        </div>
      ) : (
        <>
          {!isSupabaseConfigured && (
            <div className="rounded-2xl border-2 border-[#B45309] bg-[var(--marker-amber)] p-4 text-xs text-[var(--journal-ink)]">
              <strong>Local Preview Mode:</strong> Set <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env</code> and apply migrations in{' '}
              <code>supabase/migrations/</code> to sync every student live across devices.
            </div>
          )}

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="journal-card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--journal-muted)]">
                <Users className="h-4 w-4 text-[#1D4ED8]" strokeWidth={2} />
                <span>Tracked Students</span>
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[var(--journal-ink)]">
                {classStats.count}
              </div>
            </div>

            <div className="journal-card p-4">
              <div className="text-xs font-semibold text-[var(--journal-muted)]">Active (Last 24h)</div>
              <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#047857]">
                {classStats.activeToday}
              </div>
            </div>

            <div className="journal-card p-4">
              <div className="text-xs font-semibold text-[var(--journal-muted)]">Average Student XP</div>
              <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#1D4ED8]">
                {classStats.avgXp} XP
              </div>
            </div>

            <div className="journal-card p-4">
              <div className="text-xs font-semibold text-[var(--journal-muted)]">Attempts • Pass Rate</div>
              <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[var(--journal-ink)]">
                {classStats.totalAttempts}
                <span className="ml-2 text-xs font-bold text-[#047857]">({classStats.accuracy}%)</span>
              </div>
            </div>
          </div>

          {/* Class Chapter Insights */}
          {classStats.chapterInsights.length > 0 && (
            <div className="journal-card p-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold text-[var(--journal-ink)]">
                <DoodleIcon name="book-open" size={16} strokeWidth={3.2} className="text-[#1D4ED8]" />
                <span className="marker-amber">Most Active Chapters (Class Overview)</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {classStats.chapterInsights.map((ch) => (
                  <div
                    key={ch.chapterId}
                    className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] px-3 py-2 text-xs"
                  >
                    <span className="min-w-0 truncate font-semibold text-[var(--journal-ink)]">
                      Ch. {ch.chapterId}: {ch.title}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] font-bold">
                      <span className="rounded-full bg-[var(--journal-surface)] px-2 py-0.5 text-[var(--journal-ink)]">
                        {ch.attempts} tries
                      </span>
                      <span className="rounded-full bg-[var(--marker-green)] px-2 py-0.5 text-[#065F46]">
                        {ch.passPct}%
                      </span>
                      {ch.avgRating && (
                        <span className="rounded-full bg-[var(--marker-amber)] px-2 py-0.5 text-[#92400E]">
                          {ch.avgRating}/5
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Student Privacy Notice for Teachers */}
          <div className="rounded-2xl border border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] px-4 py-3 text-xs leading-relaxed text-[var(--journal-muted)]">
            <strong className="text-[var(--journal-ink)]">Student Data Notice:</strong> This roster
            and exported CSV files contain students&apos; personal contact details (including
            minors). Use them strictly for tracking learning progress — never share or forward
            them publicly or on group chats, and delete downloaded copies when no longer needed.
          </div>

          {/* Search Bar */}
          <div className="journal-card flex items-center gap-2 px-3.5 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-[var(--journal-muted)]" strokeWidth={2} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search students by name, Student ID (VL-…), phone, or email…"
              aria-label="Filter students"
              className="w-full bg-transparent text-sm text-[var(--journal-ink)] placeholder:text-[var(--journal-muted)] focus:outline-none"
            />
          </div>

          {/* Student Roster Table */}
          <div className="journal-card overflow-x-auto p-1">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student / ID</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Last Active</TableHead>
                  <TableHead>Chapters</TableHead>
                  <TableHead>Notes / PYQs</TableHead>
                  <TableHead>XP</TableHead>
                  <TableHead>Inspect</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-6 text-center text-[var(--journal-muted)]">
                      No student records match your search yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStudents.map((st) => {
                    const activeNow = isActiveWithinHours(st.last_seen_at, 0.25);
                    return (
                      <TableRow key={st.id}>
                        <TableCell>
                          <div className="font-bold text-[var(--journal-ink)]">{st.name}</div>
                          <div className="font-mono text-[10px] font-bold text-[#1D4ED8]">
                            {formatStudentCode(st.id)}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-[var(--journal-muted)]">
                          <div className="font-mono tabular-nums">{st.phone}</div>
                          <div className="truncate max-w-[190px]">{st.email}</div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                              activeNow
                                ? 'bg-[var(--marker-green)] text-[#065F46]'
                                : 'bg-[var(--journal-wash)] text-[var(--journal-muted)]'
                            }`}
                          >
                            {activeNow && <span className="h-1.5 w-1.5 rounded-full bg-[#047857]" />}
                            {formatRelativeTime(st.last_seen_at)}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono tabular-nums font-bold">
                          {st.completedChapters.length}/13
                        </TableCell>
                        <TableCell className="font-mono tabular-nums text-xs text-[var(--journal-muted)]">
                          {st.slidesReadIds.length} notes • {st.pyqsSolvedIds.length} PYQs
                        </TableCell>
                        <TableCell className="font-mono font-extrabold tabular-nums text-[#047857]">
                          {st.xp} XP
                        </TableCell>
                        <TableCell>
                          <Button
                            variant={selectedStudent?.id === st.id ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => {
                              setSelectedId(st.id);
                              setModuleFilter('all');
                            }}
                          >
                            Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Selected Student Breakdown */}
          {selectedStudent && (
            <div className="journal-card space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-[var(--journal-border)] pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-[var(--journal-ink)]">
                      {selectedStudent.name}
                    </h3>
                    <span className="rounded-full border border-[#1D4ED8]/40 bg-[var(--marker-blue)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#1D4ED8]">
                      {formatStudentCode(selectedStudent.id)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--journal-muted)]">
                    {selectedStudent.phone} • {selectedStudent.email} • Last seen{' '}
                    {formatRelativeTime(selectedStudent.last_seen_at)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 font-mono text-xs">
                  <Badge variant="default">{selectedStudent.slidesReadIds.length} Notes Read</Badge>
                  <Badge variant="default">{selectedStudent.pyqsSolvedIds.length} PYQs Solved</Badge>
                  <Badge variant="default">{selectedStudent.checkpointsPassedIds.length} Checks</Badge>
                  <Badge variant="success">{selectedStudent.xp} Total XP</Badge>
                </div>
              </div>

              {/* 13-Chapter Mastery Grid */}
              <div>
                <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--journal-muted)]">
                  Chapter Mastery Grid ({selectedStudent.completedChapters.length}/13 Completed)
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 13 }, (_, i) => i + 1).map((chId) => {
                    const score = selectedStudent.chapterBestScores[String(chId)] ?? 0;
                    const done = selectedStudent.completedChapters.includes(chId);
                    const visited = selectedStudent.visitedChapters.includes(chId);
                    return (
                      <div
                        key={chId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] px-3 py-2 text-xs"
                      >
                        <span className="min-w-0 truncate font-semibold text-[var(--journal-ink)]">
                          Ch. {chId}: {CHAPTER_SUMMARY_BY_ID[chId]?.title ?? 'Science'}
                        </span>
                        <Badge variant={done ? 'success' : visited ? 'warning' : 'default'}>
                          {score > 0 ? `${score} XP` : done ? 'Done' : visited ? 'Visited' : 'New'}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Module Filter Tabs */}
              <div className="space-y-2.5 border-t-2 border-dashed border-[var(--journal-border)] pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--journal-muted)]">
                    Live Activity Feed ({selectedAttempts.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {MODULE_FILTERS.map((f) => {
                      const active = moduleFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setModuleFilter(f.id)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                            active
                              ? 'border-[var(--journal-ink)] bg-[var(--journal-ink)] text-[var(--journal-paper)]'
                              : 'border-[var(--journal-border)] bg-[var(--journal-surface)] text-[var(--journal-ink)] hover:border-[var(--journal-ink)]'
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedAttempts.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] p-4 text-xs text-[var(--journal-muted)]">
                    No {moduleFilter === 'all' ? '' : `${moduleFilter} `}activity attempts recorded for this student yet. New notes, experiments, PYQs, MCQ sprints, games, labs, and clarity ratings appear here in real time.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>When</TableHead>
                          <TableHead>Chapter</TableHead>
                          <TableHead>Module</TableHead>
                          <TableHead>Activity</TableHead>
                          <TableHead>Score</TableHead>
                          <TableHead>Result</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedAttempts.map((att) => (
                          <TableRow key={att.id}>
                            <TableCell className="whitespace-nowrap font-mono text-[11px] text-[var(--journal-muted)]">
                              {formatRelativeTime(att.created_at)}
                            </TableCell>
                            <TableCell className="font-medium text-[var(--journal-ink)]">
                              Ch. {att.chapter_id}:{' '}
                              {CHAPTER_SUMMARY_BY_ID[att.chapter_id]?.title ?? 'Science'}
                            </TableCell>
                            <TableCell>
                              <span className="rounded-full border border-[var(--journal-border)] bg-[var(--journal-wash)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--journal-ink)]">
                                {att.module_type}
                              </span>
                            </TableCell>
                            <TableCell className="font-mono text-xs text-[var(--journal-muted)]">
                              {att.activity_key}
                            </TableCell>
                            <TableCell className="font-mono tabular-nums font-semibold">
                              {att.score}/{att.max_score}
                            </TableCell>
                            <TableCell>
                              <Badge variant={att.is_correct ? 'success' : 'warning'}>
                                {att.module_type === 'feedback'
                                  ? `${att.score}/5 Clarity`
                                  : att.is_correct
                                    ? 'Passed'
                                    : `Retry (${att.attempts_count})`}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
