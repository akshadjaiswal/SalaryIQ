-- Enable RLS on analysis_cache
ALTER TABLE public.analysis_cache ENABLE ROW LEVEL SECURITY;

-- Allow anyone (anon + authenticated) to read cache entries
CREATE POLICY "analysis_cache_select_public"
  ON public.analysis_cache
  FOR SELECT
  TO public
  USING (true);

-- Allow anyone to insert new cache entries
CREATE POLICY "analysis_cache_insert_public"
  ON public.analysis_cache
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Allow anyone to update existing cache entries (upsert conflict path)
CREATE POLICY "analysis_cache_update_public"
  ON public.analysis_cache
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

-- No DELETE policy for anon/public.
-- service_role bypasses RLS entirely, so cleanExpiredCache (which uses
-- getServerSupabase with service_role key) can still delete expired rows.
