export type PisoId = "vilagarcia" | "lugo" | "vilalba" | string;

export interface Piso {
  id: PisoId;
  nome: string;
  enderezo: string;
}

export type ConceptKey =
  | "aluguer"
  | "hipoteca"
  | "comunidade"
  | "luz"
  | "gas"
  | "internet"
  | "auga"
  | "outros"
  | "seguro"
  | "ibi";

export const ALL_CONCEPTS: ConceptKey[] = [
  "aluguer",
  "hipoteca",
  "comunidade",
  "luz",
  "gas",
  "internet",
  "auga",
  "outros",
  "seguro",
  "ibi",
];

export interface Entry {
  importe: number;
  pagado: boolean;
  repercutir?: boolean; // só para gastos
}

export interface MonthlyRecord {
  id: string; // pisoId-ano-mes
  pisoId: PisoId;
  ano: number;
  mes: number; // 1-12
  entries: Record<ConceptKey, Entry>;
  updatedAt: string;
}

export interface InvoiceMeta {
  id: string;
  pisoId: PisoId;
  titulo: string;
  provedor: string;
  categoria: string;
  mes: number;
  ano: number;
  importe: number;
  pagado: boolean;
  mime: string;
  filename: string;
  dataBase64: string; // almacenado como base64 para export/import simple
  createdAt: string;
  confirmed?: boolean;
}

export interface AdImage {
  id: string;
  mime: string;
  filename: string;
  dataBase64: string;
}

export interface AdItem {
  id: string;
  pisoId: PisoId;
  titulo: string;
  portal: string;
  prezo: number;
  urlOuDescricion?: string;
  images: AdImage[];
  createdAt: string;
}

export interface ExportBundle {
  version: 1;
  generatedAt: string;
  pisos: Piso[];
  registros: Record<string, MonthlyRecord>;
  facturas: Record<string, InvoiceMeta[]>; // por pisoId
  anuncios: Record<string, AdItem[]>; // por pisoId
}
