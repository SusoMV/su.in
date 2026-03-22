-- Corrective migration: remove trigger on reserved auth schema and refine functions

-- 1) Drop the validate email trigger on auth.users (avoid modifying reserved schemas)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger t
    JOIN pg_class c ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE t.tgname = 'validate_email_on_signup' AND n.nspname = 'auth'
  ) THEN
    DROP TRIGGER validate_email_on_signup ON auth.users;
  END IF;
EXCEPTION WHEN undefined_table THEN
  -- auth.users might not be accessible in some contexts; ignore
  NULL;
END $$;

-- 2) Drop the helper function if it exists (no longer needed)
DROP FUNCTION IF EXISTS public.validate_allowed_email() CASCADE;

-- 3) Ensure insert_monthly_transactions_2025 has a fixed search_path
CREATE OR REPLACE FUNCTION public.insert_monthly_transactions_2025()
RETURNS void
LANGUAGE plpgsql
SET search_path = public
AS $function$
DECLARE
  prop_id UUID;
  prop_name TEXT;
  month_num INTEGER;
  month_date DATE;
BEGIN
  -- Para cada propiedade
  FOR prop_id, prop_name IN 
    SELECT id, nome FROM public.properties
  LOOP
    -- Para cada mes de 2025
    FOR month_num IN 1..12 LOOP
      month_date := make_date(2025, month_num, 1);
      
      -- Ingresos de aluguer
      IF prop_name = 'Lugo' THEN
        INSERT INTO public.transactions (property_id, ano, mes, data, tipo, categoria, importe, pagado)
        VALUES (prop_id, 2025, month_num, month_date, 'Ingreso', 'Ingresos aluguer', 470.00, true);
      ELSIF prop_name = 'Vilalba' THEN
        INSERT INTO public.transactions (property_id, ano, mes, data, tipo, categoria, importe, pagado)
        VALUES (prop_id, 2025, month_num, month_date, 'Ingreso', 'Ingresos aluguer', 420.00, true);
      END IF;
      
      -- Gastos por propiedade
      IF prop_name = 'Vilagarcía' THEN
        INSERT INTO public.transactions (property_id, ano, mes, data, tipo, categoria, importe, pagado) VALUES
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Hipoteca', 330.47, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Comunidade', 43.11, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Luz', 30.00, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Internet', 15.00, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Auga', 10.55, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Gas', 6.00, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Seguro', 20.74, true);
      ELSIF prop_name = 'Lugo' THEN
        INSERT INTO public.transactions (property_id, ano, mes, data, tipo, categoria, importe, pagado) VALUES
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Hipoteca', 239.29, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Comunidade', 59.86, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Derramas', 57.55, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Seguro', 19.59, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Luz', 0.00, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Internet', 0.00, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Auga', 0.00, true);
      ELSIF prop_name = 'Vilalba' THEN
        INSERT INTO public.transactions (property_id, ano, mes, data, tipo, categoria, importe, pagado) VALUES
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Hipoteca', 269.83, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Comunidade', 33.00, true),
        (prop_id, 2025, month_num, month_date, 'Gasto', 'Seguro', 18.63, true);
      END IF;
    END LOOP;
  END LOOP;
END;
$function$;