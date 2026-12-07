-- EngineerPath AI: initial schema.
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
--
-- Design notes (simple English):
--  * The Node server is the ONLY thing that talks to these tables, using the secret
--    service-role key. The browser never connects to the database directly.
--  * Row Level Security (RLS) is turned ON and NO policies are created for the public
--    "anon" and "authenticated" roles. That means anyone holding the public Supabase key
--    can read nothing and write nothing. Do not add permissive policies to "fix" errors.
--  * Each student's data is isolated because the server always filters by the user id it
--    read from the signed session cookie, never from anything the browser sends.

create table public.app_users (
  id               uuid primary key,
  name             text not null check (char_length(name) between 2 and 80),
  email            text not null check (email = lower(email) and char_length(email) <= 254),
  password_salt    text not null,
  password_hash    text not null,                       -- scrypt hash, never the plain password
  role             text not null default 'student' check (role in ('student', 'mentor', 'admin')),
  prefs            jsonb not null default '{"notify": false}'::jsonb check (jsonb_typeof(prefs) = 'object'),
  plans            jsonb not null default '[]'::jsonb  check (jsonb_typeof(plans) = 'array'),
  session_version  integer not null default 0,          -- bumped on password change to sign out other devices
  reset_hash       text,                                -- HMAC of the 6-digit reset code, not the code itself
  reset_expires_at timestamptz,
  reset_attempts   integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create unique index app_users_email_key on public.app_users (email);

-- One row per student: profile, skills, roadmap progress, assessment scores and preferences,
-- stored exactly as the app already keeps them (the "careermap_v2" object that used to live
-- only in the browser's localStorage).
create table public.student_state (
  user_id    uuid primary key references public.app_users (id) on delete cascade,
  state      jsonb not null check (jsonb_typeof(state) = 'object'),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create trigger app_users_updated_at     before update on public.app_users     for each row execute function public.set_updated_at();
create trigger student_state_updated_at before update on public.student_state for each row execute function public.set_updated_at();

alter table public.app_users     enable row level security;
alter table public.student_state enable row level security;
revoke all on public.app_users, public.student_state from anon, authenticated;
-- The service-role key bypasses RLS, which is how the server reads and writes.
