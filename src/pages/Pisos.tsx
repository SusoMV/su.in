import { useEffect, useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import CurrencyInput from "@/components/CurrencyInput";
import MonthYearPicker from "@/components/MonthYearPicker";
import KpiCard from "@/components/KpiCard";
import { Head } from "@/components/Head";
import { formatCurrency, monthNamesGl } from "@/lib/format";
import { getPisos, getMonthlyRecord, saveMonthlyRecord, sumFor } from "@/data/localdb";
import { getSupabaseProperties, getSupabaseMonthlyRegister, saveSupabaseMonthlyRegister } from "@/data/supabase-db";
import { ConceptKey, MonthlyRecord, Piso } from "@/data/types";
import { useToast } from "@/hooks/use-toast";
const conceptLabels: Record<ConceptKey, string> = {
  aluguer: "Aluguer percibido",
  hipoteca: "Hipoteca",
  comunidade: "Comunidade",
  luz: "Luz",
  gas: "Gas",
  internet: "Internet",
  auga: "Auga",
  outros: "Outros gastos",
  seguro: "Seguro",
  ibi: "IBI"
};
const expenseKeys: ConceptKey[] = ["hipoteca", "comunidade", "luz", "gas", "internet", "auga", "outros", "seguro", "ibi"];
export default function Pisos() {
  const {
    toast
  } = useToast();
  const [pisos, setPisos] = useState<Piso[]>([]);
  const [selected, setSelected] = useState<string>("vilagarcia");
  const [ano, setAno] = useState<number>(new Date().getFullYear());
  const [mes, setMes] = useState<number>(new Date().getMonth() + 1);
  const [record, setRecord] = useState<MonthlyRecord | null>(null);
  const [supabaseIdBySlug, setSupabaseIdBySlug] = useState<Record<string, string>>({});
  const loadMonthlyRecord = async (pisoId: string, year: number, month: number) => {
    console.log(`Loading monthly record for ${pisoId}, ${year}-${month}`);
    const uuid = supabaseIdBySlug[pisoId];
    let loadedRecord: MonthlyRecord | null = null;
    if (uuid) {
      console.log(`Using Supabase UUID: ${uuid}`);
      const supabaseRecord = await getSupabaseMonthlyRegister(uuid, year, month);
      if (supabaseRecord) {
        console.log('Loaded from Supabase:', supabaseRecord);
        loadedRecord = { ...supabaseRecord, pisoId };
      }
    }
    if (!loadedRecord) {
      console.log('Loading from local storage');
      const localRecord = await getMonthlyRecord(pisoId, year, month);
      loadedRecord = { ...localRecord, pisoId };
    }

    if (year === 2026) {
      const isCompletelyEmpty = Object.values(loadedRecord.entries).every(e => !e.importe);
      if (isCompletelyEmpty) {
        if (pisoId === "lugo") {
          loadedRecord.entries.aluguer = { importe: 470, pagado: true, repercutir: false };
          loadedRecord.entries.hipoteca = { importe: 239.29, pagado: true, repercutir: false };
          loadedRecord.entries.comunidade = { importe: 59.86, pagado: true, repercutir: false };
          loadedRecord.entries.outros = { importe: 57.55, pagado: true, repercutir: false };
        } else if (pisoId === "vilagarcia") {
          loadedRecord.entries.hipoteca = { importe: 330.47, pagado: true, repercutir: false };
          loadedRecord.entries.comunidade = { importe: 43.11, pagado: true, repercutir: false };
        } else if (pisoId === "vilalba") {
          loadedRecord.entries.aluguer = { importe: 420, pagado: true, repercutir: false };
          loadedRecord.entries.hipoteca = { importe: 269.83, pagado: true, repercutir: false };
          loadedRecord.entries.comunidade = { importe: 33.00, pagado: true, repercutir: false };
        }
      }
    }

    setRecord(loadedRecord);
  };

  // Auto-refresh when storage event fired from Facturas
  useEffect(() => {
    const onCustomEvent = (e: CustomEvent) => {
      console.log('Custom monthly refresh triggered, reloading data...');
      if (selected && ano && mes) {
        loadMonthlyRecord(selected, ano, mes);
      }
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'monthly_refresh') {
        console.log('Storage monthly refresh triggered, reloading data...');
        if (selected && ano && mes) {
          loadMonthlyRecord(selected, ano, mes);
        }
      }
    };

    // Listen for both custom events (same tab) and storage events (different tabs)
    window.addEventListener('monthly_refresh', onCustomEvent as EventListener);
    window.addEventListener('storage', onStorage);
    
    return () => {
      window.removeEventListener('monthly_refresh', onCustomEvent as EventListener);
      window.removeEventListener('storage', onStorage);
    };
  }, [selected, ano, mes, supabaseIdBySlug]);

  useEffect(() => {
    // Try Supabase first, fallback to local storage
    getSupabaseProperties().then(supabasePisos => {
      if (supabasePisos.length > 0) {
        // Normalize Supabase IDs to stable slugs (match local IDs) to ensure persistence across sessions
        const normalize = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/\s+/g, "-");
        const withSlugId = supabasePisos.map(p => ({ ...p, id: normalize(p.nome) }));
        setPisos(withSlugId);
        // Map slug -> Supabase UUID
        const idMap: Record<string, string> = {};
        supabasePisos.forEach(p => { idMap[normalize(p.nome)] = p.id; });
        setSupabaseIdBySlug(idMap);
        if (withSlugId.length && !withSlugId.find(x => x.id === selected)) setSelected(withSlugId[0].id);
      } else {
        getPisos().then(p => {
          setPisos(p);
          if (p.length && !p.find(x => x.id === selected)) setSelected(p[0].id);
        });
      }
    }).catch(() => {
      getPisos().then(p => {
        setPisos(p);
        if (p.length && !p.find(x => x.id === selected)) setSelected(p[0].id);
      });
    });
  }, []);

  useEffect(() => {
    if (selected) {
      loadMonthlyRecord(selected, ano, mes);
    }
  }, [selected, supabaseIdBySlug, ano, mes]);
  const showInternet = selected === "vilagarcia";
  const headerKpis = async () => record ? await sumFor(record) : {
    ingresos: 0,
    gastos: 0,
    gastosInquilino: 0,
    beneficio: 0
  };
  return <div className="space-y-6">
      <Head title="Pisos · Contabilidade e Alugueres" description="Táboas mensuais por piso con ingresos, gastos e repercusión ao inquilino." />
      <h1 className="text-2xl font-bold">Pisos</h1>

      <Tabs value={selected} onValueChange={setSelected} className="w-full">
        <TabsList className="flex w-full overflow-x-auto">
          {pisos.map(p => <TabsTrigger key={p.id} value={p.id} className="whitespace-nowrap flex-1 min-w-[120px]">{p.nome}</TabsTrigger>)}
        </TabsList>
        
        <div className="flex items-center justify-center mt-4 pt-4" style={{
        borderTop: '1px dashed #0070C060',
        borderImageSlice: '0 0 1 0',
        borderImageRepeat: 'space'
      }}>
          <MonthYearPicker mes={mes} ano={ano} onChange={({
          mes: m,
          ano: a
        }) => {
          if (m) setMes(m);
          if (a) setAno(a);
        }} />
        </div>
        {pisos.map(p => <TabsContent key={p.id} value={p.id}>
            {record && record.pisoId === p.id && <div className="space-y-4">
                <div className="mt-4 pt-4" style={{
            borderTop: '1px dashed #0070C060',
            borderImageSlice: '0 0 1 0',
            borderImageRepeat: 'space'
          }}></div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  {(() => {
              const s = {
                ingresos: 0,
                gastos: 0,
                gastosInquilino: 0,
                beneficio: 0
              };
              const e = record;
              const income = e.entries.aluguer.importe || 0;
              const gastos = expenseKeys.reduce((acc, k) => acc + (e.entries[k]?.importe || 0), 0);
              const gastosInq = expenseKeys.reduce((acc, k) => acc + ((e.entries[k]?.repercutir ? e.entries[k]?.importe : 0) || 0), 0);
              const beneficio = income - gastos + gastosInq;
              return <>
                        <KpiCard title="Ingresos" value={formatCurrency(income)} tone="positive" />
                        <KpiCard title="Gastos" value={formatCurrency(gastos)} />
                        <KpiCard title="Gastos inquilino" value={formatCurrency(gastosInq)} />
                        <KpiCard title="Beneficio" value={formatCurrency(beneficio)} tone={beneficio < 0 ? "negative" : "positive"} />
                      </>;
            })()}
                </div>

                <Card className="rounded-2xl shadow-[var(--shadow-soft)]">
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader className="sticky top-0 bg-secondary z-10">
                          <TableRow>
                            <TableHead>Concepto</TableHead>
                            <TableHead>Importe (€)</TableHead>
                            <TableHead>Pagado</TableHead>
                            <TableHead>Repercutir ao inquilino</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(Object.keys(conceptLabels) as ConceptKey[]).map(key => {
                      
                      if (key === "internet" && !showInternet) return null;
                      const entry = record.entries[key];
                      const isIncome = key === "aluguer";
                      return <TableRow key={key} className="odd:bg-accent/30">
                                <TableCell>{conceptLabels[key]}</TableCell>
                                <TableCell className="w-[220px]">
                                  <CurrencyInput value={entry.importe} onChange={n => {
                            const next = {
                              ...record,
                              entries: {
                                ...record.entries,
                                [key]: {
                                  ...entry,
                                  importe: n
                                }
                              }
                            } as MonthlyRecord;
                            setRecord(next);
                          }} />
                                </TableCell>
                                <TableCell className="w-[120px]">
                                  <Switch checked={entry.pagado} onCheckedChange={v => {
                            const next = {
                              ...record,
                              entries: {
                                ...record.entries,
                                [key]: {
                                  ...entry,
                                  pagado: !!v
                                }
                              }
                            } as MonthlyRecord;
                            setRecord(next);
                          }} />
                                </TableCell>
                                <TableCell className="w-[200px]">
                                  {!isIncome ? <Switch checked={!!entry.repercutir} onCheckedChange={v => {
                            const next = {
                              ...record,
                              entries: {
                                ...record.entries,
                                [key]: {
                                  ...entry,
                                  repercutir: !!v
                                }
                              }
                            } as MonthlyRecord;
                            setRecord(next);
                          }} /> : <span className="text-muted-foreground text-sm">—</span>}
                                </TableCell>
                              </TableRow>;
                    })}
                        </TableBody>
                      </Table>
                    </div>
                    <div className="p-4 border-t flex justify-end">
          <Button onClick={async () => {
                  if (!record) return;
                  // Validación básica
                  const invalid = Object.values(record.entries).some(e => e.importe < 0);
                  if (invalid) {
                    alert("Importes deben ser ≥ 0");
                    return;
                  }
                  const uuid = supabaseIdBySlug[record.pisoId];
                  if (uuid) {
                    await saveSupabaseMonthlyRegister(uuid, record);
                  } else {
                    await saveMonthlyRecord(record);
                  }
                  toast({
                    title: "Cambios gardados"
                  });
                }} className="bg-[t#0070C0] bg-[#0070c0]">Gardar cambios</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>}
          </TabsContent>)}
      </Tabs>
    </div>;
}