-- Shared realtime study rooms for Community mode.
-- The Node server performs authenticated mutations with the service-role key.

create table if not exists public.community_rooms (
  id              uuid primary key,
  title           text not null check (char_length(title) between 2 and 100),
  task            text not null check (char_length(task) between 2 and 240),
  created_by      uuid not null references public.app_users (id) on delete cascade,
  created_by_name text not null check (char_length(created_by_name) between 2 and 80),
  state           jsonb not null default '{}'::jsonb check (jsonb_typeof(state) = 'object'),
  version         integer not null default 0 check (version >= 0),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists community_rooms_updated
  on public.community_rooms (updated_at desc);

alter table public.community_rooms enable row level security;
revoke all on public.community_rooms from anon, authenticated;
grant usage on schema public to service_role;
grant select, insert, update, delete on public.community_rooms to service_role;

notify pgrst, 'reload schema';
