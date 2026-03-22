import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { getSupabaseProperties } from "@/data/supabase-db";
import { getPisos } from "@/data/localdb";
import { applyToMonthlyRegister, Concepto } from "@/lib/applySuggestion";
import { Piso } from "@/data/types";
import CurrencyInput from "@/components/CurrencyInput";

const CONCEPTS: Concepto[] = ['Comunidade', 'Luz', 'Gas', 'Internet', 'Auga', 'Seguro', 'IBI', 'Hipoteca', 'Outros'];

type Invoice = {
  id: string;
  titulo: string;
  provedor: string;
  categoria: string;
  mes: number;
  ano: number;
  importe: number;
  pagado: boolean;
  mime: string;
  filename: string;
  dataBase64: string;
  confirmed?: boolean;
};

interface InvoiceReviewModalProps {
  open: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  onConfirmed: (updatedInvoice: Invoice) => void;
}

export default function InvoiceReviewModal({
  open,
  onClose,
  invoice,
  onConfirmed
}: InvoiceReviewModalProps) {
  const [pisos, setPisos] = useState<Piso[]>([]);
  const [propertyId, setPropertyId] = useState<string>('');
  const [concept, setConcept] = useState<Concepto>('Outros');
  const [amount, setAmount] = useState<number>(0);
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [paid, setPaid] = useState<boolean>(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    
    // Load properties
    getSupabaseProperties().then(supabasePisos => {
      if (supabasePisos.length > 0) {
        setPisos(supabasePisos);
      } else {
        getPisos().then(setPisos);
      }
    }).catch(() => {
      getPisos().then(setPisos);
    });

    if (invoice) {
      setPropertyId('');
      setConcept('Outros');
      setAmount(Number(invoice.importe || 0));
      setMonth(Number(invoice.mes || (new Date().getMonth() + 1)));
      setYear(Number(invoice.ano || new Date().getFullYear()));
      setPaid(Boolean(invoice.pagado));
    }
  }, [open, invoice]);

  const confirmar = async () => {
    if (!propertyId) {
      alert('Escolle un piso');
      return;
    }
    if (!month || !year) {
      alert('Mes e ano obrigatorios');
      return;
    }
    if (!invoice) return;

    setSaving(true);
    try {
      // Apply to monthly register using existing function
      await applyToMonthlyRegister({
        propertyId,
        concept,
        amount_eur: Number(Number(amount).toFixed(2)),
        month,
        year,
        paid
      });

      // Mark invoice as confirmed
      const updatedInvoice = {
        ...invoice,
        confirmed: true,
        importe: Number(Number(amount).toFixed(2)),
        mes: month,
        ano: year,
        pagado: paid
      };

      onConfirmed(updatedInvoice);
      onClose();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Erro ao confirmar');
    } finally {
      setSaving(false);
    }
  };

  if (!invoice) return null;

  const isPdf = invoice.mime?.toLowerCase().includes('pdf');

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Revisión da factura</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
          {/* Document Preview */}
          <div className="bg-muted/30 rounded-xl p-4">
            <div className="h-[70vh] overflow-hidden rounded-lg border">
              {isPdf ? (
                <iframe 
                  src={invoice.dataBase64} 
                  className="w-full h-full border-0"
                  title={invoice.filename}
                />
              ) : (
                <img 
                  src={invoice.dataBase64} 
                  alt={invoice.filename}
                  className="w-full h-full object-contain"
                />
              )}
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4 overflow-y-auto pr-2">
            <div className="space-y-4">
              <div>
                <Label htmlFor="property">Piso</Label>
                <Select value={propertyId} onValueChange={setPropertyId}>
                  <SelectTrigger>
                    <SelectValue placeholder="— Escolle un piso —" />
                  </SelectTrigger>
                  <SelectContent>
                    {pisos.map(p => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nome} — {p.enderezo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="month">Mes</Label>
                  <Input
                    id="month"
                    type="number"
                    min={1}
                    max={12}
                    value={month}
                    onChange={e => setMonth(Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="year">Ano</Label>
                  <Input
                    id="year"
                    type="number"
                    min={2000}
                    max={2100}
                    value={year}
                    onChange={e => setYear(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="concept">Concepto</Label>
                <Select value={concept} onValueChange={(value: Concepto) => setConcept(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CONCEPTS.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="amount">Importe (€)</Label>
                <CurrencyInput value={amount} onChange={setAmount} />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="paid"
                  checked={paid}
                  onCheckedChange={setPaid}
                />
                <Label htmlFor="paid">Pagado</Label>
              </div>
            </div>

            <div className="pt-4">
              <Button
                onClick={confirmar}
                disabled={saving || !propertyId}
                className="w-full"
              >
                {saving ? 'Gardando…' : 'Confirmar'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}