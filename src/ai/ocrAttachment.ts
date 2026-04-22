import Tesseract from 'tesseract.js';

const MIN_PDF_TEXT_LENGTH = 80;

async function ocrImageBuffer(buffer: Buffer): Promise<string> {
  const result = await Tesseract.recognize(buffer, 'eng', { logger: () => {} });
  return result.data.text.trim();
}

async function pdfToImageBuffers(pdfBuffer: Buffer): Promise<Buffer[]> {
  // pdfjs-dist v5 is ESM-only — dynamic import lets CJS consumers use it
  const pdfjsLib = await import('pdfjs-dist');
  const { createCanvas } = await import('canvas');

  // Disable the web worker; irrelevant in Node.js
  pdfjsLib.GlobalWorkerOptions.workerSrc = '';

  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useWorkerFetch: false,
    isEvalSupported: false,
    useSystemFonts: true,
  }).promise;

  const images: Buffer[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    // Scale 2× so tesseract gets enough resolution
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas = createCanvas(viewport.width, viewport.height);
    const ctx = canvas.getContext('2d');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await page.render({ canvasContext: ctx as any, canvas: canvas as any, viewport }).promise;
    images.push(canvas.toBuffer('image/png'));
  }

  return images;
}

export async function ocrImage(buffer: Buffer): Promise<string> {
  return ocrImageBuffer(buffer);
}

/** OCRs a PDF. For text-based PDFs, caller should prefer pdf-parse and only
 *  call this when extracted text is too sparse (< MIN_PDF_TEXT_LENGTH chars). */
export async function ocrPdf(buffer: Buffer): Promise<string> {
  const pages = await pdfToImageBuffers(buffer);
  const texts = await Promise.all(pages.map(ocrImageBuffer));
  return texts.join('\n\n').trim();
}

export { MIN_PDF_TEXT_LENGTH };
