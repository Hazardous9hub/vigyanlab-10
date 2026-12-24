-- VigyanLab 10 — Migration 003: Grant SELECT on student tables to authenticated teachers

grant usage on schema public to authenticated;
grant select on public.students, public.student_progress, public.activity_attempts to authenticated;
