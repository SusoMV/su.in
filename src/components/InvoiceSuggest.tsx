'use client';
import React, { useState } from 'react';
import { anyToText } from '@/lib/invoiceExtractors';
import { applyToMonthlyRegister, Concepto } from '@/lib/applySuggestion';
import { supabase } from '@/integrations/supabase/client';

type Suggestion = {
  concept: Concepto;
  amount_eur: number | string;
  month: number;
  year: number;
  provider?: string;
  invoice_number?: string;
  date_issue?: string;
};

const CONCEPTS: Concepto[] = [
  'Comunidade','Luz','Gas','Internet','Auga','Seguro','IBI','Hipoteca','Outros'
];

export default function InvoiceSuggest({ propertyId }: { propertyId: string }) {
  const [loading, setLoading] = useState(false);
  const [sugg, setSugg] = useState<Suggestion | null>(null);
  const [msg, setMsg] = useState<string>('');

  async function handleFile(file: File) {
    setMsg(''); setSugg(null); setLoading(true);
    try {
      // 1) OCR no navegador (PDF.js / Tesseract)
      const text = await anyToText(file);

      // 2) Invoca a EDGE FUNCTION de Supabase (invoice-extract) que chama a OpenAI
      const { data, error } = await supabase.functions.invoke('invoice-extract', {
        body: { text }
      });
      if (error) throw new Error(error.message || 'Erro extraendo datos');

      // 3) Gardamos suxestión editable
      setSugg({
        concept: (CONCEPTS.includes(data.concept) ? data.concept : 'Outros') as Concepto,
        amount_eur: Number(data.amount_eur || 0),
        month: Number(data.month || new Date().getMonth()+1),
        year: Number(data.year || new Date().getFullYear()),
        provider: data.provider,
        invoice_number: data.invoice_number,
        date_issue: data.date_issue
      });
    } catch (e:any) {
      setMsg(e.message || 'Erro no proceso');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border p-4">
      <div className="text-lg font-semibold">Facturas → Suxestión contable</div>

      <input
        type="file"
        accept="application/pdf,image/*"
        onChange={(e)=>{ const f = e.target.files?.[0]; if (f) void handleFile(f); }}
      />

      {loading && <div className="text-sm text-muted-foreground">Procesando…</div>}
      {msg && <div className="text-sm text-destructive">{msg}</div>}

      {sugg && (
        <div className="rounded-xl bg-muted/50 p-4 space-y-3">
          <div className="font-medium">Suxestión detectada (podes editar):</div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col text-sm">Concepto
              <select
                className="border rounded p-2 bg-background"
                value={sugg.concept}
                onChange={(e)=>setSugg(p=>p && ({...p, concept: e.target.value as Concepto}))}
              >
                {CONCEPTS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>

            <label className="flex flex-col text-sm">Importe (€)
              <input
                className="border rounded p-2 bg-background"
                type="number" step="0.01" min="0"
                value={sugg.amount_eur}
                onChange={(e)=>setSugg(p=>p && ({...p, amount_eur: Number(e.target.value)}))}
              />
            </label>

            <label className="flex flex-col text-sm">Mes
              <input
                className="border rounded p-2 bg-background"
                type="number" min="1" max="12"
                value={sugg.month}
                onChange={(e)=>setSugg(p=>p && ({...p, month: Number(e.target.value)}))}
              />
            </label>

            <label className="flex flex-col text-sm">Ano
              <input
                className="border rounded p-2 bg-background"
                type="number" min="2000" max="2100"
                value={sugg.year}
                onChange={(e)=>setSugg(p=>p && ({...p, year: Number(e.target.value)}))}
              />
            </label>
          </div>

          <div className="text-xs text-muted-foreground">
            {sugg.provider && <>Provedor: <b>{sugg.provider}</b> · </>}
            {sugg.invoice_number && <>Nº: <b>{sugg.invoice_number}</b> · </>}
            {sugg.date_issue && <>Data: <b>{sugg.date_issue}</b></>}
          </div>

          <div className="flex gap-2">
            <button
              className="rounded bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
              onClick={async ()=>{
                if (!sugg) return;
                setLoading(true); setMsg('');
                try {
                  await applyToMonthlyRegister({
                    propertyId,
                    concept: sugg.concept,
                    amount_eur: Number(sugg.amount_eur),
                    month: Number(sugg.month),
                    year: Number(sugg.year),
                    paid: false
                  });
                  setMsg('Aplicado ao rexistro mensual ✅');
                } catch (e:any) {
                  setMsg(e.message || 'Erro ao aplicar en Supabase');
                } finally {
                  setLoading(false);
                }
              }}
            >Aplicar</button>

            <button
              className="rounded border px-4 py-2 hover:bg-muted"
              onClick={()=>{ setSugg(null); setMsg('Suxestión descartada'); }}
            >Descartar</button>
          </div>
        </div>
      )}
    </div>
  );
}