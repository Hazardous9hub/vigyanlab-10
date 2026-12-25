import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { ArrowLeft, Search, Users } from 'lucide-react';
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
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { StudentProfile, VigyanProgress } from '@/types/vigyan';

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
  last_seen_at: string;
}

interface ProgressRow {
  student_id: string;
  xp: number;
  completed_chapters: number[];
  visited_chapters: number[];
  chapter_best_scores: Record<string, number>;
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
  chapterBestScores: Record<string, number>;
  attempts: AttemptRow[];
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
  const [roster, setRoster] = useState<EnrichedStudent[]>([]);
  const [lastSyncedTime, setLastSyncedTime] = useState<string | null>(null);
  const rosterReqSeqRef = useRef(0);

  const loadRoster = useCallback(async (opts?: { silent?: boolean }) => {
    const client = supabase;
    if (!client) return;
    const reqId = ++rosterReqSeqRef.current;
    if (!opts?.silent) setIsLoading(true);
    try {
      // Primary: SECURITY DEFINER RPC for authenticated teachers (immune to table GRANT/RLS edge cases)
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
            chapterBestScores: prog?.chapter_best_scores ?? {},
            attempts: rpcAttMap.get(st.id) ?? [],
          };
        });
        setRoster(rpcCombined);
        setLastSyncedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        setAuthError(null);
        return;
      }

      const [studentsRes, progressRes, attemptsRes] = await Promise.all([
        client.from('students').select('id, name, phone, email, last_seen_at').order('last_seen_at', { ascending: false }),
        client.from('student_progress').select('student_id, xp, completed_chapters, visited_chapters, chapter_best_scores'),
        client.from('activity_attempts').select('id, student_id, chapter_id, module_type, activity_key, score, max_score, attempts_count, is_correct, created_at').order('created_at', { ascending: false }).limit(500),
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
          chapterBestScores: prog?.chapter_best_scores ?? {},
          attempts: attemptsMap.get(st.id) ?? [],
        };
      });

      setRoster(combined);
      setLastSyncedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setAuthError(null);
    } finally {
      setIsLoading(false);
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
    const pollId = window.setInterval(() => {
      if (!realtimeSubscribed) {
        void loadRoster({ silent: true });
      }
    }, 30000);

    const channel = client
      .channel('creator-live-roster')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'students' }, () => {
        void loadRoster({ silent: true });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'student_progress' }, () => {
        void loadRoster({ silent: true });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity_attempts' }, () => {
        void loadRoster({ silent: true });
      })
      .subscribe((status) => {
        realtimeSubscribed = status === 'SUBSCRIBED';
      });

    return () => {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(pollId);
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
        s.email.toLowerCase().includes(q),
    );
  }, [previewStudents, query]);

  const selectedStudent = useMemo(
    () => filteredStudents.find((s) => s.id === selectedId) ?? filteredStudents[0] ?? null,
    [filteredStudents, selectedId],
  );

  const avgXp = useMemo(() => {
    if (filteredStudents.length === 0) return 0;
    const total = filteredStudents.reduce((sum, s) => sum + s.xp, 0);
    return Math.round(total / filteredStudents.length);
  }, [filteredStudents]);

  return (
    <section className="legacy-journal-scope flex min-w-0 flex-col gap-6">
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
              Student Activity, Scores &amp; Mastery Tracker
            </h2>
          </div>
        </div>

        {authEmail && (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" className="max-w-full truncate">{authEmail}</Badge>
            {lastSyncedTime && (
              <span className="rounded-full border border-[var(--journal-border)] bg-[var(--journal-surface)] px-2.5 py-1 font-mono text-[11px] font-bold text-[#047857]">
                Live • {lastSyncedTime}
              </span>
            )}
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
        <div role="alert" className="rounded-2xl border-2 border-[#D9381E] bg-[var(--marker-rose)] p-4 text-xs font-bold text-[#D9381E]">
          <strong>Roster Sync Notice:</strong> {authError}
        </div>
      )}

      {isSupabaseConfigured && !authEmail ? (
        <div className="journal-card mx-auto w-full max-w-md p-6">
          <h3 className="text-base font-extrabold text-[var(--journal-ink)]">Teacher Sign In</h3>
          <p className="mt-1 text-xs leading-relaxed text-[var(--journal-muted)]">
            Sign in with your Supabase teacher account to inspect student phone numbers, emails, chapter completion, and quiz/game attempts.
          </p>

          <form onSubmit={(e) => void handleTeacherSignIn(e)} className="mt-4 flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="teacher-email" className="text-xs font-semibold text-[#141413]">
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
              <label htmlFor="teacher-password" className="text-xs font-semibold text-[#141413]">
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
              <div role="alert" className="border border-[#D9381E] bg-[#D9381E]/10 px-3 py-2 text-xs text-[#D9381E]">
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
            <div className="border border-[#B45309] bg-[#FFFBEB] p-4 text-xs text-[#141413]">
              <strong>Local Preview Mode:</strong> Set <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env</code> and apply{' '}
              <code>supabase/migrations/001_vigyanlab_schema.sql</code> to aggregate every student across devices. Showing current browser session below.
            </div>
          )}

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="border border-[#E5E3DC] bg-white p-4">
              <div className="flex items-center gap-2 text-xs text-[#575651]">
                <Users className="h-4 w-4 text-[#1D4ED8]" strokeWidth={1.5} />
                <span>Tracked Students</span>
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#141413]">
                {filteredStudents.length}
              </div>
            </div>

            <div className="border border-[#E5E3DC] bg-white p-4">
              <div className="text-xs text-[#575651]">Average Student XP</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#047857]">
                {avgXp} XP
              </div>
            </div>

            <div className="border border-[#E5E3DC] bg-white p-4">
              <div className="text-xs text-[#575651]">Logged Activity Attempts</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#141413]">
                {filteredStudents.reduce((sum, s) => sum + s.attempts.length, 0)}
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex items-center gap-2 border border-[#E5E3DC] bg-white px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-[#575651]" strokeWidth={1.5} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter students by name, phone number, or email…"
              aria-label="Filter students"
              className="w-full bg-transparent text-sm text-[#141413] placeholder:text-[#575651] focus:outline-none"
            />
          </div>

          {/* Student Roster Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Chapters Done</TableHead>
                <TableHead>Total XP</TableHead>
                <TableHead>Inspect</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-6 text-center text-[#575651]">
                    No student records match your search yet.
                  </TableCell>
                </TableRow>
              ) : (
                filteredStudents.map((st) => (
                  <TableRow key={st.id}>
                    <TableCell className="font-semibold text-[#141413]">{st.name}</TableCell>
                    <TableCell className="font-mono tabular-nums text-[#575651]">{st.phone}</TableCell>
                    <TableCell className="text-[#575651]">{st.email}</TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {st.completedChapters.length}/13
                    </TableCell>
                    <TableCell className="font-mono font-semibold tabular-nums text-[#047857]">
                      {st.xp} XP
                    </TableCell>
                    <TableCell>
                      <Button
                        variant={selectedStudent?.id === st.id ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedId(st.id)}
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Selected Student Breakdown */}
          {selectedStudent && (
            <div className="border border-[#141413] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-3">
                <div>
                  <h3 className="text-base font-semibold text-[#141413]">
                    Activity Log — {selectedStudent.name}
                  </h3>
                  <p className="text-xs text-[#575651]">
                    {selectedStudent.phone} • {selectedStudent.email}
                  </p>
                </div>
                <Badge variant="success">{selectedStudent.xp} Total XP</Badge>
              </div>

              {(() => {
                const chapterIds = Array.from(
                  new Set([
                    ...selectedStudent.completedChapters,
                    ...Object.keys(selectedStudent.chapterBestScores).map(Number),
                    ...selectedStudent.visitedChapters,
                  ]),
                )
                  .filter((id) => Number.isFinite(id) && id >= 1 && id <= 13)
                  .sort((a, b) => a - b);

                if (chapterIds.length === 0) return null;
                return (
                  <div className="mt-4">
                    <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#575651]">
                      Chapter Mastery &amp; Best Scores ({chapterIds.length} chapters)
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {chapterIds.map((chId) => {
                        const score = selectedStudent.chapterBestScores[String(chId)] ?? 0;
                        const done = selectedStudent.completedChapters.includes(chId);
                        return (
                          <div
                            key={chId}
                            className="flex items-center justify-between gap-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
                          >
                            <span className="truncate font-medium text-[#141413]">
                              Ch. {chId}: {CHAPTER_SUMMARY_BY_ID[chId]?.title ?? 'Science'}
                            </span>
                            <Badge variant={done ? 'success' : 'default'}>
                              {score > 0 ? `${score} XP` : 'Visited'}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {selectedStudent.attempts.length === 0 ? (
                <p className="mt-4 text-xs text-[#575651]">
                  {selectedStudent.completedChapters.length > 0
                    ? 'Chapter completion scores above are synced. Individual granular quiz/lab/PYQ attempt rows appear here as the student submits new answers.'
                    : 'No activity attempts recorded for this student yet.'}
                </p>
              ) : (
                <div className="mt-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Chapter</TableHead>
                        <TableHead>Mode</TableHead>
                        <TableHead>Activity</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Result</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedStudent.attempts.map((att) => (
                        <TableRow key={att.id}>
                          <TableCell className="font-medium">
                            Ch. {att.chapter_id}:{' '}
                            {CHAPTER_SUMMARY_BY_ID[att.chapter_id]?.title ?? 'Science'}
                          </TableCell>
                          <TableCell className="font-mono uppercase">{att.module_type}</TableCell>
                          <TableCell className="font-mono text-[#575651]">{att.activity_key}</TableCell>
                          <TableCell className="font-mono tabular-nums">
                            {att.score}/{att.max_score}
                          </TableCell>
                          <TableCell>
                            <Badge variant={att.is_correct ? 'success' : 'warning'}>
                              {att.is_correct ? 'Passed' : `Retry (${att.attempts_count})`}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
