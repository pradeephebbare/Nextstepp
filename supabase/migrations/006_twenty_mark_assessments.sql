-- Five-level, 20-mark, 20-minute skill assessment system migration.
-- Self-contained and idempotent: safe to run on a fresh database (after migrations 001/002/003)
-- or on a database that already ran migrations 004/005.

create table if not exists public.skill_assessment_question_bank (
  id              text primary key,
  skill_id        text not null check (char_length(skill_id) between 1 and 120),
  skill_name      text not null default '',
  level           smallint not null check (level between 1 and 5),
  question_text   text not null check (char_length(question_text) between 5 and 3000),
  question_type   text not null check (question_type in ('multiple_choice', 'code_output', 'scenario')),
  options         jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4),
  correct_answer  smallint not null check (correct_answer between 0 and 3),
  marks           smallint not null check (marks between 1 and 4),
  explanation     text not null check (char_length(explanation) between 1 and 2000),
  difficulty      text not null check (difficulty in ('Very Easy', 'Easy', 'Medium', 'Hard', 'Very Hard')),
  topic           text not null check (char_length(topic) between 1 and 120),
  scenario        text not null default '',
  active          boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (skill_id, level, topic, id)
);

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'skill_assessment_question_bank' and column_name = 'skill_name'
  ) then
    alter table public.skill_assessment_question_bank add column skill_name text not null default '';
  end if;
end $$;

update public.skill_assessment_question_bank
set skill_name = skill_id
where skill_name = '';

alter table public.skill_assessment_question_bank
  drop constraint if exists skill_assessment_question_bank_question_type_check;
alter table public.skill_assessment_question_bank
  add constraint skill_assessment_question_bank_question_type_check
  check (question_type in ('multiple_choice', 'code_output', 'scenario'));

alter table public.skill_assessment_question_bank
  drop constraint if exists skill_assessment_question_bank_marks_check;
alter table public.skill_assessment_question_bank
  add constraint skill_assessment_question_bank_marks_check
  check (marks between 1 and 4);

create index if not exists skill_assessment_bank_lookup
  on public.skill_assessment_question_bank (skill_id, level, active);

create table if not exists public.skill_assessment_attempts (
  id                     uuid primary key,
  user_id                uuid not null references public.app_users (id) on delete cascade,
  skill_id               text not null check (char_length(skill_id) between 1 and 120),
  skill_name             text not null default '',
  level                  smallint not null check (level between 1 and 5),
  question_set           jsonb not null check (jsonb_typeof(question_set) = 'array' and jsonb_array_length(question_set) between 5 and 25),
  answers                jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object'),
  score                  smallint check (score between 0 and 20),
  passed                 boolean,
  started_at             timestamptz not null,
  submitted_at           timestamptz,
  time_taken_seconds     smallint check (time_taken_seconds between 0 and 1200),
  verified_skill_level   smallint not null default 0 check (verified_skill_level between 0 and 5),
  roadmap                jsonb not null default '{}'::jsonb check (jsonb_typeof(roadmap) = 'object'),
  practical_submission   jsonb,
  practical_validated_at timestamptz,
  created_at             timestamptz not null default now(),
  check ((submitted_at is null and score is null and passed is null) or
         (submitted_at is not null and score is not null and passed is not null))
);

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'skill_assessment_attempts' and column_name = 'skill_name'
  ) then
    alter table public.skill_assessment_attempts add column skill_name text not null default '';
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'skill_assessment_attempts' and column_name = 'practical_submission'
  ) then
    alter table public.skill_assessment_attempts add column practical_submission jsonb;
  end if;
end $$;

update public.skill_assessment_attempts
set skill_name = skill_id
where skill_name = '';

alter table public.skill_assessment_attempts
  drop constraint if exists skill_assessment_attempts_question_set_check;
alter table public.skill_assessment_attempts
  add constraint skill_assessment_attempts_question_set_check
  check (jsonb_typeof(question_set) = 'array' and jsonb_array_length(question_set) between 5 and 25);

alter table public.skill_assessment_attempts
  drop constraint if exists skill_assessment_attempts_score_check;
alter table public.skill_assessment_attempts
  add constraint skill_assessment_attempts_score_check
  check (score is null or score between 0 and 20);

alter table public.skill_assessment_attempts
  drop constraint if exists skill_assessment_attempts_time_taken_seconds_check;
alter table public.skill_assessment_attempts
  add constraint skill_assessment_attempts_time_taken_seconds_check
  check (time_taken_seconds is null or time_taken_seconds between 0 and 1200);

create table if not exists public.skill_assessment_settings (
  key         text primary key,
  value       jsonb not null check (jsonb_typeof(value) = 'object'),
  updated_at  timestamptz not null default now()
);

create index if not exists skill_assessment_history
  on public.skill_assessment_attempts (user_id, skill_id, started_at desc);

create unique index if not exists one_active_skill_assessment
  on public.skill_assessment_attempts (user_id, skill_id)
  where submitted_at is null;

alter table public.skill_assessment_question_bank enable row level security;
alter table public.skill_assessment_attempts enable row level security;
alter table public.skill_assessment_settings enable row level security;
revoke all on public.skill_assessment_question_bank, public.skill_assessment_attempts, public.skill_assessment_settings from anon, authenticated;
grant usage on schema public to service_role;
grant select, insert, update, delete on public.skill_assessment_question_bank, public.skill_assessment_attempts, public.skill_assessment_settings to service_role;

notify pgrst, 'reload schema';
