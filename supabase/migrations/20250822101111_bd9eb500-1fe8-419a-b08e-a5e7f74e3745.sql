-- Resta o importe do concepto e opcionalmente resetea o pagado
CREATE OR REPLACE FUNCTION remove_amount_from_concept(
  p_property_id uuid, p_year int, p_month int,
  p_concept text, p_amount numeric, p_reset_paid boolean default true
) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM ensure_monthly_register(p_property_id, p_year, p_month);
  UPDATE monthly_register
  SET
    hipoteca   = CASE WHEN lower(p_concept)='hipoteca'   THEN greatest(coalesce(hipoteca,0)-p_amount,0)   ELSE hipoteca END,
    comunidade = CASE WHEN lower(p_concept) IN ('comunidade','comunidad') THEN greatest(coalesce(comunidade,0)-p_amount,0) ELSE comunidade END,
    luz        = CASE WHEN lower(p_concept)='luz'        THEN greatest(coalesce(luz,0)-p_amount,0)        ELSE luz END,
    gas        = CASE WHEN lower(p_concept)='gas'        THEN greatest(coalesce(gas,0)-p_amount,0)        ELSE gas END,
    internet   = CASE WHEN lower(p_concept)='internet'   THEN greatest(coalesce(internet,0)-p_amount,0)   ELSE internet END,
    auga       = CASE WHEN lower(p_concept) IN ('auga','agua') THEN greatest(coalesce(auga,0)-p_amount,0) ELSE auga END,
    outros     = CASE WHEN lower(p_concept) IN ('outros','otros') THEN greatest(coalesce(outros,0)-p_amount,0) ELSE outros END,
    seguro     = CASE WHEN lower(p_concept)='seguro'     THEN greatest(coalesce(seguro,0)-p_amount,0)     ELSE seguro END,
    ibi        = CASE WHEN lower(p_concept)='ibi'        THEN greatest(coalesce(ibi,0)-p_amount,0)        ELSE ibi END,

    hipoteca_pagado   = CASE WHEN lower(p_concept)='hipoteca'   AND p_reset_paid THEN false ELSE hipoteca_pagado END,
    comunidade_pagado = CASE WHEN lower(p_concept) IN ('comunidade','comunidad') AND p_reset_paid THEN false ELSE comunidade_pagado END,
    luz_pagado        = CASE WHEN lower(p_concept)='luz'        AND p_reset_paid THEN false ELSE luz_pagado END,
    gas_pagado        = CASE WHEN lower(p_concept)='gas'        AND p_reset_paid THEN false ELSE gas_pagado END,
    internet_pagado   = CASE WHEN lower(p_concept)='internet'   AND p_reset_paid THEN false ELSE internet_pagado END,
    auga_pagado       = CASE WHEN lower(p_concept) IN ('auga','agua') AND p_reset_paid THEN false ELSE auga_pagado END,
    outros_pagado     = CASE WHEN lower(p_concept) IN ('outros','otros') AND p_reset_paid THEN false ELSE outros_pagado END,
    seguro_pagado     = CASE WHEN lower(p_concept)='seguro'     AND p_reset_paid THEN false ELSE seguro_pagado END,
    ibi_pagado        = CASE WHEN lower(p_concept)='ibi'        AND p_reset_paid THEN false ELSE ibi_pagado END
  WHERE property_id=p_property_id AND year=p_year AND month=p_month;
END $$;