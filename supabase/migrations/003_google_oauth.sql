-- EngineerPath AI: Google OAuth support.
-- Run ONCE in the Supabase SQL Editor after 001_init1.sql and 002_service2_role_grants.sql.
-- Safe to re-run: ALTER COLUMN IF NOT EXISTS is not valid syntax, so this checks first via DO block.

DO $$
BEGIN
  -- Add google_id column for linking Google accounts to app_users rows
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'app_users'
      AND column_name  = 'google_id'
  ) THEN
    ALTER TABLE public.app_users ADD COLUMN google_id text;
  END IF;

  -- A partial unique index: only enforces uniqueness among non-NULL values (allows multiple NULL rows)
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename  = 'app_users'
      AND indexname  = 'app_users_google_id_key'
  ) THEN
    CREATE UNIQUE INDEX app_users_google_id_key
      ON public.app_users (google_id)
      WHERE google_id IS NOT NULL;
  END IF;

  -- password_salt and password_hash must be nullable for Google-only accounts
  ALTER TABLE public.app_users ALTER COLUMN password_salt DROP NOT NULL;
  ALTER TABLE public.app_users ALTER COLUMN password_hash DROP NOT NULL;
END $$;

-- Refresh the PostgREST schema cache
NOTIFY pgrst, 'reload schema';
