-- Remove insecure anonymous access to monthly_register
DROP POLICY IF EXISTS "anon_all_monthly_register" ON public.monthly_register;