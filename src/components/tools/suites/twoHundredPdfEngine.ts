import { PDFDocument, PDFArray, PDFDict, PDFName, StandardFonts, degrees, rgb } from 'pdf-lib';
import QRCode from 'qrcode';
import {
  extractTextFromPdfBuffer,
  hasPdfMagicHeader,
  renderPdfPagesToImages,
} from '../../../utils/pdfWorker';

export interface TwoHundredPdfResult {
  reportText: string;
  blob?: Blob;
  fileName?: string;
}

export function getPdfToolConfig(toolId: string): {
  requiresUpload: boolean;
  primaryLabel: string;
  secondaryLabel?: string;
  defaultText: string;
  defaultOption: string;
  options?: { value: string; label: string }[];
} {
  switch (toolId) {
    case 'pdf-litigation-bates-stamper':
      return {
        requiresUpload: false,
        primaryLabel: 'Bates Prefix',
        secondaryLabel: 'Starting Number & Zero-Pad Width (e.g. 1)',
        defaultText: 'CASE-2026-',
        defaultOption: '6',
        options: [
          { value: '4', label: '4-digit padding (0001)' },
          { value: '6', label: '6-digit padding (000001)' },
          { value: '8', label: '8-digit padding (00000001)' },
        ],
      };
    case 'pdf-two-up-n-up-imposer':
      return {
        requiresUpload: true,
        primaryLabel: 'Sheet Footer Label (optional)',
        defaultText: 'Booklet Imposition',
        defaultOption: '2-up',
        options: [
          { value: '2-up', label: '2-Up Landscape Side-by-Side' },
          { value: '4-up', label: '4-Up 2x2 Grid Sheet' },
        ],
      };
    case 'pdf-isbn-barcode-label-adder':
      return {
        requiresUpload: false,
        primaryLabel: 'ISBN-13 / Book Identifier',
        defaultText: '978-0-13-468599-1',
        defaultOption: 'bottom-right',
        options: [
          { value: 'bottom-right', label: 'Bottom Right Back Cover' },
          { value: 'bottom-left', label: 'Bottom Left Corner' },
        ],
      };
    case 'pdf-duplex-binding-edge-aligner':
      return {
        requiresUpload: true,
        primaryLabel: 'Job Label',
        defaultText: 'Duplex Job',
        defaultOption: 'short-edge',
        options: [
          { value: 'short-edge', label: 'Flip Even Pages 180° (Short-Edge)' },
          { value: 'long-edge', label: 'Normalize All Pages Upright (0°)' },
        ],
      };
    case 'pdf-white-margin-trimmer':
      return {
        requiresUpload: true,
        primaryLabel: 'Trim Inset (points per side)',
        defaultText: '24',
        defaultOption: '24',
        options: [
          { value: '18', label: '18 pt (0.25 in)' },
          { value: '24', label: '24 pt (0.33 in)' },
          { value: '36', label: '36 pt (0.50 in)' },
        ],
      };
    case 'pdf-cmyk-separation-analyzer':
    case 'pdf-iso-archival-compliance-checker':
    case 'pdf-digital-signature-inspector':
    case 'pdf-font-embedding-inspector':
    case 'pdf-linearization-fast-web-tester':
    case 'pdf-accessibility-ua-auditor':
    case 'pdf-raster-flatten-tool':
    case 'pdf-stamp-annotation-cleaner':
    case 'pdf-form-xfa-to-acroform-converter':
    case 'pdf-prepress-crop-slug-imposer':
    case 'pdf-medical-dicom-attachment-exporter':
    case 'pdf-contract-execution-audit-trail':
      return {
        requiresUpload: true,
        primaryLabel: 'Notes / Audit Reference',
        defaultText: 'Compliance Audit Run',
        defaultOption: 'standard',
      };
    default:
      return {
        requiresUpload: false,
        primaryLabel: 'Document Content / Title',
        defaultText: 'Quarterly Executive Report\nPrepared for archival and client review.',
        defaultOption: 'standard',
      };
  }
}

function resolveDict(ctx: PDFDocument['context'], val: unknown): PDFDict | undefined {
  if (!val) return undefined;
  const looked = ctx.lookup(val as any);
  return looked instanceof PDFDict ? looked : undefined;
}

function resolveArray(ctx: PDFDocument['context'], val: unknown): PDFArray | undefined {
  if (!val) return undefined;
  const looked = ctx.lookup(val as any);
  return looked instanceof PDFArray ? looked : undefined;
}

