-- Fix: Add RLS protection to financial summary views
-- Views in PostgreSQL don't support RLS policies, so we recreate them with security_invoker option
-- This makes views execute with the privileges of the calling user, respecting underlying table RLS

-- First, create security definer function to check property ownership
CREATE OR REPLACE FUNCTION public.user_owns_property(p_property_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM properties 
    WHERE id = p_property_id 
    AND owner_id = auth.uid()
  )
$$;

-- Drop existing views
DROP VIEW IF EXISTS public.v_annual_summary;
DROP VIEW IF EXISTS public.v_monthly_summary;

-- Recreate v_monthly_summary with security_invoker
-- This makes the view execute with caller's privileges, respecting RLS on transactions table
CREATE VIEW public.v_monthly_summary
WITH (security_invoker = true)
AS
SELECT 
  property_id,
  ano,
  mes,
  COALESCE(SUM(CASE WHEN tipo = 'Ingreso' THEN importe ELSE 0 END), 0) AS ingresos,
  COALESCE(SUM(CASE WHEN tipo = 'Gasto' THEN importe ELSE 0 END), 0) AS gastos,
  COALESCE(SUM(CASE WHEN tipo = 'Ingreso' THEN importe ELSE 0 END), 0) - 
    COALESCE(SUM(CASE WHEN tipo = 'Gasto' THEN importe ELSE 0 END), 0) AS beneficio
FROM transactions
GROUP BY property_id, ano, mes;

-- Recreate v_annual_summary with security_invoker
CREATE VIEW public.v_annual_summary
WITH (security_invoker = true)
AS
SELECT 
  property_id,
  ano,
  COALESCE(SUM(CASE WHEN tipo = 'Ingreso' THEN importe ELSE 0 END), 0) AS ingresos,
  COALESCE(SUM(CASE WHEN tipo = 'Gasto' THEN importe ELSE 0 END), 0) AS gastos,
  COALESCE(SUM(CASE WHEN tipo = 'Ingreso' THEN importe ELSE 0 END), 0) - 
    COALESCE(SUM(CASE WHEN tipo = 'Gasto' THEN importe ELSE 0 END), 0) AS beneficio
FROM transactions
GROUP BY property_id, ano;