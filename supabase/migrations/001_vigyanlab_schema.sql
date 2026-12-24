-- VigyanLab 10 — Supabase Schema, RLS & SECURITY DEFINER RPCs
-- Run in Supabase SQL Editor or via `supabase db push`

create extension if not exists pgcrypto;

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 100),
  phone text not null unique check (phone ~ '^[0-9]{10}$'),
  email text not null unique check (position('@' in email) > 1),
  session_token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create table if not exists public.student_progress (
  student_id uuid primary key references public.students(id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  completed_chapters integer[] not null default '{}',
  visited_chapters integer[] not null default '{}',
  slides_read_ids text[] not null default '{}',
  checkpoints_passed_ids text[] not null default '{}',
  chapter_best_scores jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  chapter_id integer not null check (chapter_id between 1 and 13),
  module_type text not null check (module_type in ('notes', 'activity', 'lab', 'pyq', 'game', 'quiz')),
  activity_key text not null check (char_length(activity_key) between 1 and 120),
  score integer not null default 0 check (score >= 0),
  max_score integer not null default 100 check (max_score >= 0),
  attempts_count integer not null default 1 check (attempts_count >= 1),
  is_correct boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_attempts_student_chapter on public.activity_attempts (student_id, chapter_id);
create index if not exists idx_attempts_chapter_module on public.activity_attempts (chapter_id, module_type);
create index if not exists idx_progress_xp on public.student_progress (xp desc);

alter table public.students enable row level security;
alter table public.student_progress enable row level security;
alter table public.activity_attempts enable row level security;

-- Authenticated teachers/creators can inspect all student rosters, progress, and attempt logs.
-- Anonymous clients have zero direct table access and must go through SECURITY DEFINER RPCs below.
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

create or replace function public.upsert_student_session(
  p_name text,
  p_phone text,
  p_email text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := trim(p_name);
  v_phone text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10);
  v_email text := lower(trim(coalesce(p_email, '')));
  v_student public.students%rowtype;
  v_progress public.student_progress%rowtype;
begin
  if char_length(v_name) < 1 then
    raise exception 'Student name is required';
  end if;
  if v_phone !~ '^[0-9]{10}$' then
    raise exception 'Valid 10-digit phone number is required';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Valid email address is required';
  end if;

  select * into v_student
  from public.students
  where phone = v_phone or email = v_email
  limit 1;

  if found then
    update public.students
    set name = v_name,
        last_seen_at = now()
    where id = v_student.id
    returning * into v_student;
  else
    insert into public.students (name, phone, email)
    values (v_name, v_phone, v_email)
    returning * into v_student;

    insert into public.student_progress (student_id)
    values (v_student.id)
    on conflict (student_id) do nothing;
  end if;

  select * into v_progress
  from public.student_progress
  where student_id = v_student.id;

  return jsonb_build_object(
    'id', v_student.id,
    'name', v_student.name,
    'phone', v_student.phone,
    'email', v_student.email,
    'sessionToken', v_student.session_token,
    'progress', jsonb_build_object(
      'xp', coalesce(v_progress.xp, 0),
      'completedChapters', coalesce(v_progress.completed_chapters, '{}'),
      'visitedChapters', coalesce(v_progress.visited_chapters, '{}'),
      'slidesReadIds', coalesce(v_progress.slides_read_ids, '{}'),
      'checkpointsPassedIds', coalesce(v_progress.checkpoints_passed_ids, '{}'),
      'chapterBestScores', coalesce(v_progress.chapter_best_scores, '{}'::jsonb)
    )
  );
end;
$$;

create or replace function public.sync_student_progress(
  p_student_id uuid,
  p_session_token uuid,
  p_xp integer,
  p_completed integer[],
  p_visited integer[],
  p_slides text[],
  p_checkpoints text[],
  p_best_scores jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.students
    where id = p_student_id and session_token = p_session_token
  ) then
    raise exception 'Invalid student session';
  end if;

  insert into public.student_progress (
    student_id, xp, completed_chapters, visited_chapters,
    slides_read_ids, checkpoints_passed_ids, chapter_best_scores, updated_at
  )
  values (
    p_student_id, greatest(0, p_xp), coalesce(p_completed, '{}'), coalesce(p_visited, '{}'),
    coalesce(p_slides, '{}'), coalesce(p_checkpoints, '{}'), coalesce(p_best_scores, '{}'::jsonb), now()
  )
  on conflict (student_id) do update set
    xp = greatest(public.student_progress.xp, excluded.xp),
    completed_chapters = excluded.completed_chapters,
    visited_chapters = excluded.visited_chapters,
    slides_read_ids = excluded.slides_read_ids,
    checkpoints_passed_ids = excluded.checkpoints_passed_ids,
    chapter_best_scores = excluded.chapter_best_scores,
    updated_at = now();
end;
$$;

create or replace function public.record_student_attempt(
  p_student_id uuid,
  p_session_token uuid,
  p_chapter_id integer,
  p_module_type text,
  p_activity_key text,
  p_score integer,
  p_max_score integer,
  p_attempts_count integer,
  p_is_correct boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.students
    where id = p_student_id and session_token = p_session_token
  ) then
    raise exception 'Invalid student session';
  end if;

  insert into public.activity_attempts (
    student_id, chapter_id, module_type, activity_key,
    score, max_score, attempts_count, is_correct
  )
  values (
    p_student_id, p_chapter_id, p_module_type, p_activity_key,
    greatest(0, p_score), greatest(0, p_max_score), greatest(1, p_attempts_count), p_is_correct
  );
end;
$$;

create or replace function public.get_public_leaderboard(p_limit integer default 20)
returns table (
  student_name text,
  xp integer,
  completed_count integer
)
language sql
security definer
set search_path = public
as $$
  select
    s.name as student_name,
    p.xp,
    coalesce(array_length(p.completed_chapters, 1), 0) as completed_count
  from public.student_progress p
  join public.students s on s.id = p.student_id
  order by p.xp desc, completed_count desc
  limit greatest(1, least(50, p_limit));
$$;

grant execute on function public.upsert_student_session(text, text, text) to anon, authenticated;
grant execute on function public.sync_student_progress(uuid, uuid, integer, integer[], integer[], text[], text[], jsonb) to anon, authenticated;
grant execute on function public.record_student_attempt(uuid, uuid, integer, text, text, integer, integer, integer, boolean) to anon, authenticated;
grant execute on function public.get_public_leaderboard(integer) to anon, authenticated;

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
