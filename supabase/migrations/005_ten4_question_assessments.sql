-- Change new assessments to ten one-mark questions with a fifteen-minute limit.
-- Keep completed five-question attempts readable for existing assessment history.

update public.skill_assessment_question_bank
set marks = 1, updated_at = now()
where marks <> 1;

alter table public.skill_assessment_question_bank
  drop constraint if exists skill_assessment_question_bank_marks_check;
alter table public.skill_assessment_question_bank
  add constraint skill_assessment_question_bank_marks_check check (marks = 1);

alter table public.skill_assessment_attempts
  drop constraint if exists skill_assessment_attempts_question_set_check;
alter table public.skill_assessment_attempts
  add constraint skill_assessment_attempts_question_set_check
  check (jsonb_typeof(question_set) = 'array' and jsonb_array_length(question_set) in (5, 10));

alter table public.skill_assessment_attempts
  drop constraint if exists skill_assessment_attempts_score_check;
alter table public.skill_assessment_attempts
  add constraint skill_assessment_attempts_score_check
  check (score is null or
    (jsonb_array_length(question_set) = 10 and score between 0 and 10) or
    (jsonb_array_length(question_set) = 5 and score between 0 and 20));

alter table public.skill_assessment_attempts
  drop constraint if exists skill_assessment_attempts_time_taken_seconds_check;
alter table public.skill_assessment_attempts
  add constraint skill_assessment_attempts_time_taken_seconds_check
  check (time_taken_seconds is null or
    (jsonb_array_length(question_set) = 10 and time_taken_seconds between 0 and 900) or
    (jsonb_array_length(question_set) = 5 and time_taken_seconds between 0 and 1200));

notify pgrst, 'reload schema';
