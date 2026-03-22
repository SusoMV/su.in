import { supabase } from "@/integrations/supabase/client";

export type Concepto =
  | "Comunidade"
  | "Luz"
  | "Gas"
  | "Internet"
  | "Auga"
  | "Seguro"
  | "IBI"
  | "Hipoteca"
  | "Outros";

export async function applyToMonthlyRegister(params: {
  propertyId: string;
  concept: Concepto;
  amount_eur: number;
  month: number;
  year: number;
  paid?: boolean;
}): Promise<void> {
  const { propertyId, concept, amount_eur, month, year, paid = false } = params;

  // 1) Garantir rexistro (piso/ano/mes)
  const { error: e1 } = await supabase.rpc("ensure_monthly_register", {
    p_property_id: propertyId,
    p_year: year,
    p_month: month,
  });
  if (e1) throw e1;

  // 2) Sumar no concepto correspondente (redondeo a 2 decimais)
  const importe = Number(Number(amount_eur).toFixed(2));
  const { error: e2 } = await supabase.rpc("add_amount_to_concept", {
    p_property_id: propertyId,
    p_year: year,
    p_month: month,
    p_concept: concept,
    p_amount: importe,
    p_paid: paid,
  });
  if (e2) throw e2;
}
