-- VigyanLab 10 — Migration 002: Teacher Roster RPC, Idempotent Policies & Realtime Publication

drop policy if exists "teachers_read_students" on public.students;
create policy "teachers_read_students"
  on public.students for select
  to authenticated
  using (true);

drop policy if exists "teachers_read_progress" on public.student_progress;
create policy "teachers_read_progress"
  on public.student_progress for select
  to authenticated
  using (true);

drop policy if exists "teachers_read_attempts" on public.activity_attempts;
create policy "teachers_read_attempts"
  on public.activity_attempts for select
  to authenticated
  using (true);

create or replace function public.get_teacher_roster()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Teacher authentication required';
  end if;

  return jsonb_build_object(
    'students', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', s.id,
        'name', s.name,
        'phone', s.phone,
        'email', s.email,
        'last_seen_at', s.last_seen_at
      ) order by s.last_seen_at desc)
      from public.students s
    ), '[]'::jsonb),
    'progress', coalesce((
      select jsonb_agg(jsonb_build_object(
        'student_id', p.student_id,
        'xp', p.xp,
        'completed_chapters', p.completed_chapters,
        'visited_chapters', p.visited_chapters,
        'chapter_best_scores', p.chapter_best_scores
      ))
      from public.student_progress p
    ), '[]'::jsonb),
    'attempts', coalesce((
      select jsonb_agg(t)
      from (
        select
          a.id,
          a.student_id,
          a.chapter_id,
          a.module_type,
          a.activity_key,
          a.score,
          a.max_score,
          a.attempts_count,
          a.is_correct,
          a.created_at
        from public.activity_attempts a
        order by a.created_at desc
        limit 500
      ) t
    ), '[]'::jsonb)
  );
end;
$$;

grant execute on function public.get_teacher_roster() to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'student_progress'
  ) then
    alter publication supabase_realtime add table public.students, public.student_progress, public.activity_attempts;
  end if;
end;
$$;
