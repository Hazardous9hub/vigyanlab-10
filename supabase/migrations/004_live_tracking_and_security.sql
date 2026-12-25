-- VigyanLab 10 — Migration 004: Live Tracking Across All Modules, Safe Student IDs & Least-Privilege RPCs

-- 1. Support clarity rating feedback logs in activity_attempts
alter table public.activity_attempts
  drop constraint if exists activity_attempts_module_type_check;

alter table public.activity_attempts
  add constraint activity_attempts_module_type_check
  check (module_type in ('notes', 'activity', 'lab', 'pyq', 'game', 'quiz', 'feedback'));

-- 2. Track solved PYQ IDs on student_progress (backwards compatible default)
alter table public.student_progress
  add column if not exists pyqs_solved_ids text[] not null default '{}';

-- 3. Indexes aligned to live Teacher Portal ordering & student lookup
create index if not exists idx_students_last_seen_desc on public.students (last_seen_at desc);
create index if not exists idx_attempts_created_at_desc on public.activity_attempts (created_at desc);
create index if not exists idx_attempts_student_created_desc on public.activity_attempts (student_id, created_at desc);

-- 4. Safer student session upsert: prevent cross-account collision on mismatched phone/email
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
  v_phone_owner uuid;
  v_email_owner uuid;
begin
  if char_length(v_name) < 2 then
    raise exception 'Student name must be at least 2 characters';
  end if;
  if v_phone !~ '^[0-9]{10}$' then
    raise exception 'Valid 10-digit phone number is required';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Valid email address is required';
  end if;

  select id into v_phone_owner from public.students where phone = v_phone limit 1;
  select id into v_email_owner from public.students where email = v_email limit 1;

  if v_phone_owner is not null and v_email_owner is not null and v_phone_owner <> v_email_owner then
    raise exception 'Phone number and email belong to two different student accounts';
  end if;

  if v_phone_owner is not null and v_email_owner is null then
    raise exception 'This phone number is already registered with a different email ID';
  end if;

  if v_email_owner is not null and v_phone_owner is null then
    raise exception 'This email ID is already registered with a different phone number';
  end if;

  if v_phone_owner is not null and v_email_owner = v_phone_owner then
    update public.students
    set name = v_name,
        last_seen_at = now()
    where id = v_phone_owner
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
      'pyqsSolvedIds', coalesce(v_progress.pyqs_solved_ids, '{}'),
      'chapterBestScores', coalesce(v_progress.chapter_best_scores, '{}'::jsonb)
    )
  );
end;
$$;

-- 5. Update sync_student_progress: merge sets safely, track pyqs_solved_ids & refresh last_seen_at
drop function if exists public.sync_student_progress(uuid, uuid, integer, integer[], integer[], text[], text[], jsonb);

create or replace function public.sync_student_progress(
  p_student_id uuid,
  p_session_token uuid,
  p_xp integer,
  p_completed integer[],
  p_visited integer[],
  p_slides text[],
  p_checkpoints text[],
  p_best_scores jsonb,
  p_pyqs text[] default null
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

  update public.students
  set last_seen_at = now()
  where id = p_student_id;

  insert into public.student_progress (
    student_id, xp, completed_chapters, visited_chapters,
    slides_read_ids, checkpoints_passed_ids, pyqs_solved_ids, chapter_best_scores, updated_at
  )
  values (
    p_student_id,
    greatest(0, p_xp),
    coalesce(p_completed, '{}'),
    coalesce(p_visited, '{}'),
    coalesce(p_slides, '{}'),
    coalesce(p_checkpoints, '{}'),
    coalesce(p_pyqs, '{}'),
    coalesce(p_best_scores, '{}'::jsonb),
    now()
  )
  on conflict (student_id) do update set
    xp = greatest(public.student_progress.xp, excluded.xp),
    completed_chapters = array(
      select distinct unnest(public.student_progress.completed_chapters || excluded.completed_chapters)
      order by 1
    ),
    visited_chapters = array(
      select distinct unnest(public.student_progress.visited_chapters || excluded.visited_chapters)
      order by 1
    ),
    slides_read_ids = array(
      select distinct unnest(public.student_progress.slides_read_ids || excluded.slides_read_ids)
      order by 1
    ),
    checkpoints_passed_ids = array(
      select distinct unnest(public.student_progress.checkpoints_passed_ids || excluded.checkpoints_passed_ids)
      order by 1
    ),
    pyqs_solved_ids = case
      when p_pyqs is null then public.student_progress.pyqs_solved_ids
      else array(
        select distinct unnest(public.student_progress.pyqs_solved_ids || excluded.pyqs_solved_ids)
        order by 1
      )
    end,
    chapter_best_scores = (
      select coalesce(jsonb_object_agg(k, greatest(coalesce((public.student_progress.chapter_best_scores ->> k)::int, 0), coalesce((excluded.chapter_best_scores ->> k)::int, 0))), '{}'::jsonb)
      from (
        select distinct k from jsonb_object_keys(public.student_progress.chapter_best_scores) as k
        union
        select distinct k from jsonb_object_keys(excluded.chapter_best_scores) as k
      ) keys
    ),
    updated_at = now();
end;
$$;

-- 6. Update record_student_attempt: refresh last_seen_at so Teacher Portal shows live activity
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

  update public.students
  set last_seen_at = now()
  where id = p_student_id;

  insert into public.activity_attempts (
    student_id, chapter_id, module_type, activity_key,
    score, max_score, attempts_count, is_correct
  )
  values (
    p_student_id, p_chapter_id, p_module_type, left(trim(p_activity_key), 120),
    greatest(0, p_score), greatest(0, p_max_score), greatest(1, p_attempts_count), p_is_correct
  );
end;
$$;

-- 7. Upgrade get_teacher_roster to include notes, checkpoints, PYQs solved, created_at & updated_at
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

-- 8. Explicit least-privilege EXECUTE grants (remove implicit PUBLIC execute!)
revoke execute on function public.upsert_student_session(text, text, text) from public;
revoke execute on function public.sync_student_progress(uuid, uuid, integer, integer[], integer[], text[], text[], jsonb, text[]) from public;
revoke execute on function public.record_student_attempt(uuid, uuid, integer, text, text, integer, integer, integer, boolean) from public;
revoke execute on function public.get_public_leaderboard(integer) from public;
revoke execute on function public.get_teacher_roster() from public, anon;

grant execute on function public.upsert_student_session(text, text, text) to anon, authenticated;
grant execute on function public.sync_student_progress(uuid, uuid, integer, integer[], integer[], text[], text[], jsonb, text[]) to anon, authenticated;
grant execute on function public.record_student_attempt(uuid, uuid, integer, text, text, integer, integer, integer, boolean) to anon, authenticated;
grant execute on function public.get_public_leaderboard(integer) to anon, authenticated;
grant execute on function public.get_teacher_roster() to authenticated;
