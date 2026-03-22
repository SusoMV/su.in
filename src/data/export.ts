import JSZip from "jszip";
import { buildExportBundle, importBundle } from "./localdb";
import { ExportBundle } from "./types";

export async function exportAsJSON() {
  const data = await buildExportBundle();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  triggerDownload(blob, `pisos-data-${new Date().toISOString()}.json`);
}

export async function exportAsZIP() {
  const data = await buildExportBundle();
  const zip = new JSZip();
  zip.file("data.json", JSON.stringify(data, null, 2));
  const blob = await zip.generateAsync({ type: "blob" });
  triggerDownload(blob, `pisos-data-${new Date().toISOString()}.zip`);
}

export async function importFromJSON(file: File) {
  const text = await file.text();
  const bundle = JSON.parse(text) as ExportBundle;
  await importBundle(bundle);
}

export async function importFromZIP(file: File) {
  const zip = await JSZip.loadAsync(file);
  const fileEntry = zip.file("data.json");
  if (!fileEntry) throw new Error("data.json non atopado no ZIP");
  const text = await fileEntry.async("string");
  const bundle = JSON.parse(text) as ExportBundle;
  await importBundle(bundle);
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
