import { useEffect, useRef, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getPisos, updateInvoice } from "@/data/localdb";
import { getSupabaseProperties } from "@/data/supabase-db";
import { getSupabaseInvoices, addSupabaseInvoice, deleteSupabaseInvoice, updateSupabaseInvoice } from "@/data/supabase-invoices";
import { Piso } from "@/data/types";
import CurrencyInput from "@/components/CurrencyInput";
import { formatCurrency } from "@/lib/format";
import { Eye, Download, Trash2, X } from "lucide-react";
import InvoiceReviewModal from "@/components/InvoiceReviewModal";
import { supabase } from "@/integrations/supabase/client";
export default function Facturas() {
  const [pisos, setPisos] = useState<Piso[]>([]);
  const [pisoId, setPisoId] = useState<string>("");
  const [list, setList] = useState<any[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState<any | null>(null);
  useEffect(() => {
    // Only use Supabase properties - they have UUID IDs  
    getSupabaseProperties().then(supabasePisos => {
      if (supabasePisos.length > 0) {
        setPisos(supabasePisos);
        setPisoId(supabasePisos[0].id);
      }
    }).catch(error => {
      console.error('Error loading properties:', error);
    });
  }, []);
  useEffect(() => {
    if (pisoId) getSupabaseInvoices(pisoId).then(setList);
  }, [pisoId]);
  const [file, setFile] = useState<File | null>(null);
  const [titulo, setTitulo] = useState("");
  const [provedor, setProvedor] = useState("");
  const [categoria, setCategoria] = useState("");
  const [mes, setMes] = useState<number>(new Date().getMonth() + 1);
  const [ano, setAno] = useState<number>(new Date().getFullYear());
  const [importe, setImporte] = useState<number>(0);
  const [pagado, setPagado] = useState<boolean>(false);
  const submit = async () => {
    if (!file) return;
    const base64 = await fileToBase64(file);
    await addSupabaseInvoice(pisoId, {
      titulo,
      provedor,
      categoria,
      mes,
      ano,
      importe,
      pagado,
      mime: file.type,
      filename: file.name,
      dataBase64: base64
    });
    setList(await getSupabaseInvoices(pisoId));
    setFile(null);
    setTitulo("");
    setProvedor("");
    setCategoria("");
    setImporte(0);
    setPagado(false);
  };

  const openReviewModal = (invoice: any) => {
    setCurrentInvoice(invoice);
    setShowReviewModal(true);
  };

  const handleInvoiceConfirmed = async (updatedInvoice: any) => {
    // Update the invoice in Supabase with confirmed status
    await updateSupabaseInvoice(updatedInvoice.id, {
      ...updatedInvoice,
      confirmed: true,
      pagado: true // Set as paid when confirmed
    });
    setList(await getSupabaseInvoices(pisoId));
  };


  function extractPathFromPublicUrl(url: string) {
    const marker = '/object/public/facturas/';
    const i = url.indexOf(marker);
    return i === -1 ? null : url.substring(i + marker.length);
  }

  async function handleDelete(invoice: {
    id: string; dataBase64: string;
  }) {
    if (!confirm('¿Seguro que queres borrar e reverter a contabilidade?')) return;

    try {
      // 1) REVERSIÓN no servidor (sempre fiable)
      const { data: rev, error: errRev } = await supabase.rpc('revert_invoice', { p_invoice_id: invoice.id });
      if (errRev) { 
        alert('Erro revertendo: ' + errRev.message); 
        return; 
      }

      // 2) Borrado do ficheiro no bucket
      const path = extractPathFromPublicUrl(invoice.dataBase64);
      if (path) {
        const { error: e2 } = await supabase.storage.from('facturas').remove([path]);
        if (e2) console.warn('Non se puido borrar o arquivo do storage:', e2.message);
      }

      // 3) Elimina a fila definitivamente
      await deleteSupabaseInvoice(invoice.id);

      // 4) Actualiza a listaxe local sen refrescar
      setList(await getSupabaseInvoices(pisoId));

      // 5) Forza refresco na páxina "Pisos" (se está aberta) mediante evento personalizado
      window.dispatchEvent(new CustomEvent('monthly_refresh', { detail: { timestamp: Date.now() } }));
      localStorage.setItem('monthly_refresh', String(Date.now()));
    } catch (error: any) {
      alert('Erro borrando a factura: ' + error.message);
    }
  }
  return <div className="space-y-6">
      <h1 className="text-2xl font-bold">Facturas</h1>
      <Tabs value={pisoId} onValueChange={setPisoId}>
        <TabsList className="flex w-full overflow-x-auto">
          {pisos.map(p => <TabsTrigger key={p.id} value={p.id} className="whitespace-nowrap flex-1 min-w-[120px]">{p.nome}</TabsTrigger>)}
        </TabsList>
        {pisos.map(p => <TabsContent key={p.id} value={p.id}>
            <Card className="rounded-2xl shadow-[var(--shadow-soft)] my-[20px]">
              <CardHeader><CardTitle>Subir documento</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-center">
                  <Button onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'application/pdf,image/*';
                    input.onchange = async (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) {
                        const base64 = await fileToBase64(file);
                        await addSupabaseInvoice(pisoId, {
                          titulo: file.name,
                          provedor: "",
                          categoria: "",
                          mes: new Date().getMonth() + 1,
                          ano: new Date().getFullYear(),
                          importe: 0,
                          pagado: false,
                          mime: file.type,
                          filename: file.name,
                          dataBase64: base64
                        });
                        setList(await getSupabaseInvoices(pisoId));
                      }
                    };
                    input.click();
                  }} className="bg-[#0070c0] px-6">
                    Cargar factura
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-[var(--shadow-soft)] mt-6">
              <CardHeader><CardTitle>Listaxe</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {list.map(f => <div key={f.id} className="p-3 rounded-xl border flex items-center justify-between">
                      <div>
                        <div className="font-medium">{f.titulo} <span className="text-xs text-muted-foreground">({f.filename})</span></div>
                        <div className="text-sm text-muted-foreground">{f.provedor} · {f.mes}/{f.ano} · {formatCurrency(f.importe)} · {f.confirmed ? "CONFIRMADA" : "PENDENTE"}</div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="secondary" size="sm" onClick={() => openReviewModal(f)}>
                          <Eye className="h-4 w-4 mr-1" />
                          Visualizar
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => openData(f.dataBase64, f.mime, f.filename, true)}>
                          <Download className="h-4 w-4 mr-1" />
                          Descargar
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(f)}>
                          <Trash2 className="h-4 w-4 mr-1" />
                          Borrar
                        </Button>
                      </div>
                    </div>)}
                </div>
              </CardContent>
            </Card>
          </TabsContent>)}
      </Tabs>

      {/* Modal de revisión de facturas */}
      <InvoiceReviewModal
        open={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        invoice={currentInvoice}
        onConfirmed={handleInvoiceConfirmed}
      />
    </div>;
}
function fileToBase64(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

function openData(dataUrl: string, mime: string, filename: string, download: boolean) {
  // Convert base64 to blob for download
  const byteCharacters = atob(dataUrl.split(',')[1]);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mime });
  const blobUrl = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(blobUrl);
}