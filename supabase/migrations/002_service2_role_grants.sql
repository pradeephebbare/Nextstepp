-- Run AFTER 001_init1.sql, in the SQL Editor of the same Supabase project. Safe to run more than once. Deletes nothing.
--
-- Why: the server reaches the tables through Supabase's REST API as the "service_role".
--  * The GRANT lines make sure that role may use the two tables (newer Supabase projects do not always
--    expose new tables to the API automatically).
--  * NOTIFY tells the API to reload its list of tables right now. If the API's list is stale you get
--    "404 ... PGRST205 Could not find the table" even though the table exists.
-- The public "anon" and "authenticated" roles get NOTHING; row level security stays on.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.app_users, public.student_state to service_role;
notify pgrst, 'reload schema';
