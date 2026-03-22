import localforage from "localforage";
import { AdItem, ExportBundle, InvoiceMeta, MonthlyRecord, Piso, PisoId, ConceptKey, ALL_CONCEPTS, Entry } from "./types";
import { thisYear } from "@/lib/format";

const db = localforage.createInstance({ name: "pisos-app", storeName: "app-data" });

const KEY_PISOS = "pisos";
const KEY_REGISTROS = "registros";
const KEY_FACTURAS = "facturas";
const KEY_ANUNCIOS = "anuncios";
const KEY_META = "meta";

export async function getPisos(): Promise<Piso[]> {
  return (await db.getItem<Piso[]>(KEY_PISOS)) || [];
}

export async function setPisos(pisos: Piso[]) {
  await db.setItem(KEY_PISOS, pisos);
}

export async function addPiso(nome: string, enderezo: string): Promise<Piso> {
  const id = nome.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/\s+/g, "-");
  const pisos = await getPisos();
  const novo: Piso = { id, nome, enderezo };
  await setPisos([...pisos, novo]);
  return novo;
}

export async function deletePiso(pisoId: PisoId) {
  const pisos = await getPisos();
  await setPisos(pisos.filter(p => p.id !== pisoId));
  // Cascade: remove registros, facturas, anuncios
  const registros = (await db.getItem<Record<string, MonthlyRecord>>(KEY_REGISTROS)) || {};
  Object.keys(registros).forEach(id => { if (registros[id].pisoId === pisoId) delete registros[id]; });
  await db.setItem(KEY_REGISTROS, registros);

  const facturas = (await db.getItem<Record<string, InvoiceMeta[]>>(KEY_FACTURAS)) || {};
  delete facturas[pisoId];
  await db.setItem(KEY_FACTURAS, facturas);

  const anuncios = (await db.getItem<Record<string, AdItem[]>>(KEY_ANUNCIOS)) || {};
  delete anuncios[pisoId];
  await db.setItem(KEY_ANUNCIOS, anuncios);
}

export function buildRecordId(pisoId: PisoId, ano: number, mes: number) {
  return `${pisoId}-${ano}-${mes}`;
}

function defaultEntriesFor(pisoId: PisoId): Record<ConceptKey, Entry> {
  const entries: Record<string, Entry> = {};
  ALL_CONCEPTS.forEach((c) => {
    entries[c] = { importe: 0, pagado: false, repercutir: false };
  });
  return entries as Record<ConceptKey, Entry>;
}

export async function getMonthlyRecord(pisoId: PisoId, ano: number, mes: number): Promise<MonthlyRecord> {
  const id = buildRecordId(pisoId, ano, mes);
  const registros = (await db.getItem<Record<string, MonthlyRecord>>(KEY_REGISTROS)) || {};
  if (registros[id]) return registros[id];
  const rec: MonthlyRecord = {
    id,
    pisoId,
    ano,
    mes,
    entries: defaultEntriesFor(pisoId),
    updatedAt: new Date().toISOString(),
  };
  registros[id] = rec;
  await db.setItem(KEY_REGISTROS, registros);
  return rec;
}

export async function saveMonthlyRecord(record: MonthlyRecord) {
  const registros = (await db.getItem<Record<string, MonthlyRecord>>(KEY_REGISTROS)) || {};
  record.updatedAt = new Date().toISOString();
  registros[record.id] = record;
  await db.setItem(KEY_REGISTROS, registros);
}

export async function listMonthlyRecords(filter?: { ano?: number; pisoId?: PisoId }) {
  const registros = (await db.getItem<Record<string, MonthlyRecord>>(KEY_REGISTROS)) || {};
  return Object.values(registros).filter(r =>
    (filter?.ano ? r.ano === filter.ano : true) &&
    (filter?.pisoId ? r.pisoId === filter.pisoId : true)
  );
}

export async function getInvoices(pisoId: PisoId): Promise<InvoiceMeta[]> {
  const facturas = (await db.getItem<Record<string, InvoiceMeta[]>>(KEY_FACTURAS)) || {};
  return facturas[pisoId] || [];
}

