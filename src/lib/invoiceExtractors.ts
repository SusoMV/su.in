import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import Tesseract from 'tesseract.js';

// Worker de PDF.js dende CDN
// @ts-ignore
GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

export async function pdfToText(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const pdf = await getDocument({ data: buf }).promise;
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    fullText += content.items.map((it: any) => it.str).join(' ') + '\n';
  }
  return fullText.trim();
}

export async function imageToText(file: File): Promise<string> {
  const { data } = await Tesseract.recognize(file, 'spa+eng', {
    tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK
  } as any);
  return (data.text || '').trim();
}

export async function anyToText(file: File): Promise<string> {
  const type = (file.type || '').toLowerCase();
  const name = file.name.toLowerCase();
  const isPdf = type.includes('pdf') || name.endsWith('.pdf');
  const isImg = type.startsWith('image/') || /\.(png|jpg|jpeg|webp)$/i.test(name);
  if (isPdf) return pdfToText(file);
  if (isImg) return imageToText(file);
  throw new Error('Formato non soportado. Sube PDF/JPG/PNG.');
}