export async function runTwoHundredPdfTool(params: {
  toolId: string;
  toolName: string;
  file: File | null;
  textInput: string;
  numInput1: number;
  optionA: string;
}): Promise<TwoHundredPdfResult> {
  const { toolId, toolName, file, textInput, numInput1, optionA } = params;

  let rawBuffer: ArrayBuffer | null = null;
  let pdfDoc: PDFDocument;

  if (file) {
    rawBuffer = await file.arrayBuffer();
    if (!hasPdfMagicHeader(rawBuffer)) {
      throw new Error(`"${file.name}" does not have a valid %PDF- file header.`);
    }
    pdfDoc = await PDFDocument.load(rawBuffer, { ignoreEncryption: true });
  } else {
    const cfg = getPdfToolConfig(toolId);
    if (cfg.requiresUpload) {
      throw new Error(`Please upload a PDF file first to run ${toolName}.`);
    }
    pdfDoc = await PDFDocument.create();
  }

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pages = pdfDoc.getPages();

  switch (toolId) {
    case 'pdf-litigation-bates-stamper': {
      if (pages.length === 0) {
        const p = pdfDoc.addPage([612, 792]);
        p.drawText('Litigation Exhibit Placeholder Page', { x: 56, y: 720, size: 14, font: bold });
      }
      const prefix = (textInput || 'EXHIBIT-').trim();
      const startNum = Math.max(1, Math.round(numInput1 || 1));
      const padWidth = Math.max(3, Number(optionA) || 6);
      const allPages = pdfDoc.getPages();
      const stampedIds: string[] = [];

      allPages.forEach((p, idx) => {
        const bates = `${prefix}${String(startNum + idx).padStart(padWidth, '0')}`;
        stampedIds.push(bates);
        const { width } = p.getSize();
        p.drawRectangle({
          x: width - 190,
          y: 16,
          width: 170,
          height: 20,
          color: rgb(1, 1, 1),
          borderColor: rgb(0.2, 0.25, 0.35),
          borderWidth: 0.75,
        });
        p.drawText(bates, {
          x: width - 182,
          y: 22,
          size: 9,
          font: bold,
          color: rgb(0.1, 0.12, 0.18),
        });
      });

      const bytes = await pdfDoc.save();
      return {
        reportText: `Stamped ${allPages.length} page(s) with sequential Bates numbers.\nRange: ${stampedIds[0]} .. ${stampedIds[stampedIds.length - 1]}`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `bates-${file?.name || 'document.pdf'}`,
      };
    }

    case 'pdf-cmyk-separation-analyzer': {
      const ctx = pdfDoc.context;
      const colorSpaces = new Set<string>();
      const rawAscii = rawBuffer ? new TextDecoder('latin1').decode(new Uint8Array(rawBuffer)) : '';
      const deviceCmykCount = (rawAscii.match(/\/DeviceCMYK/g) || []).length;
      const deviceRgbCount = (rawAscii.match(/\/DeviceRGB/g) || []).length;
      const separationCount = (rawAscii.match(/\/Separation/g) || []).length;
      const iccCount = (rawAscii.match(/\/ICCBased/g) || []).length;

      pages.forEach((p) => {
        const res = resolveDict(ctx, p.node.get(PDFName.of('Resources')));
        const cs = res ? resolveDict(ctx, res.get(PDFName.of('ColorSpace'))) : undefined;
        if (cs) {
          for (const [k] of cs.entries()) {
            colorSpaces.add(k.decodeText());
          }
        }
      });

      return {
        reportText: [
          `PDF Color Space Analysis: ${file?.name}`,
          `Pages inspected: ${pages.length}`,
          `Named ColorSpace dictionary keys: ${colorSpaces.size > 0 ? Array.from(colorSpaces).join(', ') : 'None declared explicitly'}`,
          `Token occurrences in PDF stream:`,
          `- /DeviceCMYK references: ${deviceCmykCount}`,
          `- /DeviceRGB references: ${deviceRgbCount}`,
          `- /Separation (spot inks): ${separationCount}`,
          `- /ICCBased profiles: ${iccCount}`,
          ``,
          deviceRgbCount > 0 && deviceCmykCount === 0
            ? 'Prepress Note: Document uses RGB streams; commercial offset presses generally require CMYK conversion.'
            : 'Prepress Note: Color space operators inspected directly from PDF byte stream.',
        ].join('\n'),
      };
    }

    case 'pdf-iso-archival-compliance-checker': {
      const hasTitle = Boolean(pdfDoc.getTitle()?.trim());
      const hasAuthor = Boolean(pdfDoc.getAuthor()?.trim());
      const marked = resolveDict(pdfDoc.context, pdfDoc.catalog.get(PDFName.of('MarkInfo')))?.get(PDFName.of('Marked'))?.toString() === 'true';
      const hasStructTree = Boolean(pdfDoc.catalog.get(PDFName.of('StructTreeRoot')));
      const hasOutputIntents = Boolean(pdfDoc.catalog.get(PDFName.of('OutputIntents')));
      const rawAscii = rawBuffer ? new TextDecoder('latin1').decode(new Uint8Array(rawBuffer)) : '';
      const hasJavaScript = /\/JS\b|\/JavaScript\b/.test(rawAscii);
      const isEncrypted = pdfDoc.isEncrypted;

      const checks = [
        `[${!isEncrypted ? 'PASS' : 'FAIL'}] No encryption dictionary (PDF/A forbids encryption)`,
        `[${!hasJavaScript ? 'PASS' : 'FAIL'}] No embedded JavaScript actions`,
        `[${hasOutputIntents ? 'PASS' : 'WARN'}] OutputIntents ICC profile dictionary ${hasOutputIntents ? 'present' : 'not found'}`,
        `[${hasTitle ? 'PASS' : 'WARN'}] XMP/Info Title metadata ${hasTitle ? `("${pdfDoc.getTitle()}")` : 'missing'}`,
        `[${hasStructTree && marked ? 'PASS' : 'WARN'}] Logical Tag Structure (required for PDF/A-1a / PDF/A-2a): ${hasStructTree && marked ? 'present' : 'not marked'}`,
      ];

      return {
        reportText: [
          `PDF/A Structural Checklist: ${file?.name}`,
          `Pages: ${pages.length} | Author: ${pdfDoc.getAuthor() || 'Unset'}`,
          ``,
          ...checks,
        ].join('\n'),
      };
    }

    case 'pdf-digital-signature-inspector': {
      const form = pdfDoc.getForm();
      const fields = form.getFields();
      const sigDetails: string[] = [];

      fields.forEach((f) => {
        const dict = f.acroField.dict;
        const ft = dict.get(PDFName.of('FT'))?.toString();
        if (ft === '/Sig') {
          const v = resolveDict(pdfDoc.context, dict.get(PDFName.of('V')));
          const signer = v?.get(PDFName.of('Name'))?.toString() || 'Unknown';
          const reason = v?.get(PDFName.of('Reason'))?.toString() || 'Not specified';
          const subFilter = v?.get(PDFName.of('SubFilter'))?.toString() || 'N/A';
          const signTime = v?.get(PDFName.of('M'))?.toString() || 'N/A';
          sigDetails.push(`Field "${f.getName()}": Signer=${signer}, SubFilter=${subFilter}, Date=${signTime}, Reason=${reason}`);
        }
      });

      return {
        reportText: [
          `PDF Signature Dictionary Inspection: ${file?.name}`,
          `Total Form Fields: ${fields.length}`,
          `Signature (/FT /Sig) Fields Found: ${sigDetails.length}`,
          sigDetails.length > 0
            ? sigDetails.join('\n')
            : 'No /Sig signature fields were detected in this PDF catalog.',
          '',
          'Disclosure: This inspects embedded PDF signature dictionaries locally; full X.509 trust-chain revocation checks require an enterprise PKI validator.',
        ].join('\n'),
      };
    }

    case 'pdf-two-up-n-up-imposer': {
      const imposedDoc = await PDFDocument.create();
      const perSheet = optionA === '4-up' ? 4 : 2;
      const sheetW = 841.89;
      const sheetH = 595.28;
      const embeddedPages = await imposedDoc.embedPages(pages);

      for (let i = 0; i < embeddedPages.length; i += perSheet) {
        const sheet = imposedDoc.addPage([sheetW, sheetH]);
        const cols = 2;
        const rows = perSheet === 4 ? 2 : 1;
        const cellW = (sheetW - 48) / cols;
        const cellH = (sheetH - 48) / rows;

        for (let slot = 0; slot < perSheet && i + slot < embeddedPages.length; slot++) {
          const ep = embeddedPages[i + slot];
          const col = slot % cols;
          const row = Math.floor(slot / cols);
          const scale = Math.min((cellW - 12) / ep.width, (cellH - 12) / ep.height);
          const drawW = ep.width * scale;
          const drawH = ep.height * scale;
          const x = 24 + col * cellW + (cellW - drawW) / 2;
          const y = sheetH - 24 - (row + 1) * cellH + (cellH - drawH) / 2;
          sheet.drawPage(ep, { x, y, width: drawW, height: drawH });
        }
      }

      const bytes = await imposedDoc.save();
      return {
        reportText: `Imposed ${pages.length} source page(s) into ${imposedDoc.getPageCount()} ${optionA} landscape sheet(s).`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `${optionA}-${file?.name || 'imposed.pdf'}`,
      };
    }

    case 'pdf-font-embedding-inspector': {
      const ctx = pdfDoc.context;
      const seen = new Map<string, string>();

      pages.forEach((p, idx) => {
        const res = resolveDict(ctx, p.node.get(PDFName.of('Resources')));
        const fonts = res ? resolveDict(ctx, res.get(PDFName.of('Font'))) : undefined;
        if (!fonts) return;
        for (const [alias, ref] of fonts.entries()) {
          const fd = resolveDict(ctx, ref);
          if (!fd) continue;
          const baseFont = fd.get(PDFName.of('BaseFont'))?.toString() || alias.decodeText();
          const subtype = fd.get(PDFName.of('Subtype'))?.toString() || 'Unknown';
          const desc = resolveDict(ctx, fd.get(PDFName.of('FontDescriptor')));
          const hasEmbeddedStream = Boolean(
            desc?.get(PDFName.of('FontFile')) ||
              desc?.get(PDFName.of('FontFile2')) ||
              desc?.get(PDFName.of('FontFile3'))
          );
          if (!seen.has(baseFont)) {
            seen.set(
              baseFont,
              `Page ${idx + 1}+ | BaseFont=${baseFont} | Subtype=${subtype} | EmbeddedStream=${hasEmbeddedStream ? 'Yes' : 'No (Standard/External)'}`
            );
          }
        }
      });

      return {
        reportText: [
          `Font Dictionary Inspection: ${file?.name}`,
          `Unique Font Entries Found: ${seen.size}`,
          seen.size > 0 ? Array.from(seen.values()).join('\n') : 'No page /Font resources found (pages may be purely raster images or blank).',
        ].join('\n'),
      };
    }

    case 'pdf-raster-flatten-tool': {
      if (!rawBuffer) throw new Error('Please upload a PDF to raster-flatten.');
      const { rendered, totalPages } = await renderPdfPagesToImages(rawBuffer.slice(0), {
        scale: 1.5,
        mimeType: 'image/jpeg',
        quality: 0.88,
        maxPages: 25,
      });
      const flatDoc = await PDFDocument.create();
      for (const pageImg of rendered) {
        const imgBytes = await pageImg.blob.arrayBuffer();
        const jpg = await flatDoc.embedJpg(imgBytes);
        const p = flatDoc.addPage([pageImg.width * 0.5, pageImg.height * 0.5]);
        p.drawImage(jpg, { x: 0, y: 0, width: p.getWidth(), height: p.getHeight() });
      }
      const bytes = await flatDoc.save();
      return {
        reportText: `Raster-flattened ${rendered.length} of ${totalPages} page(s) into non-editable flattened JPEG PDF pages (max 25 pages per browser pass).`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `flattened-${file?.name || 'document.pdf'}`,
      };
    }

    case 'pdf-linearization-fast-web-tester': {
      const head = rawBuffer ? new TextDecoder('latin1').decode(new Uint8Array(rawBuffer.slice(0, 2048))) : '';
      const isLinearized = /\/Linearized\b/.test(head);
      const versionMatch = head.match(/%PDF-(\d+\.\d+)/);
      return {
        reportText: [
          `Fast Web View Inspection: ${file?.name}`,
          `PDF Header Version: ${versionMatch ? versionMatch[1] : 'Unknown'}`,
          `File Size: ${file ? `${(file.size / 1024).toFixed(1)} KB` : 'N/A'}`,
          `Linearized Dictionary Found in First 2KB: ${isLinearized ? 'YES (Fast Web View enabled)' : 'NO (Standard cross-reference layout)'}`,
        ].join('\n'),
      };
    }

    case 'pdf-duplex-binding-edge-aligner': {
      pages.forEach((p, idx) => {
        if (optionA === 'short-edge') {
          if (idx % 2 === 1) {
            p.setRotation(degrees((p.getRotation().angle + 180) % 360));
          }
        } else {
          p.setRotation(degrees(0));
        }
      });
      const bytes = await pdfDoc.save();
      return {
        reportText: `Updated rotation on ${pages.length} page(s) using mode "${optionA}".`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `duplex-${file?.name || 'document.pdf'}`,
      };
    }

    case 'pdf-prepress-crop-slug-imposer': {
      pages.forEach((p, idx) => {
        const { width, height } = p.getSize();
        const m = 18;
        p.drawLine({ start: { x: m, y: 4 }, end: { x: m, y: m }, thickness: 0.6, color: rgb(0, 0, 0) });
        p.drawLine({ start: { x: 4, y: m }, end: { x: m, y: m }, thickness: 0.6, color: rgb(0, 0, 0) });
        p.drawLine({ start: { x: width - m, y: 4 }, end: { x: width - m, y: m }, thickness: 0.6, color: rgb(0, 0, 0) });
        p.drawLine({ start: { x: width - 4, y: m }, end: { x: width - m, y: m }, thickness: 0.6, color: rgb(0, 0, 0) });
        p.drawLine({ start: { x: m, y: height - 4 }, end: { x: m, y: height - m }, thickness: 0.6, color: rgb(0, 0, 0) });
        p.drawLine({ start: { x: 4, y: height - m }, end: { x: m, y: height - m }, thickness: 0.6, color: rgb(0, 0, 0) });
        p.drawLine({ start: { x: width - m, y: height - 4 }, end: { x: width - m, y: height - m }, thickness: 0.6, color: rgb(0, 0, 0) });
        p.drawLine({ start: { x: width - 4, y: height - m }, end: { x: width - m, y: height - m }, thickness: 0.6, color: rgb(0, 0, 0) });
        p.drawText(`JOB SLUG: ${textInput || file?.name || 'PREPRESS'} | PAGE ${idx + 1}/${pages.length}`, {
          x: m + 8,
          y: 7,
          size: 6.5,
          font,
          color: rgb(0.2, 0.2, 0.2),
        });
      });
      const bytes = await pdfDoc.save();
      return {
        reportText: `Added corner crop marks and job slug metadata to ${pages.length} page(s).`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `crop-slug-${file?.name || 'prepress.pdf'}`,
      };
    }

    case 'pdf-form-xfa-to-acroform-converter': {
      const form = pdfDoc.getForm();
      const hasXfa = Boolean(form.acroForm.dict.get(PDFName.of('XFA')));
      const fields = form.getFields();
      if (hasXfa) {
        form.acroForm.dict.delete(PDFName.of('XFA'));
      }
      const bytes = await pdfDoc.save();
      return {
        reportText: [
          `Form Structure Audit: ${file?.name}`,
          `Dynamic XFA stream detected: ${hasXfa ? 'Yes (removed XFA dictionary to force AcroForm rendering)' : 'No'}`,
          `Standard AcroForm Fields preserved: ${fields.length}`,
          fields.slice(0, 20).map((f) => `- ${f.getName()}`).join('\n') || '- None',
        ].join('\n'),
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `acroform-${file?.name || 'form.pdf'}`,
      };
    }

    case 'pdf-accessibility-ua-auditor': {
      const markInfo = resolveDict(pdfDoc.context, pdfDoc.catalog.get(PDFName.of('MarkInfo')));
      const isMarked = markInfo?.get(PDFName.of('Marked'))?.toString() === 'true';
      const hasStruct = Boolean(pdfDoc.catalog.get(PDFName.of('StructTreeRoot')));
      const lang = pdfDoc.catalog.get(PDFName.of('Lang'))?.toString() || 'Missing';
      const title = pdfDoc.getTitle() || 'Missing';
      const extracted = rawBuffer ? await extractTextFromPdfBuffer(rawBuffer.slice(0), 10) : null;
      const chars = extracted?.text.length ?? 0;

      return {
        reportText: [
          `PDF/UA Accessibility Audit (Client-Side Structural Check): ${file?.name}`,
          `Pages inspected: ${pages.length}`,
          `- Document Title metadata: ${title}`,
          `- Catalog /Lang attribute: ${lang}`,
          `- MarkInfo /Marked flag: ${isMarked ? 'true' : 'false / missing'}`,
          `- StructTreeRoot logical tag tree: ${hasStruct ? 'Present' : 'Missing'}`,
          `- Extractable text sample (first 10 pages): ${chars} characters`,
        ].join('\n'),
      };
    }

    case 'pdf-white-margin-trimmer': {
      const trimPts = Math.max(4, Math.min(120, Number(optionA) || Number(textInput) || 24));
      pages.forEach((p) => {
        const box = p.getCropBox();
        if (box.width > trimPts * 2 + 40 && box.height > trimPts * 2 + 40) {
          p.setCropBox(box.x + trimPts, box.y + trimPts, box.width - trimPts * 2, box.height - trimPts * 2);
        }
      });
      const bytes = await pdfDoc.save();
      return {
        reportText: `Applied ${trimPts}pt inset crop box around all ${pages.length} page(s).`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `trimmed-${file?.name || 'document.pdf'}`,
      };
    }

    case 'pdf-stamp-annotation-cleaner': {
      let removed = 0;
      pages.forEach((p) => {
        const annots = resolveArray(pdfDoc.context, p.node.get(PDFName.of('Annots')));
        if (annots && annots.size() > 0) {
          removed += annots.size();
          p.node.delete(PDFName.of('Annots'));
        }
      });
      const bytes = await pdfDoc.save();
      return {
        reportText: `Removed ${removed} annotation/stamp object(s) across ${pages.length} page(s).`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `cleaned-${file?.name || 'document.pdf'}`,
      };
    }

    case 'pdf-isbn-barcode-label-adder': {
      const isbn = (textInput || '978-0-13-468599-1').trim();
      const targetPage = pages.length > 0 ? pages[pages.length - 1] : pdfDoc.addPage([595.28, 841.89]);
      const qrDataUrl = await QRCode.toDataURL(`ISBN:${isbn}`, { margin: 1, width: 120 });
      const qrBytes = await fetch(qrDataUrl).then((r) => r.arrayBuffer());
      const qrImg = await pdfDoc.embedPng(qrBytes);
      const x = optionA === 'bottom-left' ? 36 : targetPage.getWidth() - 150;
      targetPage.drawRectangle({ x: x - 6, y: 24, width: 124, height: 102, color: rgb(1, 1, 1), borderColor: rgb(0.2, 0.2, 0.2), borderWidth: 0.75 });
      targetPage.drawImage(qrImg, { x: x + 18, y: 44, width: 72, height: 72 });
      targetPage.drawText(`ISBN ${isbn}`, { x, y: 31, size: 7.5, font: bold, color: rgb(0.05, 0.05, 0.05) });

      const bytes = await pdfDoc.save();
      return {
        reportText: `Stamped scannable ISBN verification badge (${isbn}) onto page ${pdfDoc.getPageCount()}.`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `isbn-${isbn.replace(/[^0-9A-Za-z-]/g, '')}.pdf`,
      };
    }

    case 'pdf-catalog-index-generator': {
      const tocPage = pdfDoc.insertPage(0, [595.28, 841.89]);
      tocPage.drawText('DOCUMENT INDEX & PAGE DIRECTORY', { x: 48, y: 785, size: 16, font: bold, color: rgb(0.1, 0.18, 0.4) });
      const lines = (textInput || 'Section 1: Overview\nSection 2: Technical Specifications\nSection 3: Appendix').split('\n').filter(Boolean);
      const countPages = Math.max(lines.length, pdfDoc.getPageCount() - 1);
      lines.slice(0, 28).forEach((entry, idx) => {
        tocPage.drawText(`${idx + 1}. ${entry.slice(0, 68)}`, { x: 48, y: 740 - idx * 22, size: 10.5, font });
        tocPage.drawText(`p. ${Math.min(countPages, idx + 2)}`, { x: 520, y: 740 - idx * 22, size: 10.5, font: bold });
      });
      const bytes = await pdfDoc.save();
      return {
        reportText: `Prepended an indexed directory page with ${lines.length} entries.`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `indexed-${file?.name || 'catalog.pdf'}`,
      };
    }

    case 'pdf-medical-dicom-attachment-exporter': {
      const namesDict = resolveDict(pdfDoc.context, pdfDoc.catalog.get(PDFName.of('Names')));
      const embeddedFiles = namesDict ? resolveDict(pdfDoc.context, namesDict.get(PDFName.of('EmbeddedFiles'))) : undefined;
      const namesArr = embeddedFiles ? resolveArray(pdfDoc.context, embeddedFiles.get(PDFName.of('Names'))) : undefined;
      const foundNames: string[] = [];
      if (namesArr) {
        for (let i = 0; i < namesArr.size(); i += 2) {
          foundNames.push(namesArr.get(i).toString());
        }
      }
      return {
        reportText: [
          `Embedded File Catalog Inspection: ${file?.name}`,
          `Embedded /Names/EmbeddedFiles Entries: ${foundNames.length}`,
          foundNames.length > 0 ? foundNames.join('\n') : 'No embedded file attachments found in the PDF catalog.',
        ].join('\n'),
      };
    }

    case 'pdf-sheet-music-transposition-preparer': {
      const staffPage = pdfDoc.addPage([595.28, 841.89]);
      staffPage.drawText(textInput || 'Blank 10-Stave Sheet Music Manuscript', { x: 48, y: 795, size: 14, font: bold });
      for (let staff = 0; staff < 10; staff++) {
        const baseY = 740 - staff * 68;
        for (let line = 0; line < 5; line++) {
          staffPage.drawLine({ start: { x: 48, y: baseY - line * 5 }, end: { x: 547, y: baseY - line * 5 }, thickness: 0.6, color: rgb(0.25, 0.25, 0.25) });
        }
      }
      const bytes = await pdfDoc.save();
      return {
        reportText: `Generated 10-stave print-ready sheet music PDF.`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `sheet-music.pdf`,
      };
    }

    case 'pdf-contract-execution-audit-trail': {
      const bytesRaw = new Uint8Array(rawBuffer || new ArrayBuffer(0));
      const hashBuf = await crypto.subtle.digest('SHA-256', bytesRaw);
      const sha256 = Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      const certPage = pdfDoc.addPage([595.28, 841.89]);
      certPage.drawText('DOCUMENT INTEGRITY & AUDIT TRAIL APPENDIX', { x: 48, y: 780, size: 15, font: bold, color: rgb(0.1, 0.2, 0.45) });
      certPage.drawText(`Source Filename: ${file?.name}`, { x: 48, y: 740, size: 10.5, font });
      certPage.drawText(`Original Byte Size: ${file?.size ?? 0} bytes`, { x: 48, y: 720, size: 10.5, font });
      certPage.drawText(`Source SHA-256 Digest: ${sha256}`, { x: 48, y: 700, size: 8.5, font });
      certPage.drawText(`Generated UTC: ${new Date().toISOString()}`, { x: 48, y: 680, size: 10.5, font });
      certPage.drawText(`Reference Note: ${textInput || 'Verified local audit trail'}`, { x: 48, y: 655, size: 10.5, font, maxWidth: 495 });

      const outBytes = await pdfDoc.save();
      return {
        reportText: `Appended cryptographic SHA-256 audit page.\nSource SHA-256: ${sha256}`,
        blob: new Blob([outBytes], { type: 'application/pdf' }),
        fileName: `audit-${file?.name || 'contract.pdf'}`,
      };
    }

    case 'pdf-bar-chart-report-stitching':
    default: {
      if (pages.length === 0) {
        const p = pdfDoc.addPage([595.28, 841.89]);
        p.drawText(toolName, { x: 48, y: 785, size: 16, font: bold, color: rgb(0.1, 0.2, 0.4) });
        p.drawText(textInput || 'Report Summary', { x: 48, y: 745, size: 11, font, maxWidth: 495 });
        // Draw simple data bars from comma-separated numbers in textInput if any, else default bars
        const nums = (textInput.match(/\d+(?:\.\d+)?/g) || ['42', '68', '85', '54', '92']).slice(0, 6).map(Number);
        const maxVal = Math.max(1, ...nums);
        nums.forEach((n, idx) => {
          const barH = (n / maxVal) * 160;
          const x = 60 + idx * 75;
          p.drawRectangle({ x, y: 450, width: 42, height: barH, color: rgb(0.31, 0.27, 0.9) });
          p.drawText(String(n), { x: x + 10, y: 456 + barH, size: 9, font: bold });
        });
      }
      const bytes = await pdfDoc.save();
      return {
        reportText: `Rendered ${pdfDoc.getPageCount()}-page PDF output for ${toolName}.`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        fileName: `${toolId}.pdf`,
      };
    }
  }
}
