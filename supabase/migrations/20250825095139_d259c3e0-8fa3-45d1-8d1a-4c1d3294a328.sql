-- Remove insecure anonymous access to invoices
DROP POLICY IF EXISTS "anon_all_invoices" ON public.invoices;