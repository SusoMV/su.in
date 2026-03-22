import { supabase } from "@/integrations/supabase/client";
import { InvoiceMeta, PisoId } from "./types";

export async function getSupabaseInvoices(propertyId: string): Promise<InvoiceMeta[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select('*')
    .eq('property_id', propertyId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching invoices:', error);
    return [];
  }

  return data.map(invoice => ({
    id: invoice.id,
    pisoId: propertyId as PisoId,
    titulo: invoice.provedor, // Using provedor as titulo for now
    provedor: invoice.provedor,
    categoria: invoice.categoria,
    mes: invoice.periodo_mes,
    ano: invoice.periodo_ano,
    importe: Number(invoice.importe),
    pagado: invoice.pagado,
    mime: 'application/pdf', // Default mime type
    filename: `${invoice.provedor}_${invoice.periodo_mes}_${invoice.periodo_ano}.pdf`,
    dataBase64: invoice.pdf_url || '', // Store URL instead of base64
    createdAt: invoice.created_at,
    confirmed: invoice.pagado
  }));
}

export async function addSupabaseInvoice(propertyId: string, invoice: Omit<InvoiceMeta, "id" | "pisoId" | "createdAt">): Promise<InvoiceMeta> {
  const { data, error } = await supabase
    .from('invoices')
    .insert({
      property_id: propertyId,
      provedor: invoice.provedor,
      categoria: invoice.categoria,
      periodo_mes: invoice.mes,
      periodo_ano: invoice.ano,
      importe: invoice.importe,
      data_emision: new Date().toISOString().split('T')[0],
      data_vencemento: new Date().toISOString().split('T')[0],
      pagado: invoice.pagado,
      pdf_url: invoice.dataBase64 // Store base64 or URL
    })
    .select()
    .single();

  if (error) {
    console.error('Error adding invoice:', error);
    throw error;
  }

  return {
    id: data.id,
    pisoId: propertyId as PisoId,
    titulo: data.provedor,
    provedor: data.provedor,
    categoria: data.categoria,
    mes: data.periodo_mes,
    ano: data.periodo_ano,
    importe: Number(data.importe),
    pagado: data.pagado,
    mime: invoice.mime,
    filename: invoice.filename,
    dataBase64: data.pdf_url || '',
    createdAt: data.created_at,
    confirmed: data.pagado
  };
}

export async function updateSupabaseInvoice(invoiceId: string, updates: Partial<InvoiceMeta>): Promise<void> {
  const updateData: any = {};
  
  if (updates.provedor !== undefined) updateData.provedor = updates.provedor;
  if (updates.categoria !== undefined) updateData.categoria = updates.categoria;
  if (updates.mes !== undefined) updateData.periodo_mes = updates.mes;
  if (updates.ano !== undefined) updateData.periodo_ano = updates.ano;
  if (updates.importe !== undefined) updateData.importe = updates.importe;
  if (updates.pagado !== undefined) updateData.pagado = updates.pagado;
  if (updates.dataBase64 !== undefined) updateData.pdf_url = updates.dataBase64;
  if (updates.confirmed !== undefined) updateData.pagado = updates.confirmed; // confirmed maps to pagado

  const { error } = await supabase
    .from('invoices')
    .update(updateData)
    .eq('id', invoiceId);

  if (error) {
    console.error('Error updating invoice:', error);
    throw error;
  }
}

export async function deleteSupabaseInvoice(invoiceId: string): Promise<void> {
  const { error } = await supabase
    .from('invoices')
    .delete()
    .eq('id', invoiceId);

  if (error) {
    console.error('Error deleting invoice:', error);
    throw error;
  }
}