-- Lock down analysis_cache writes to service_role only.
--
-- The prior migration (20260513000000_analysis_cache_rls.sql) granted
-- the `public` role unrestricted INSERT/UPDATE via USING (true)/WITH CHECK (true).
-- Because the anon key is shipped to every browser and cache_key was a
-- predictable, reversible encoding of user form input, this allowed anyone
-- to call the Supabase REST API directly and overwrite ai_response for any
-- cache_key -- poisoning results served to other users on a cache hit.
--
-- service_role bypasses RLS entirely, so application writes now go through
-- getServerSupabase() (see frontend/src/lib/supabase.ts) instead of the
-- public policies removed here. Public SELECT remains, since cache lookups
-- are still performed with the anon client.

DROP POLICY IF EXISTS "analysis_cache_insert_public" ON public.analysis_cache;
DROP POLICY IF EXISTS "analysis_cache_update_public" ON public.analysis_cache;
