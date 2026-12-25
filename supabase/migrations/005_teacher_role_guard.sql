-- VigyanLab 10 — Migration 005: Restrict Teacher Portal & PII Access to Explicit Allowlist
--
-- IMPORTANT — Run these 2 manual steps in your Supabase Dashboard alongside this migration:
--
-- 1. Disable public user sign-ups so strangers cannot create an `authenticated` account:
--    Supabase Dashboard -> Authentication -> Providers -> Email (or Sign In / Providers)
--    -> Turn OFF "Allow new users to sign up" (invite/create teacher accounts manually).
--
-- 2. Add the teacher's auth.users ID to `public.teacher_admins` right after running this SQL
--    (otherwise the Teacher Portal will deny access until at least one teacher row exists):
--
--    insert into public.teacher_admins (user_id, email)
--    select id, email from auth.users where lower(email) = lower('your-teacher@example.com')
--    on conflict (user_id) do nothing;

create table if not exists public.teacher_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

alter table public.teacher_admins enable row level security;

revoke all on table public.teacher_admins from public, anon;
grant select on table public.teacher_admins to authenticated;

drop policy if exists "teacher_admins_read_self" on public.teacher_admins;
create policy "teacher_admins_read_self"
  on public.teacher_admins for select
  to authenticated
  using (auth.uid() = user_id);

-- Helper: true only if the calling Supabase Auth user is explicitly listed as a teacher admin.
create or replace function public.is_teacher_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.teacher_admins ta
      where ta.user_id = auth.uid()
    );
$$;

revoke execute on function public.is_teacher_admin() from public, anon;
grant execute on function public.is_teacher_admin() to authenticated;

-- Tighten RLS policies from `using (true)` to `using (public.is_teacher_admin())`
drop policy if exists "teachers_read_students" on public.students;
create policy "teachers_read_students"
  on public.students for select
  to authenticated
  using (public.is_teacher_admin());

drop policy if exists "teachers_read_progress" on public.student_progress;
create policy "teachers_read_progress"
  on public.student_progress for select
  to authenticated
  using (public.is_teacher_admin());

drop policy if exists "teachers_read_attempts" on public.activity_attempts;
create policy "teachers_read_attempts"
  on public.activity_attempts for select
  to authenticated
  using (public.is_teacher_admin());

-- Tighten get_teacher_roster() to verify explicit teacher authorization
create or replace function public.get_teacher_roster()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_teacher_admin() then
    raise exception 'Teacher authorization required';
  end if;

  return jsonb_build_object(
    'students', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', s.id,
        'name', s.name,
        'phone', s.phone,
        'email', s.email,
        'created_at', s.created_at,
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
        'slides_read_ids', p.slides_read_ids,
        'checkpoints_passed_ids', p.checkpoints_passed_ids,
        'pyqs_solved_ids', p.pyqs_solved_ids,
        'chapter_best_scores', p.chapter_best_scores,
        'updated_at', p.updated_at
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
        limit 1000
      ) t
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.get_teacher_roster() from public, anon;
grant execute on function public.get_teacher_roster() to authenticated;
