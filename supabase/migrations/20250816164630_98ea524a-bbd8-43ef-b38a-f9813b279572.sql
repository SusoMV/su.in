-- Secure financial summary views by filtering to property ownership and using invoker security

-- 1) Recreate v_monthly_summary with ownership filter
DROP VIEW IF EXISTS public.v_monthly_summary;
CREATE VIEW public.v_monthly_summary
WITH (security_invoker = true, security_barrier = true)
AS
SELECT
  t.property_id,
  t.ano,
  t.mes,
  SUM(CASE WHEN t.tipo = 'Ingreso' THEN t.importe ELSE 0 END) AS ingresos,
  SUM(CASE WHEN t.tipo = 'Gasto' THEN t.importe ELSE 0 END) AS gastos,
  SUM(CASE WHEN t.tipo = 'Ingreso' THEN t.importe ELSE 0 END)
    - SUM(CASE WHEN t.tipo = 'Gasto' THEN t.importe ELSE 0 END) AS beneficio
FROM public.transactions t
JOIN public.properties p ON p.id = t.property_id
WHERE p.owner_id = auth.uid()
GROUP BY t.property_id, t.ano, t.mes;

COMMENT ON VIEW public.v_monthly_summary IS 'Monthly financial summary per property, restricted to rows owned by the current user (auth.uid()).';

-- 2) Recreate v_annual_summary with ownership filter
DROP VIEW IF EXISTS public.v_annual_summary;
CREATE VIEW public.v_annual_summary
WITH (security_invoker = true, security_barrier = true)
AS
SELECT
  t.property_id,
  t.ano,
  SUM(CASE WHEN t.tipo = 'Ingreso' THEN t.importe ELSE 0 END) AS ingresos,
  SUM(CASE WHEN t.tipo = 'Gasto' THEN t.importe ELSE 0 END) AS gastos,
  SUM(CASE WHEN t.tipo = 'Ingreso' THEN t.importe ELSE 0 END)
    - SUM(CASE WHEN t.tipo = 'Gasto' THEN t.importe ELSE 0 END) AS beneficio
FROM public.transactions t
JOIN public.properties p ON p.id = t.property_id
WHERE p.owner_id = auth.uid()
GROUP BY t.property_id, t.ano;

COMMENT ON VIEW public.v_annual_summary IS 'Annual financial summary per property, restricted to rows owned by the current user (auth.uid()).';

-- Optional: ensure only authenticated users can select the views (anon gets no rows anyway because auth.uid() is null)
REVOKE ALL ON public.v_monthly_summary FROM anon;
REVOKE ALL ON public.v_annual_summary FROM anon;
GRANT SELECT ON public.v_monthly_summary TO authenticated;
GRANT SELECT ON public.v_annual_summary TO authenticated;