-- Non-destructive policies for server-verified marketplace administrators.
DO $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='products' AND policyname='products_admin_select') THEN
  CREATE POLICY products_admin_select ON public.products FOR SELECT TO authenticated
  USING ((SELECT COALESCE(auth.jwt() -> 'app_metadata' ->> 'meg_role',''))='admin');
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='products' AND policyname='products_admin_update') THEN
  CREATE POLICY products_admin_update ON public.products FOR UPDATE TO authenticated
  USING ((SELECT COALESCE(auth.jwt() -> 'app_metadata' ->> 'meg_role',''))='admin')
  WITH CHECK ((SELECT COALESCE(auth.jwt() -> 'app_metadata' ->> 'meg_role',''))='admin');
 END IF;
END $$;
