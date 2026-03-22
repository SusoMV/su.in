-- Fix the revert_invoice function to properly handle confirmed invoices
CREATE OR REPLACE FUNCTION revert_invoice(p_invoice_id uuid)
RETURNS json LANGUAGE plpgsql AS $$
DECLARE 
  v invoices%rowtype;
  v_confirmed boolean := false;
BEGIN
  SELECT * INTO v FROM invoices WHERE id = p_invoice_id;
  IF NOT FOUND THEN
    RETURN json_build_object('ok', false, 'reason', 'not_found');
  END IF;

  -- Check if invoice was confirmed (pagado = true means confirmed)
  IF v.pagado = true THEN
    v_confirmed := true;
    PERFORM ensure_monthly_register(v.property_id, v.periodo_ano, v.periodo_mes);
    PERFORM remove_amount_from_concept(
      v.property_id, 
      v.periodo_ano, 
      v.periodo_mes,
      CASE 
        WHEN lower(v.categoria) IN ('hipoteca') THEN 'hipoteca'
        WHEN lower(v.categoria) IN ('comunidade', 'comunidad') THEN 'comunidade'
        WHEN lower(v.categoria) IN ('luz') THEN 'luz'
        WHEN lower(v.categoria) IN ('gas') THEN 'gas'
        WHEN lower(v.categoria) IN ('internet') THEN 'internet'
        WHEN lower(v.categoria) IN ('auga', 'agua') THEN 'auga'
        WHEN lower(v.categoria) IN ('seguro') THEN 'seguro'
        WHEN lower(v.categoria) IN ('ibi') THEN 'ibi'
        ELSE 'outros'
      END,
      coalesce(v.importe, 0), 
      true  -- reset paid status to false
    );
  END IF;

  RETURN json_build_object('ok', true, 'reverted', v_confirmed);
END $$;