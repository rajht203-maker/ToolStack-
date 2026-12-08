import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.js?url';

// Configure local bundled worker once
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

export function hasPdfMagicHeader(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 5) return false;
  const header = new TextDecoder('ascii').decode(new Uint8Array(buffer.slice(0, 16)));
  return header.includes('%PDF-');
}

export interface RenderedPdfPage {
  pageNumber: number;
  width: number;
  height: number;
  blob: Blob;
  dataUrl: string;
}

export async function renderPdfPagesToImages(
  buffer: ArrayBuffer,
  options: {
    scale?: number;
    mimeType?: 'image/jpeg' | 'image/png';
    quality?: number;
    maxPages?: number;
    onProgress?: (current: number, total: number) => void;
  } = {}
): Promise<{ totalPages: number; rendered: RenderedPdfPage[] }> {
  const {
    scale = 2,
    mimeType = 'image/jpeg',
    quality = 0.92,
    maxPages = 50,
    onProgress,
  } = options;

  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages;
  const limit = Math.min(totalPages, maxPages);
  const rendered: RenderedPdfPage[] = [];

  for (let pageNum = 1; pageNum <= limit; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context for PDF rendering.');
    }

    if (mimeType === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    await page.render({ canvasContext: ctx, viewport }).promise;

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error(`Failed to encode page ${pageNum}.`))),
        mimeType,
        quality
      );
    });

    const dataUrl = canvas.toDataURL(mimeType, quality);
    rendered.push({
      pageNumber: pageNum,
      width: canvas.width,
      height: canvas.height,
      blob,
      dataUrl,
    });

    onProgress?.(pageNum, limit);
  }

  return { totalPages, rendered };
}

export async function extractTextFromPdfBuffer(
  buffer: ArrayBuffer,
  maxPages = 100
): Promise<{
  totalPages: number;
  extractedPages: number;
  text: string;
  perPageText: { page: number; text: string }[];
}> {
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages;
  const limit = Math.min(totalPages, maxPages);
  const perPageText: { page: number; text: string }[] = [];

  for (let pageNum = 1; pageNum <= limit; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    let lastY: number | null = null;
    const parts: string[] = [];

    for (const item of textContent.items as Array<{ str?: string; transform?: number[] }>) {
      if (!item.str) continue;
      const y = item.transform?.[5] ?? null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        parts.push('\n');
      } else if (parts.length > 0 && !parts[parts.length - 1].endsWith('\n') && !parts[parts.length - 1].endsWith(' ')) {
        parts.push(' ');
      }
      parts.push(item.str);
      if (y !== null) lastY = y;
    }

    const pageText = parts.join('').replace(/[ \t]+\n/g, '\n').trim();
    perPageText.push({ page: pageNum, text: pageText });
  }

  const combined = perPageText
    .map((p) => `--- Page ${p.page} ---\n${p.text || '[No selectable text detected on this page — may be scanned image]'}`)
    .join('\n\n');

  return {
    totalPages,
    extractedPages: limit,
    text: combined,
    perPageText,
  };
}