export async function addInvoice(pisoId: PisoId, inv: Omit<InvoiceMeta, "id" | "pisoId" | "createdAt">): Promise<InvoiceMeta> {
  const all = (await db.getItem<Record<string, InvoiceMeta[]>>(KEY_FACTURAS)) || {};
  const item: InvoiceMeta = { ...inv, pisoId, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  const arr = all[pisoId] || [];
  all[pisoId] = [item, ...arr];
  await db.setItem(KEY_FACTURAS, all);
  return item;
}

export async function updateInvoice(pisoId: PisoId, id: string, updates: Partial<InvoiceMeta>) {
  const all = (await db.getItem<Record<string, InvoiceMeta[]>>(KEY_FACTURAS)) || {};
  const arr = all[pisoId] || [];
  const index = arr.findIndex(f => f.id === id);
  if (index >= 0) {
    arr[index] = { ...arr[index], ...updates };
    all[pisoId] = arr;
    await db.setItem(KEY_FACTURAS, all);
  }
}

export async function deleteInvoice(pisoId: PisoId, id: string) {
  const all = (await db.getItem<Record<string, InvoiceMeta[]>>(KEY_FACTURAS)) || {};
  all[pisoId] = (all[pisoId] || []).filter(f => f.id !== id);
  await db.setItem(KEY_FACTURAS, all);
}

export async function getAds(pisoId: PisoId): Promise<AdItem[]> {
  const ads = (await db.getItem<Record<string, AdItem[]>>(KEY_ANUNCIOS)) || {};
  return ads[pisoId] || [];
}

export async function addAd(pisoId: PisoId, ad: Omit<AdItem, "id" | "pisoId" | "createdAt">): Promise<AdItem> {
  const all = (await db.getItem<Record<string, AdItem[]>>(KEY_ANUNCIOS)) || {};
  const item: AdItem = { ...ad, pisoId, id: crypto.randomUUID(), createdAt: new Date().toISOString() } as AdItem;
  const arr = all[pisoId] || [];
  all[pisoId] = [item, ...arr];
  await db.setItem(KEY_ANUNCIOS, all);
  return item;
}

export async function deleteAd(pisoId: PisoId, id: string) {
  const all = (await db.getItem<Record<string, AdItem[]>>(KEY_ANUNCIOS)) || {};
  all[pisoId] = (all[pisoId] || []).filter(a => a.id !== id);
  await db.setItem(KEY_ANUNCIOS, all);
}

export async function seedIfNeeded() {
  const meta = (await db.getItem<Record<string, unknown>>(KEY_META)) || {};
  if (meta["seeded"]) return;
  const pisos: Piso[] = [
    { id: "vilagarcia", nome: "Vilagarcía", enderezo: "Rúa Fermín Bouza Brey, nº12, 4º C" },
    { id: "lugo", nome: "Lugo", enderezo: "Rúa Rof Codina 47, 3ºB" },
    { id: "vilalba", nome: "Vilalba", enderezo: "Rúa Cidade de Lugo 34, 5º 7" },
  ];
  await setPisos(pisos);

  const registros: Record<string, MonthlyRecord> = {};
  for (const p of pisos) {
    for (let m = 1; m <= 12; m++) {
      const id = buildRecordId(p.id, 2025, m);
      registros[id] = {
        id,
        pisoId: p.id,
        ano: 2025,
        mes: m,
        entries: defaultEntriesFor(p.id),
        updatedAt: new Date().toISOString(),
      };
    }
  }
  await db.setItem(KEY_REGISTROS, registros);
  await db.setItem(KEY_FACTURAS, {});
  await db.setItem(KEY_ANUNCIOS, {});
  meta["seeded"] = true;
  meta["seedYear"] = 2025;
  meta["createdAt"] = new Date().toISOString();
  await db.setItem(KEY_META, meta);
}

export async function buildExportBundle(): Promise<ExportBundle> {
  const pisos = await getPisos();
  const registros = (await db.getItem<Record<string, MonthlyRecord>>(KEY_REGISTROS)) || {};
  const facturas = (await db.getItem<Record<string, InvoiceMeta[]>>(KEY_FACTURAS)) || {};
  const anuncios = (await db.getItem<Record<string, AdItem[]>>(KEY_ANUNCIOS)) || {};
  return {
    version: 1,
    generatedAt: new Date().toISOString(),
    pisos,
    registros,
    facturas,
    anuncios,
  } as ExportBundle;
}

export async function importBundle(bundle: ExportBundle) {
  // Basic merge strategy: overwrite
  await db.setItem(KEY_PISOS, bundle.pisos);
  await db.setItem(KEY_REGISTROS, bundle.registros);
  await db.setItem(KEY_FACTURAS, bundle.facturas);
  await db.setItem(KEY_ANUNCIOS, bundle.anuncios);
}

export async function sumFor(record: MonthlyRecord) {
  const entries = record.entries;
  const income = entries.aluguer.importe || 0;
  const expenseKeys: ConceptKey[] = ["hipoteca","comunidade","luz","gas","internet","auga","outros","seguro","ibi"];
  const gastos = expenseKeys.reduce((acc, k) => acc + (entries[k]?.importe || 0), 0);
  const gastosInquilino = expenseKeys.reduce((acc, k) => acc + ((entries[k]?.repercutir ? entries[k]?.importe : 0) || 0), 0);
  const beneficio = income - gastos + gastosInquilino;
  return { ingresos: income, gastos, gastosInquilino, beneficio };
}

export async function aggregateGlobal(ano?: number, mes?: number) {
  const registros = await listMonthlyRecords({ ano, pisoId: undefined });
  const filtered = registros.filter(r => (mes ? r.mes === mes : true) && (ano ? r.ano === ano : true));
  let ingresos = 0, gastos = 0, gastosInquilino = 0;
  for (const r of filtered) {
    const s = await sumFor(r);
    ingresos += s.ingresos; gastos += s.gastos; gastosInquilino += s.gastosInquilino;
  }
  return { ingresos, gastos, gastosInquilino };
}
