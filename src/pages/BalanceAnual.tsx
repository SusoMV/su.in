import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Head } from "@/components/Head";
import { listMonthlyRecords, getPisos } from "@/data/localdb";
import { getSupabaseProperties, listSupabaseMonthlyRegisters } from "@/data/supabase-db";
import { Piso } from "@/data/types";
import { formatCurrency, monthNamesGl } from "@/lib/format";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
export default function BalanceAnual() {
  const [ano, setAno] = useState<number>(new Date().getFullYear());
  const [pisoId, setPisoId] = useState<string | "t">("t");
  const [pisos, setPisos] = useState<Piso[]>([]);
  const [rows, setRows] = useState<any[]>([]);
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
    // Try Supabase first, fallback to local storage
    listSupabaseMonthlyRegisters({
      ano
    }).then(regs => {
      if (regs.length === 0) {
        // Fallback to local storage if no Supabase data
        return listMonthlyRecords({ ano });
      }
      return regs;
    }).catch(() => {
      // Fallback to local storage on error
      return listMonthlyRecords({ ano });
    }).then(regs => {
      const filtered = regs.filter(r => pisoId === "t" ? true : r.pisoId === pisoId);
      
      // Create a comprehensive dataset ensuring all properties appear in all months
      const allMonths = Array.from({ length: 12 }, (_, i) => i + 1);
      const activePisos = pisoId === "t" ? pisos : pisos.filter(p => p.id === pisoId);
      
      const completeData: any[] = [];
      
      // Generate all combinations of properties and months
      activePisos.forEach(piso => {
        allMonths.forEach(month => {
          // Find existing record for this property-month combination
          const existingRecord = filtered.find(r => r.pisoId === piso.id && r.mes === month);
          
          if (existingRecord) {
            const income = existingRecord.entries.aluguer.importe || 0;
            const gastos = ["hipoteca", "comunidade", "luz", "gas", "internet", "auga", "outros", "seguro", "ibi"].reduce((a, k) => a + (existingRecord.entries[k as any]?.importe || 0), 0);
            const gastosInq = ["hipoteca", "comunidade", "luz", "gas", "internet", "auga", "outros", "seguro", "ibi"].reduce((a, k) => a + ((existingRecord.entries[k as any]?.repercutir ? existingRecord.entries[k as any]?.importe : 0) || 0), 0);
            
            completeData.push({
              pisoId: piso.id,
              mes: month,
              ingresos: income,
              gastos,
              gastosInquilino: gastosInq,
              beneficio: income - gastos + gastosInq
            });
          } else {
            // Create empty record for missing months
            completeData.push({
              pisoId: piso.id,
              mes: month,
              ingresos: 0,
              gastos: 0,
              gastosInquilino: 0,
              beneficio: 0
            });
          }
        });
      });
      
      const sortedData = completeData.sort((a, b) => {
        // Sort by property name first, then by month
        const pisoA = pisos.find(p => p.id === a.pisoId)?.nome || a.pisoId;
        const pisoB = pisos.find(p => p.id === b.pisoId)?.nome || b.pisoId;
        if (pisoA !== pisoB) {
          return pisoA.localeCompare(pisoB);
        }
        return a.mes - b.mes;
      });
      
      setRows(sortedData);
    });
  }, [ano, pisoId, pisos]);
  const chartByPiso = useMemo(() => {
    const agg: Record<string, {
      piso: string;
      ingresos: number;
      gastos: number;
      beneficio: number;
    }> = {};
    rows.forEach(r => {
      const pisoName = pisos.find(p => p.id === r.pisoId)?.nome || r.pisoId;
      agg[pisoName] = agg[pisoName] || {
        piso: pisoName,
        ingresos: 0,
        gastos: 0,
        beneficio: 0
      };
      agg[pisoName].ingresos += r.ingresos;
      agg[pisoName].gastos += r.gastos;
      agg[pisoName].beneficio += r.beneficio;
    });
    return Object.values(agg);
  }, [rows, pisos]);
  return <div className="space-y-6">
      <h1 className="text-2xl font-bold">Balance anual</h1>

      <div className="flex gap-3 items-center">
        <Select value={String(ano)} onValueChange={v => setAno(Number(v))}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Ano" /></SelectTrigger>
          <SelectContent>
            {Array.from({
            length: 10
          }, (_, i) => 2021 + i).map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={String(pisoId)} onValueChange={v => setPisoId(v)}>
          <SelectTrigger className="w-[200px]"><SelectValue placeholder="Piso" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="t">Todos</SelectItem>
            {pisos.map(p => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button onClick={() => {
        const headers = ["Piso", "Mes", "Ingresos", "Gastos", "Gastos inquilino", "Beneficio"];
        const lines = [headers.join(",")].concat(rows.map(r => [r.pisoId, monthNamesGl[r.mes - 1], r.ingresos, r.gastos, r.gastosInquilino, r.beneficio].join(",")));
        const blob = new Blob([lines.join("\n")], {
          type: 'text/csv;charset=utf-8;'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `balance-${ano}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }} className="bg-[#0070c0]">Exportar CSV</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-[var(--shadow-soft)]">
          <CardHeader><CardTitle>Barras por piso</CardTitle></CardHeader>
          <CardContent className="h-80 flex items-center justify-center p-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartByPiso}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="piso" /><YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="ingresos" fill="hsl(var(--positive))" name="Ingresos" />
                <Bar dataKey="gastos" fill="hsl(var(--destructive))" name="Gastos" />
                <Bar dataKey="beneficio" fill="hsl(var(--primary))" name="Beneficio" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-[var(--shadow-soft)]">
          <CardHeader><CardTitle>Beneficio mensual</CardTitle></CardHeader>
          <CardContent className="h-80 flex items-center justify-center p-6">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rows.reduce((acc, r) => {
                const monthName = monthNamesGl[r.mes - 1];
                let existing = acc.find(item => item.mes === monthName);
                if (!existing) {
                  existing = { mes: monthName };
                  acc.push(existing);
                }
                const pisoName = pisos.find(p => p.id === r.pisoId)?.nome || r.pisoId;
                existing[pisoName] = r.beneficio;
                return acc;
              }, [] as any[])}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Legend />
                {pisoId === "t" ? 
                  pisos.map((piso, index) => (
                    <Line 
                      key={piso.id} 
                      dataKey={piso.nome} 
                      stroke={`hsl(${200 + index * 40}, 70%, 50%)`} 
                      name={piso.nome} 
                    />
                  )) :
                  <Line 
                    dataKey={pisos.find(p => p.id === pisoId)?.nome || pisoId} 
                    stroke="hsl(var(--primary))" 
                    name={pisos.find(p => p.id === pisoId)?.nome || pisoId} 
                  />
                }
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl shadow-[var(--shadow-soft)]">
        <CardHeader><CardTitle>Rexistro global</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-secondary z-10">
                <TableRow>
                  <TableHead>Piso</TableHead>
                  <TableHead>Mes</TableHead>
                  <TableHead>Ingresos</TableHead>
                  <TableHead>Gastos</TableHead>
                  <TableHead>Gastos inquilino</TableHead>
                  <TableHead>Beneficio</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r, idx) => <TableRow key={idx} className="odd:bg-accent/30">
                    <TableCell className="capitalize">{pisos.find(p => p.id === r.pisoId)?.nome || r.pisoId}</TableCell>
                    <TableCell>{monthNamesGl[r.mes - 1]}</TableCell>
                    <TableCell>{formatCurrency(r.ingresos)}</TableCell>
                    <TableCell>{formatCurrency(r.gastos)}</TableCell>
                    <TableCell>{formatCurrency(r.gastosInquilino)}</TableCell>
                    <TableCell className={r.beneficio < 0 ? "text-[hsl(var(--negative))]" : ""}>{formatCurrency(r.beneficio)}</TableCell>
                  </TableRow>)}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>;
}