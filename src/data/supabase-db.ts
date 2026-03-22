import { supabase } from "@/integrations/supabase/client";
import { Piso, MonthlyRecord, InvoiceMeta, AdItem, ConceptKey, ALL_CONCEPTS, Entry } from "./types";

// Properties (Pisos) management
export async function getSupabaseProperties(): Promise<Piso[]> {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('activo', true)
    .order('nome');
  
  if (error) {
    console.error('Error fetching properties:', error);
    return [];
  }
  
  return data.map(prop => ({
    id: prop.id,
    nome: prop.nome,
    enderezo: prop.enderezo
  }));
}

export async function addSupabaseProperty(nome: string, enderezo: string): Promise<Piso> {
  const { data, error } = await supabase
    .from('properties')
    .insert({
      nome: nome.trim(),
      enderezo: enderezo.trim(),
      renda_mensual_estimada: 0,
      activo: true
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Error adding property: ${error.message}`);
  }

  return {
    id: data.id,
    nome: data.nome,
    enderezo: data.enderezo
  };
}

export async function deleteSupabaseProperty(propertyId: string) {
  const { error } = await supabase
    .from('properties')
    .update({ activo: false })
    .eq('id', propertyId);

  if (error) {
    throw new Error(`Error deleting property: ${error.message}`);
  }
}

// Monthly records management using transactions table
export async function getSupabaseMonthlyRecord(propertyId: string, ano: number, mes: number): Promise<MonthlyRecord> {
  const { data: transactions, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('property_id', propertyId)
    .eq('ano', ano)
    .eq('mes', mes);

  if (error) {
    console.error('Error fetching transactions:', error);
  }

  // Convert transactions to MonthlyRecord format
  const entries: Record<ConceptKey, Entry> = {} as Record<ConceptKey, Entry>;
  ALL_CONCEPTS.forEach((concept) => {
    entries[concept] = { importe: 0, pagado: false, repercutir: false };
  });

  if (transactions) {
    transactions.forEach(tx => {
      const conceptKey = mapCategoryToConcept(tx.categoria);
      if (conceptKey && entries[conceptKey]) {
        entries[conceptKey] = {
          importe: Number(tx.importe),
          pagado: tx.pagado,
          repercutir: false // This info is not in current DB structure
        };
      }
    });
  }

  return {
    id: `${propertyId}-${ano}-${mes}`,
    pisoId: propertyId,
    ano,
    mes,
    entries,
    updatedAt: new Date().toISOString()
  };
}

export async function saveSupabaseMonthlyRecord(record: MonthlyRecord) {
  // This would require creating/updating transactions
  // For now, we'll implement basic structure
  console.log('Saving monthly record:', record);
}

function mapCategoryToConcept(categoria: string): ConceptKey | null {
  const mapping: Record<string, ConceptKey> = {
    'Ingresos aluguer': 'aluguer',
    'Hipoteca': 'hipoteca',
    'Comunidade': 'comunidade',
    'Luz': 'luz',
    'Gas': 'gas',
    'Internet': 'internet',
    'Auga': 'auga',
    'Seguro': 'seguro',
    'IBI': 'ibi'
  };
  return mapping[categoria] || null;
}

// Aggregate functions
export async function aggregateSupabaseGlobal(ano?: number, mes?: number) {
  let query = supabase
    .from('transactions')
    .select('tipo, importe');

  if (ano) {
    query = query.eq('ano', ano);
  }
  if (mes) {
    query = query.eq('mes', mes);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching aggregate data:', error);
    return { ingresos: 0, gastos: 0, gastosInquilino: 0 };
  }

  let ingresos = 0;
  let gastos = 0;

  if (data) {
    data.forEach(tx => {
      const amount = Number(tx.importe);
      if (tx.tipo === 'Ingreso') {
        ingresos += amount;
      } else if (tx.tipo === 'Gasto') {
        gastos += amount;
      }
    });
  }

  return {
    ingresos,
    gastos,
    gastosInquilino: 0 // Not implemented yet in current structure
  };
}

// New: monthly_register-backed persistence for Pisos
export async function getSupabaseMonthlyRegister(propertyUuid: string, ano: number, mes: number): Promise<MonthlyRecord> {
  const { data, error } = await supabase
    .from('monthly_register')
    .select('*')
    .eq('property_id', propertyUuid)
    .eq('year', ano)
    .eq('month', mes)
    .maybeSingle();

  if (error) {
    console.error('Error fetching monthly_register:', error);
  }

  const entries: Record<ConceptKey, Entry> = {} as Record<ConceptKey, Entry>;
  ALL_CONCEPTS.forEach((concept) => {
    entries[concept] = { importe: 0, pagado: false, repercutir: false };
  });

  if (data) {
    entries.aluguer = { importe: Number(data.aluguer || 0), pagado: !!data.aluguer_pagado, repercutir: false };
    entries.hipoteca = { importe: Number(data.hipoteca || 0), pagado: !!data.hipoteca_pagado, repercutir: !!data.hipoteca_repercutir };
    entries.comunidade = { importe: Number(data.comunidade || 0), pagado: !!data.comunidade_pagado, repercutir: !!data.comunidade_repercutir };
    entries.luz = { importe: Number(data.luz || 0), pagado: !!data.luz_pagado, repercutir: !!data.luz_repercutir };
    entries.gas = { importe: Number(data.gas || 0), pagado: !!data.gas_pagado, repercutir: !!data.gas_repercutir };
    entries.internet = { importe: Number(data.internet || 0), pagado: !!data.internet_pagado, repercutir: !!data.internet_repercutir };
    entries.auga = { importe: Number(data.auga || 0), pagado: !!data.auga_pagado, repercutir: !!data.auga_repercutir };
    entries.outros = { importe: Number(data.outros || 0), pagado: !!data.outros_pagado, repercutir: !!data.outros_repercutir };
    entries.seguro = { importe: Number(data.seguro || 0), pagado: !!data.seguro_pagado, repercutir: !!data.seguro_repercutir };
    entries.ibi = { importe: Number(data.ibi || 0), pagado: !!data.ibi_pagado, repercutir: !!data.ibi_repercutir };
  }

  return {
    id: `${propertyUuid}-${ano}-${mes}`,
    pisoId: propertyUuid, // Nota: la vista puede sobrescribir por el slug si lo necesita
    ano,
    mes,
    entries,
    updatedAt: new Date().toISOString()
  };
}

export async function saveSupabaseMonthlyRegister(propertyUuid: string, record: MonthlyRecord) {
  const payload: any = {
    property_id: propertyUuid,
    year: record.ano,
    month: record.mes,
    aluguer: Number(record.entries.aluguer?.importe || 0),
    aluguer_pagado: !!record.entries.aluguer?.pagado,
    hipoteca: Number(record.entries.hipoteca?.importe || 0),
    hipoteca_pagado: !!record.entries.hipoteca?.pagado,
    hipoteca_repercutir: !!record.entries.hipoteca?.repercutir,
    comunidade: Number(record.entries.comunidade?.importe || 0),
    comunidade_pagado: !!record.entries.comunidade?.pagado,
    comunidade_repercutir: !!record.entries.comunidade?.repercutir,
    luz: Number(record.entries.luz?.importe || 0),
    luz_pagado: !!record.entries.luz?.pagado,
    luz_repercutir: !!record.entries.luz?.repercutir,
    gas: Number(record.entries.gas?.importe || 0),
    gas_pagado: !!record.entries.gas?.pagado,
    gas_repercutir: !!record.entries.gas?.repercutir,
    internet: Number(record.entries.internet?.importe || 0),
    internet_pagado: !!record.entries.internet?.pagado,
    internet_repercutir: !!record.entries.internet?.repercutir,
    auga: Number(record.entries.auga?.importe || 0),
    auga_pagado: !!record.entries.auga?.pagado,
    auga_repercutir: !!record.entries.auga?.repercutir,
    outros: Number(record.entries.outros?.importe || 0),
    outros_pagado: !!record.entries.outros?.pagado,
    outros_repercutir: !!record.entries.outros?.repercutir,
    seguro: Number(record.entries.seguro?.importe || 0),
    seguro_pagado: !!record.entries.seguro?.pagado,
    seguro_repercutir: !!record.entries.seguro?.repercutir,
    ibi: Number(record.entries.ibi?.importe || 0),
    ibi_pagado: !!record.entries.ibi?.pagado,
    ibi_repercutir: !!record.entries.ibi?.repercutir,
  };

  // Buscar si existe ya el registro para actualizarlo
  const { data: existing, error: selectError } = await supabase
    .from('monthly_register')
    .select('id')
    .eq('property_id', propertyUuid)
    .eq('year', record.ano)
    .eq('month', record.mes)
    .maybeSingle();

  if (selectError) {
    console.error('Error checking existing monthly_register:', selectError);
  }

  if (existing?.id) {
    const { error: updateError } = await supabase
      .from('monthly_register')
      .update(payload)
      .eq('id', existing.id);
    if (updateError) throw new Error(`Error updating monthly_register: ${updateError.message}`);
  } else {
    const { error: insertError } = await supabase
      .from('monthly_register')
      .insert(payload);
    if (insertError) throw new Error(`Error inserting monthly_register: ${insertError.message}`);
  }
}

// List all monthly registers with optional filtering
export async function listSupabaseMonthlyRegisters(filter?: { ano?: number; pisoId?: string }) {
  let query = supabase
    .from('monthly_register')
    .select('*');

  if (filter?.ano) {
    query = query.eq('year', filter.ano);
  }
  if (filter?.pisoId) {
    query = query.eq('property_id', filter.pisoId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching monthly registers:', error);
    return [];
  }

  if (!data) {
    return [];
  }

  // Convert to MonthlyRecord format
  return data.map(record => {
    const entries: Record<ConceptKey, Entry> = {} as Record<ConceptKey, Entry>;
    ALL_CONCEPTS.forEach((concept) => {
      entries[concept] = { importe: 0, pagado: false, repercutir: false };
    });

    entries.aluguer = { importe: Number(record.aluguer || 0), pagado: !!record.aluguer_pagado, repercutir: false };
    entries.hipoteca = { importe: Number(record.hipoteca || 0), pagado: !!record.hipoteca_pagado, repercutir: !!record.hipoteca_repercutir };
    entries.comunidade = { importe: Number(record.comunidade || 0), pagado: !!record.comunidade_pagado, repercutir: !!record.comunidade_repercutir };
    entries.luz = { importe: Number(record.luz || 0), pagado: !!record.luz_pagado, repercutir: !!record.luz_repercutir };
    entries.gas = { importe: Number(record.gas || 0), pagado: !!record.gas_pagado, repercutir: !!record.gas_repercutir };
    entries.internet = { importe: Number(record.internet || 0), pagado: !!record.internet_pagado, repercutir: !!record.internet_repercutir };
    entries.auga = { importe: Number(record.auga || 0), pagado: !!record.auga_pagado, repercutir: !!record.auga_repercutir };
    entries.outros = { importe: Number(record.outros || 0), pagado: !!record.outros_pagado, repercutir: !!record.outros_repercutir };
    entries.seguro = { importe: Number(record.seguro || 0), pagado: !!record.seguro_pagado, repercutir: !!record.seguro_repercutir };
    entries.ibi = { importe: Number(record.ibi || 0), pagado: !!record.ibi_pagado, repercutir: !!record.ibi_repercutir };

    return {
      id: `${record.property_id}-${record.year}-${record.month}`,
      pisoId: record.property_id,
      ano: record.year,
      mes: record.month,
      entries,
      updatedAt: new Date().toISOString()
    };
  });
}

// New aggregation function that reads from monthly_register table (where Pisos page saves)
export async function aggregateSupabaseMonthlyRegister(ano?: number, mes?: number) {
  let query = supabase
    .from('monthly_register')
    .select('*');

  if (ano) {
    query = query.eq('year', ano);
  }
  if (mes) {
    query = query.eq('month', mes);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching monthly register data:', error);
    return { ingresos: 0, gastos: 0, gastosInquilino: 0 };
  }

  let ingresos = 0;
  let gastos = 0;
  let gastosInquilino = 0;

  if (data) {
    data.forEach(record => {
      // Income
      ingresos += Number(record.aluguer || 0);
      
      // Expenses
      const expenseCategories = ['hipoteca', 'comunidade', 'luz', 'gas', 'internet', 'auga', 'outros', 'seguro', 'ibi'];
      expenseCategories.forEach(category => {
        const amount = Number(record[category] || 0);
        gastos += amount;
        
        // Gastos do inquilino: sumar só os que teñen repercutir = true
        const shouldChargeToTenant = !!record[`${category}_repercutir`];
        if (shouldChargeToTenant) {
          gastosInquilino += amount;
        }
      });
    });
  }

  return {
    ingresos,
    gastos,
    gastosInquilino
  };
}
