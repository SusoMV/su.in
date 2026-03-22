import React, { useState, useEffect } from 'react';
import { Head } from "@/components/Head";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Download, Eye, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getSupabaseProperties } from "@/data/supabase-db";
import type { Piso } from "@/data/types";

// Use the actual database schema
interface Contract {
  id: string;
  property_id: string;
  identificador: string;
  inquilino: string;
  fianza: number;
  renda_mensual: number;
  data_fin: string;
  data_inicio: string;
  estado: string;
  pdf_url: string | null;
  created_at: string;
}
export default function Contratos() {
  const [pisos, setPisos] = useState<Piso[]>([]);
  const [contracts, setContracts] = useState<Record<string, Contract[]>>({});
  const [loading, setLoading] = useState(true);
  const {
    toast
  } = useToast();
  useEffect(() => {
    fetchPisos();
  }, []);
  const fetchPisos = async () => {
    try {
      const properties = await getSupabaseProperties();
      setPisos(properties);
      await fetchContracts(properties);
    } catch (error) {
      console.error('Error fetching properties:', error);
      toast({
        title: "Error",
        description: "Error cargando propiedades",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  const fetchContracts = async (properties: Piso[]) => {
    try {
      const contractsData: Record<string, Contract[]> = {};
      for (const property of properties) {
        const {
          data,
          error
        } = await supabase.from('contracts').select('*').eq('property_id', property.id);
        if (error) throw error;
        contractsData[property.id] = data || [];
      }
      setContracts(contractsData);
    } catch (error) {
      console.error('Error fetching contracts:', error);
    }
  };
  const handleFileUpload = async (propertyId: string, file: File) => {
    try {
      // Upload file to Supabase Storage - accept any file type
      const fileExt = file.name.split('.').pop() || '';
      const fileName = `${Date.now()}_${file.name}`;
      const filePath = `${propertyId}/${fileName}`;
      const {
        error: uploadError
      } = await supabase.storage.from('contratos').upload(filePath, file);
      if (uploadError) throw uploadError;

      // Get public URL
      const {
        data: {
          publicUrl
        }
      } = supabase.storage.from('contratos').getPublicUrl(filePath);

      // Save contract record to database with minimal required fields
      const {
        data,
        error
      } = await supabase.from('contracts').insert({
        property_id: propertyId,
        estado: 'Vixente',
        identificador: file.name,
        inquilino: 'N/A',
        fianza: 0,
        renda_mensual: 0,
        data_inicio: new Date().toISOString().split('T')[0],
        data_fin: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        pdf_url: publicUrl
      }).select().single();
      if (error) throw error;

      // Update local state
      setContracts(prev => ({
        ...prev,
        [propertyId]: [...(prev[propertyId] || []), data]
      }));
      toast({
        title: "Éxito",
        description: "Documento subido correctamente"
      });
    } catch (error) {
      console.error('Error uploading document:', error);
      toast({
        title: "Error",
        description: "Error subiendo el documento",
        variant: "destructive"
      });
    }
  };
  const handleDeleteContract = async (propertyId: string, contractId: string, filePath?: string) => {
    try {
      // Delete from database
      const {
        error
      } = await supabase.from('contracts').delete().eq('id', contractId);
      if (error) throw error;

      // Delete from storage if filePath exists
      if (filePath) {
        await supabase.storage.from('contratos').remove([filePath]);
      }

      // Update local state
      setContracts(prev => ({
        ...prev,
        [propertyId]: prev[propertyId]?.filter(c => c.id !== contractId) || []
      }));
      toast({
        title: "Éxito",
        description: "Documento eliminado correctamente"
      });
    } catch (error) {
      console.error('Error deleting document:', error);
      toast({
        title: "Error",
        description: "Error eliminando el documento",
        variant: "destructive"
      });
    }
  };
  const handleDownloadContract = async (fileUrl: string, filename: string) => {
    try {
      const response = await fetch(fileUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading document:', error);
      toast({
        title: "Error",
        description: "Error descargando el documento",
        variant: "destructive"
      });
    }
  };
  const handleViewContract = (fileUrl: string) => {
    window.open(fileUrl, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');
  };
  if (loading) {
    return <div className="p-6">
        <Head title="Contratos - Suin" />
        <div>Cargando...</div>
      </div>;
  }
  return <div className="space-y-6">
      <Head title="Contratos - Suin" />
      
      <h1 className="text-3xl font-bold text-foreground">Contratos</h1>

      <Tabs defaultValue={pisos[0]?.id} className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-muted">
          {pisos.map(piso => <TabsTrigger key={piso.id} value={piso.id} className="data-[state=active]:bg-background data-[state=active]:text-foreground">
              {piso.nome}
            </TabsTrigger>)}
        </TabsList>

        {pisos.map(piso => <TabsContent key={piso.id} value={piso.id}>
            <Card className="rounded-2xl shadow-[var(--shadow-soft)] my-[20px]">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-foreground">
                  Cargar documentos - {piso.nome}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <Button onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.accept = '*/*';
              input.onchange = e => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) {
                  handleFileUpload(piso.id, file);
                }
              };
              input.click();
            }} className="flex items-center gap-2 bg-[#0070c0]">
                  <Upload size={16} />
                  Cargar documentos
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-[var(--shadow-soft)] mt-6">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-foreground">Listaxe</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {contracts[piso.id]?.length ? contracts[piso.id].map(contract => <div key={contract.id} className="p-3 rounded-xl border flex items-center justify-between">
                        <div>
                          <div className="font-medium">{contract.identificador}</div>
                          <div className="text-sm text-muted-foreground">
                            Subido el {new Date(contract.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="secondary" onClick={() => handleDownloadContract(contract.pdf_url || '', contract.identificador)} className="flex items-center gap-2">
                            <Download size={16} />
                            Descargar
                          </Button>
                          <Button variant="destructive" onClick={() => handleDeleteContract(piso.id, contract.id)} className="flex items-center gap-2">
                            <Trash2 size={16} />
                            Borrar
                          </Button>
                        </div>
                      </div>) : <p className="text-muted-foreground text-center py-8">
                      No hay documentos subidos para esta propiedad
                    </p>}
                </div>
              </CardContent>
            </Card>
          </TabsContent>)}
      </Tabs>
    </div>;
}