-- VigyanLab 10 — Migration 006: Bounds Checks, Rate Limits, Generic Auth Errors & Leaderboard Anonymization

-- 1. Generic error messages on student upsert to prevent phone/email enumeration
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

  -- Single generic error prevents callers from probing which phone or email exists.
  if (v_phone_owner is not null and (v_email_owner is null or v_phone_owner <> v_email_owner))
     or (v_email_owner is not null and v_phone_owner is null) then
    raise exception 'Could not sign in with this phone number and email. Please check both details and try again.';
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

-- 2. Bounds checks + throttled last_seen_at updates on sync_student_progress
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
declare
  v_safe_xp integer := greatest(0, least(25000, coalesce(p_xp, 0)));
  v_safe_completed integer[] := array(
    select distinct x from unnest(coalesce(p_completed, '{}')) as x
    where x between 1 and 13
    order by 1
  );
  v_safe_visited integer[] := array(
    select distinct x from unnest(coalesce(p_visited, '{}')) as x
    where x between 1 and 13
    order by 1
  );
begin
  if not exists (
    select 1 from public.students
    where id = p_student_id and session_token = p_session_token
  ) then
    raise exception 'Invalid student session';
  end if;

  if coalesce(array_length(p_slides, 1), 0) > 500
     or coalesce(array_length(p_checkpoints, 1), 0) > 500
     or coalesce(array_length(p_pyqs, 1), 0) > 500 then
    raise exception 'Progress payload exceeds allowed limits';
  end if;

  -- Skip redundant writes when last_seen_at was already refreshed in the last 30 seconds.
  update public.students
  set last_seen_at = now()
  where id = p_student_id
    and last_seen_at < now() - interval '30 seconds';

  insert into public.student_progress (
    student_id, xp, completed_chapters, visited_chapters,
    slides_read_ids, checkpoints_passed_ids, pyqs_solved_ids, chapter_best_scores, updated_at
  )
  values (
    p_student_id,
    least(v_safe_xp, 2000),
    v_safe_completed,
    v_safe_visited,
    coalesce(p_slides, '{}'),
    coalesce(p_checkpoints, '{}'),
    coalesce(p_pyqs, '{}'),
    coalesce(p_best_scores, '{}'::jsonb),
    now()
  )
  on conflict (student_id) do update set
    -- Allow up to +2000 XP increase per sync to block arbitrary DevTools score inflation.
    xp = greatest(
      public.student_progress.xp,
      least(25000, least(excluded.xp, public.student_progress.xp + 2000))
    ),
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
      limit 500
    ),
    checkpoints_passed_ids = array(
      select distinct unnest(public.student_progress.checkpoints_passed_ids || excluded.checkpoints_passed_ids)
      order by 1
      limit 500
    ),
    pyqs_solved_ids = case
      when p_pyqs is null then public.student_progress.pyqs_solved_ids
      else array(
        select distinct unnest(public.student_progress.pyqs_solved_ids || excluded.pyqs_solved_ids)
        order by 1
        limit 500
      )
    end,
    chapter_best_scores = (
      select coalesce(jsonb_object_agg(
        k,
        least(1000, greatest(
          coalesce((public.student_progress.chapter_best_scores ->> k)::int, 0),
          coalesce((excluded.chapter_best_scores ->> k)::int, 0)
        ))
      ), '{}'::jsonb)
      from (
        select distinct k from jsonb_object_keys(public.student_progress.chapter_best_scores) as k
        union
        select distinct k from jsonb_object_keys(excluded.chapter_best_scores) as k
      ) keys
      where k ~ '^([1-9]|1[0-3])$'
    ),
    updated_at = now();
end;
$$;

-- 3. Bounds checks + per-student rate limit (60 attempts/min) on record_student_attempt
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
declare
  v_recent_count integer;
  v_safe_max integer := greatest(0, least(1000, coalesce(p_max_score, 100)));
  v_safe_score integer := greatest(0, least(greatest(v_safe_max, 100), coalesce(p_score, 0)));
begin
  if not exists (
    select 1 from public.students
    where id = p_student_id and session_token = p_session_token
  ) then
    raise exception 'Invalid student session';
  end if;

  if p_chapter_id is null or p_chapter_id < 1 or p_chapter_id > 13 then
    raise exception 'Invalid chapter ID';
  end if;

  select count(*) into v_recent_count
  from public.activity_attempts
  where student_id = p_student_id
    and created_at >= now() - interval '1 minute';

  if v_recent_count >= 60 then
    raise exception 'Too many activity logs in a short time. Please slow down and retry.';
  end if;

  update public.students
  set last_seen_at = now()
  where id = p_student_id
    and last_seen_at < now() - interval '30 seconds';

  insert into public.activity_attempts (
    student_id, chapter_id, module_type, activity_key,
    score, max_score, attempts_count, is_correct
  )
  values (
    p_student_id,
    p_chapter_id,
    p_module_type,
    left(trim(coalesce(p_activity_key, 'activity')), 120),
    v_safe_score,
    v_safe_max,
    greatest(1, least(500, coalesce(p_attempts_count, 1))),
    coalesce(p_is_correct, false)
  );
end;
$$;

-- 4. Anonymize student names on public leaderboard ("Aarav Sharma" -> "Aarav S.")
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
    case
      when strpos(trim(s.name), ' ') > 0 then
        split_part(trim(s.name), ' ', 1) || ' ' ||
        left(regexp_replace(trim(s.name), '^.*\s+', ''), 1) || '.'
      else split_part(trim(s.name), ' ', 1)
    end as student_name,
    p.xp,
    coalesce(array_length(p.completed_chapters, 1), 0) as completed_count
  from public.student_progress p
  join public.students s on s.id = p.student_id
  order by p.xp desc, completed_count desc
  limit greatest(1, least(50, p_limit));
$$;

revoke execute on function public.upsert_student_session(text, text, text) from public;
revoke execute on function public.sync_student_progress(uuid, uuid, integer, integer[], integer[], text[], text[], jsonb, text[]) from public;
revoke execute on function public.record_student_attempt(uuid, uuid, integer, text, text, integer, integer, integer, boolean) from public;
revoke execute on function public.get_public_leaderboard(integer) from public;

grant execute on function public.upsert_student_session(text, text, text) to anon, authenticated;
grant execute on function public.sync_student_progress(uuid, uuid, integer, integer[], integer[], text[], text[], jsonb, text[]) to anon, authenticated;
grant execute on function public.record_student_attempt(uuid, uuid, integer, text, text, integer, integer, integer, boolean) to anon, authenticated;
grant execute on function public.get_public_leaderboard(integer) to anon, authenticated;
