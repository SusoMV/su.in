import { useState, useEffect } from "react";
import { Head } from "@/components/Head";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getSupabaseProperties } from "@/data/supabase-db";
import type { Piso } from "@/data/types";
interface MortgageData {
  entidade: string;
  capital_inicial: number;
  tipo_interese: number;
  data_apertura: string;
  data_fin: string;
  cota_mensual: number;
}
export default function Hipotecas() {
  const [pisos, setPisos] = useState<Piso[]>([]);
  const [mortgages, setMortgages] = useState<Record<string, MortgageData>>({});
  const [loading, setLoading] = useState(true);
  const {
    toast
  } = useToast();
  useEffect(() => {
    loadData();
  }, []);
  const loadData = async () => {
    try {
      // Load properties
      const properties = await getSupabaseProperties();
      setPisos(properties);

      // Load existing mortgages
      const {
        data: mortgageData,
        error
      } = await supabase.from('mortgages').select('*');
      if (error) throw error;
      const mortgageMap: Record<string, MortgageData> = {};
      mortgageData?.forEach(mortgage => {
        mortgageMap[mortgage.property_id] = {
          entidade: mortgage.entidade,
          capital_inicial: mortgage.capital_inicial,
          tipo_interese: mortgage.tipo_interese,
          data_apertura: mortgage.data_apertura,
          data_fin: mortgage.data_fin,
          cota_mensual: mortgage.cota_mensual
        };
      });
      setMortgages(mortgageMap);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Non se puideron cargar os datos das hipotecas",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  const handleInputChange = (propertyId: string, field: keyof MortgageData, value: string) => {
    setMortgages(prev => ({
      ...prev,
      [propertyId]: {
        ...prev[propertyId],
        [field]: field === 'entidade' || field === 'data_apertura' || field === 'data_fin' ? value : parseFloat(value) || 0
      }
    }));
  };
  const saveMortgage = async (propertyId: string) => {
    try {
      const mortgageData = mortgages[propertyId];
      if (!mortgageData) return;

      // Check if mortgage exists
      const {
        data: existing,
        error: checkError
      } = await supabase.from('mortgages').select('id').eq('property_id', propertyId).single();
      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError;
      }
      const mortgagePayload = {
        property_id: propertyId,
        entidade: mortgageData.entidade,
        capital_inicial: mortgageData.capital_inicial,
        capital_vivo: mortgageData.capital_inicial,
        // Initialize with initial capital
        tipo_interese: mortgageData.tipo_interese,
        data_apertura: mortgageData.data_apertura,
        data_fin: mortgageData.data_fin,
        cota_mensual: mortgageData.cota_mensual
      };
      let error;
      if (existing) {
        // Update existing
        const {
          error: updateError
        } = await supabase.from('mortgages').update(mortgagePayload).eq('property_id', propertyId);
        error = updateError;
      } else {
        // Insert new
        const {
          error: insertError
        } = await supabase.from('mortgages').insert(mortgagePayload);
        error = insertError;
      }
      if (error) throw error;
      toast({
        title: "Gardado",
        description: "Os datos da hipoteca gardáronse correctamente"
      });
    } catch (error) {
      console.error('Error saving mortgage:', error);
      toast({
        title: "Error",
        description: "Non se puideron gardar os datos da hipoteca",
        variant: "destructive"
      });
    }
  };
  if (loading) {
    return <div className="flex items-center justify-center h-64">
        <div>Cargando...</div>
      </div>;
  }
  return <div className="space-y-6">
      <Head title="Hipotecas · Suin" description="Xestión das hipotecas de todas as propiedades" />

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Hipotecas</h1>
      </div>

      <Tabs defaultValue={pisos[0]?.id || ""} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          {pisos.map(piso => <TabsTrigger key={piso.id} value={piso.id}>
              {piso.nome}
            </TabsTrigger>)}
        </TabsList>

        {pisos.map(piso => <TabsContent key={piso.id} value={piso.id}>
            <Card className="my-[20px]">
              <CardHeader>
                <CardTitle>Hipoteca de {piso.nome}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`banco-${piso.id}`}>Banco</Label>
                    <Input id={`banco-${piso.id}`} value={mortgages[piso.id]?.entidade || ''} onChange={e => handleInputChange(piso.id, 'entidade', e.target.value)} placeholder="Nome do banco" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`capital-${piso.id}`}>Capital inicial (€)</Label>
                    <Input id={`capital-${piso.id}`} type="number" step="0.01" value={mortgages[piso.id]?.capital_inicial || ''} onChange={e => handleInputChange(piso.id, 'capital_inicial', e.target.value)} placeholder="0.00" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`tipo-${piso.id}`}>Tipo de interese (%)</Label>
                    <Input id={`tipo-${piso.id}`} type="number" step="0.01" value={mortgages[piso.id]?.tipo_interese || ''} onChange={e => handleInputChange(piso.id, 'tipo_interese', e.target.value)} placeholder="0.00" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`apertura-${piso.id}`}>Data de apertura</Label>
                    <Input id={`apertura-${piso.id}`} type="date" value={mortgages[piso.id]?.data_apertura || ''} onChange={e => handleInputChange(piso.id, 'data_apertura', e.target.value)} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`vencemento-${piso.id}`}>Data de vencemento</Label>
                    <Input id={`vencemento-${piso.id}`} type="date" value={mortgages[piso.id]?.data_fin || ''} onChange={e => handleInputChange(piso.id, 'data_fin', e.target.value)} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`letra-${piso.id}`}>Letra mensual (€)</Label>
                    <Input id={`letra-${piso.id}`} type="number" step="0.01" value={mortgages[piso.id]?.cota_mensual || ''} onChange={e => handleInputChange(piso.id, 'cota_mensual', e.target.value)} placeholder="0.00" />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button onClick={() => saveMortgage(piso.id)} className="w-full md:w-auto">
                    Gardar cambios
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>)}
      </Tabs>
    </div>;
}