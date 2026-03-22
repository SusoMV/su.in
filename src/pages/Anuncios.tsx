import { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { getPisos } from "@/data/localdb";
import { getSupabaseProperties } from "@/data/supabase-db";
import { getSupabaseAds, addSupabaseAd, updateSupabaseAd, deleteSupabaseAd } from "@/data/supabase-ads";
import { AdImage, Piso } from "@/data/types";
import CurrencyInput from "@/components/CurrencyInput";
import { formatCurrency } from "@/lib/format";
export default function Anuncios() {
  const [pisos, setPisos] = useState<Piso[]>([]);
  const [pisoId, setPisoId] = useState<string>("");
  const [list, setList] = useState<any[]>([]);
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
    if (pisoId) getSupabaseAds(pisoId).then(setList);
  }, [pisoId]);
  const [titulo, setTitulo] = useState("");
  const [portal, setPortal] = useState("");
  const [prezo, setPrezo] = useState<number>(0);
  const [descripcion, setDescripcion] = useState("");
  const [images, setImages] = useState<AdImage[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    const arr: AdImage[] = [];
    for (const f of Array.from(files)) {
      const dataBase64 = await fileToBase64(f);
      arr.push({
        id: crypto.randomUUID(),
        mime: f.type,
        filename: f.name,
        dataBase64
      });
    }
    setImages(prev => [...arr, ...prev]);
  };
  const submit = async () => {
    if (editingId) {
      // Update existing ad
      await updateSupabaseAd(editingId, {
        titulo,
        portal,
        prezo,
        urlOuDescricion: descripcion,
        images
      });
      setEditingId(null);
    } else {
      // Create new ad
      await addSupabaseAd(pisoId, {
        titulo,
        portal,
        prezo,
        urlOuDescricion: descripcion,
        images
      });
    }
    setList(await getSupabaseAds(pisoId));
    setTitulo("");
    setPortal("");
    setPrezo(0);
    setDescripcion("");
    setImages([]);
  };
  const startEditing = (ad: any) => {
    setTitulo(ad.titulo);
    setPortal(ad.portal);
    setPrezo(ad.prezo);
    setDescripcion(ad.urlOuDescricion);
    setImages(ad.images || []);
    setEditingId(ad.id);
  };
  return <div className="space-y-6">
      <h1 className="text-2xl font-bold">Anuncios</h1>
      <Tabs value={pisoId} onValueChange={setPisoId}>
        <TabsList className="flex w-full overflow-x-auto">
          {pisos.map(p => <TabsTrigger key={p.id} value={p.id} className="whitespace-nowrap flex-1 min-w-[120px]">{p.nome}</TabsTrigger>)}
        </TabsList>
        {pisos.map(p => <TabsContent key={p.id} value={p.id}>
            <Card className="rounded-2xl shadow-[var(--shadow-soft)] my-[20px]">
              <CardHeader><CardTitle>{editingId ? "Editar anuncio" : "Crear anuncio"}</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input placeholder="Título" value={titulo} onChange={e => setTitulo(e.target.value)} />
                  
                  <CurrencyInput value={prezo} onChange={setPrezo} />
                  <Input type="file" accept="image/*" multiple onChange={e => onFiles(e.target.files)} />
                </div>
                <Textarea placeholder="Descrición del anuncio" value={descripcion} onChange={e => setDescripcion(e.target.value)} className="min-h-[100px]" />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {images.map(img => <img key={img.id} src={img.dataBase64} alt={img.filename} className="w-full h-28 object-cover rounded-lg" loading="lazy" />)}
                </div>
                <div className="flex gap-2">
                  <Button onClick={submit} className="bg-[#0070c0]">
                    {editingId ? "Actualizar" : "Gardar"}
                  </Button>
                  {editingId && <Button variant="outline" onClick={() => {
                setEditingId(null);
                setTitulo("");
                setPortal("");
                setPrezo(0);
                setDescripcion("");
                setImages([]);
              }}>
                      Cancelar
                    </Button>}
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              {list.map(ad => <Card key={ad.id} className="rounded-2xl shadow-[var(--shadow-soft)]">
                  <CardHeader>
                    <CardTitle>{ad.titulo} · <span className="text-sm text-muted-foreground">{ad.portal}</span></CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-muted-foreground mb-2">{ad.urlOuDescricion}</div>
                    <div className="font-medium mb-3">{formatCurrency(ad.prezo)}</div>
                    <div className="grid grid-cols-2 gap-2">
                      {ad.images?.map((img: any) => <img key={img.id} src={img.dataBase64} alt={img.filename} className="w-full h-32 object-cover rounded-lg" loading="lazy" />)}
                    </div>
                    <div className="pt-3 flex justify-end gap-2">
                      <Button variant="outline" onClick={() => startEditing(ad)}>
                        Editar
                      </Button>
                      <Button variant="destructive" onClick={async () => {
                  await deleteSupabaseAd(ad.id);
                  setList(await getSupabaseAds(p.id));
                }}>Borrar</Button>
                    </div>
                  </CardContent>
                </Card>)}
            </div>
          </TabsContent>)}
      </Tabs>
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