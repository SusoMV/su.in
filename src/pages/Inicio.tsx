import { useEffect, useMemo, useState } from "react";
import { Head } from "@/components/Head";
import KpiCard from "@/components/KpiCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatCurrency, monthNamesGl } from "@/lib/format";
import MonthYearPicker from "@/components/MonthYearPicker";
import { aggregateGlobal, addPiso, deletePiso, getPisos, listMonthlyRecords } from "@/data/localdb";
import { getSupabaseProperties, addSupabaseProperty, deleteSupabaseProperty, aggregateSupabaseMonthlyRegister } from "@/data/supabase-db";
import { useToast } from "@/hooks/use-toast";
import { Home, Zap, Trash2, BarChart3, FileText, Megaphone } from "lucide-react";
export default function Inicio() {
  const {
    toast
  } = useToast();
  const [pisos, setPisos] = useState<{
    id: string;
    nome: string;
    enderezo: string;
  }[]>([]);
  const [filtro, setFiltro] = useState<{
    mes?: number;
    ano?: number;
  }>({
    mes: new Date().getMonth() + 1,
    ano: new Date().getFullYear()
  });
  const [kpi, setKpi] = useState<{
    ingresos: number;
    gastos: number;
    gastosInquilino: number;
  }>({
    ingresos: 0,
    gastos: 0,
    gastosInquilino: 0
  });
  useEffect(() => {
    // Try Supabase first, fallback to local storage
    getSupabaseProperties().then(supabasePisos => {
      if (supabasePisos.length > 0) {
        setPisos(supabasePisos);
      } else {
        getPisos().then(setPisos);
      }
    }).catch(() => {
      getPisos().then(setPisos);
    });
  }, []);
  useEffect(() => {
    // Calculate aggregated KPI data prioritizing Supabase data (where Pisos page saves)
    const calculateKPIs = async () => {
      try {
        // Try Supabase aggregation first (same source where Pisos page saves data)
        const kpiData = await aggregateSupabaseMonthlyRegister(filtro.ano, filtro.mes);
        setKpi(kpiData);
      } catch (error) {
        // Fallback to local data aggregation
        try {
          const localKpi = await aggregateGlobal(filtro.ano, filtro.mes);
          setKpi(localKpi);
        } catch (localError) {
          // Final fallback using local monthly records
          try {
            const records = await listMonthlyRecords({
              ano: filtro.ano
            });
            
            // Filter by month if specified
            const filteredRecords = filtro.mes 
              ? records.filter(r => r.mes === filtro.mes)
              : records;
            
            // Aggregate data from all properties and months
            const aggregated = filteredRecords.reduce((acc, record) => {
              const income = record.entries.aluguer.importe || 0;
              const gastos = ["hipoteca", "comunidade", "luz", "gas", "internet", "auga", "outros", "seguro", "ibi"]
                .reduce((sum, key) => sum + (record.entries[key as any]?.importe || 0), 0);
              const gastosInquilino = ["hipoteca", "comunidade", "luz", "gas", "internet", "auga", "outros", "seguro", "ibi"]
                .reduce((sum, key) => sum + ((record.entries[key as any]?.repercutir ? record.entries[key as any]?.importe : 0) || 0), 0);
              
              return {
                ingresos: acc.ingresos + income,
                gastos: acc.gastos + gastos,
                gastosInquilino: acc.gastosInquilino + gastosInquilino
              };
            }, { ingresos: 0, gastos: 0, gastosInquilino: 0 });
            
            setKpi(aggregated);
          } catch (finalError) {
            // Set default values if all methods fail
            setKpi({ ingresos: 0, gastos: 0, gastosInquilino: 0 });
          }
        }
      }
    };
    
    calculateKPIs();
  }, [filtro, pisos]);
  const [nome, setNome] = useState("");
  const [enderezo, setEnderezo] = useState("");
  return <div className="space-y-6">
      <Head title="Inicio · Suin" description="Resumo global de ingresos, gastos e pisos." />
      
      {/* Date filter */}
      <div className="flex gap-3 items-center">
        <MonthYearPicker
          mes={filtro.mes}
          ano={filtro.ano}
          onChange={setFiltro}
        />
      </div>
      
      {/* Top stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Ingresos totais" value={formatCurrency(kpi.ingresos)} tone="positive" />
        <KpiCard title="Gastos totais" value={formatCurrency(kpi.gastos)} />
        <KpiCard title="Gastos inquilino" value={formatCurrency(kpi.gastosInquilino)} />
        <KpiCard 
          title="Beneficio" 
          value={formatCurrency(kpi.ingresos - kpi.gastos + kpi.gastosInquilino)} 
          tone={(kpi.ingresos - kpi.gastos + kpi.gastosInquilino) >= 0 ? "positive" : "negative"} 
        />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Pisos del día */}
        <div className="lg:col-span-2">
          <Card className="rounded-xl shadow-[var(--shadow-soft)]">
            <CardHeader className="border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Home size={14} color="#0070C0" />
                </div>
                <CardTitle className="text-lg">Propiedades</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-4">
                {pisos.map(p => <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:bg-accent/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg text-primary-foreground flex items-center justify-center text-sm font-medium bg-[#0070c0]">
                        {p.nome.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{p.nome}</div>
                        <div className="text-xs text-muted-foreground">{p.enderezo}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">ID</div>
                      <div className="text-xs font-medium">{p.id}</div>
                    </div>
                  </div>)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column - Enlaces rápidos */}
        <div>
          <Card className="rounded-xl shadow-[var(--shadow-soft)]">
            <CardHeader className="border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Zap size={14} color="#0070C0" />
                </div>
                <CardTitle className="text-lg">Enlaces rápidos</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <div className="grid grid-cols-2 gap-3">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-20 flex flex-col gap-2 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5">
                      <Home size={24} color="#0070C0" />
                      <span className="text-xs">Engadir piso</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Novo piso</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3">
                      <Input placeholder="Nome" value={nome} onChange={e => setNome(e.target.value)} />
                      <Input placeholder="Enderezo" value={enderezo} onChange={e => setEnderezo(e.target.value)} />
                    </div>
                    <DialogFooter>
                      <Button onClick={async () => {
                      if (!nome.trim() || !enderezo.trim()) return;
                      try {
                        // Try Supabase first
                        await addSupabaseProperty(nome.trim(), enderezo.trim());
                        const updatedPisos = await getSupabaseProperties();
                        setPisos(updatedPisos);
                      } catch (error) {
                        // Fallback to local storage
                        await addPiso(nome.trim(), enderezo.trim());
                        setPisos(await getPisos());
                      }
                      setNome("");
                      setEnderezo("");
                      toast({
                        title: "Piso engadido"
                      });
                    }}>Gardar</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <Button variant="outline" className="h-20 flex flex-col gap-2 border-2 border-dashed hover:border-destructive/50 hover:bg-destructive/5" onClick={async () => {
                const id = prompt("ID do piso a eliminar");
                if (!id) return;
                try {
                  // Try Supabase first
                  await deleteSupabaseProperty(id);
                  const updatedPisos = await getSupabaseProperties();
                  setPisos(updatedPisos);
                } catch (error) {
                  // Fallback to local storage
                  await deletePiso(id);
                  setPisos(await getPisos());
                }
                toast({
                  title: "Piso eliminado"
                });
              }}>
                  <Trash2 size={24} color="#0070C0" />
                  <span className="text-xs">Eliminar piso</span>
                </Button>

                <Button variant="outline" className="h-20 flex flex-col gap-2 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5" onClick={() => window.location.href = '/balance-anual'}>
                  <BarChart3 size={24} color="#0070C0" />
                  <span className="text-xs">Estatística</span>
                </Button>

                <Button variant="outline" className="h-20 flex flex-col gap-2 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5" onClick={() => window.location.href = '/anuncios'}>
                  <Megaphone size={24} color="#0070C0" />
                  <span className="text-xs">Anuncios</span>
                </Button>

                <Button variant="outline" className="h-20 flex flex-col gap-2 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5" onClick={() => window.location.href = '/contratos'}>
                  <FileText size={24} color="#0070C0" />
                  <span className="text-xs">Contratos</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* All pisos list */}
      {pisos.length > 3}
    </div>;
}