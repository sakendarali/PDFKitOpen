import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import JSZip from "jszip";
import type { MetadataResponse, ProcessResponse } from "./api";

function makeBlobResponse(
  blob: Blob,
  filename: string,
  extra: Partial<ProcessResponse> = {}
): ProcessResponse {
  const url = URL.createObjectURL(blob);
  return {
    success: true,
    file_id: crypto.randomUUID(),
    filename,
    file_size: blob.size,
    download_url: url,
    ...extra,
  };
}

function parsePageIndices(spec: string, totalPages: number): number[] {
  const trimmed = spec.trim().toLowerCase();
  if (!trimmed || trimmed === "all") {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const indices: number[] = [];
  for (const part of trimmed.split(",")) {
    const token = part.trim();
    if (!token) continue;
    if (token.includes("-")) {
      const [startStr, endStr] = token.split("-").map((s) => s.trim());
      const start = Math.max(1, parseInt(startStr, 10));
      const end = Math.min(totalPages, parseInt(endStr, 10));
      if (!Number.isNaN(start) && !Number.isNaN(end) && start <= end) {
        for (let p = start; p <= end; p++) indices.push(p - 1);
      }
    } else {
      const p = parseInt(token, 10);
      if (!Number.isNaN(p) && p >= 1 && p <= totalPages) {
        indices.push(p - 1);
      }
    }
  }
  return indices;
}

async function fileToEmbeddableImageBytes(
  file: File
): Promise<{ bytes: Uint8Array; type: "jpg" | "png" }> {
  const buf = await file.arrayBuffer();
  const mime = file.type.toLowerCase();
  if (mime === "image/jpeg" || mime === "image/jpg") {
    return { bytes: new Uint8Array(buf), type: "jpg" };
  }
  if (mime === "image/png") {
    return { bytes: new Uint8Array(buf), type: "png" };
  }
  // Convert WebP / other browser-supported formats to PNG via canvas
  const blobUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Failed to decode image: ${file.name}`));
      image.src = blobUrl;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.drawImage(img, 0, 0);
    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Failed to encode PNG"))),
        "image/png"
      );
    });
    return { bytes: new Uint8Array(await pngBlob.arrayBuffer()), type: "png" };
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

export const clientPdfApi = {
  async merge(files: File[]): Promise<ProcessResponse> {
    if (files.length < 2) {
      throw new Error("Please select at least 2 PDF files to merge.");
    }
    const merged = await PDFDocument.create();
    for (const file of files) {
      const src = await PDFDocument.load(await file.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const copied = await merged.copyPages(src, src.getPageIndices());
      copied.forEach((p) => merged.addPage(p));
    }
    const bytes = await merged.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    return makeBlobResponse(blob, "merged.pdf", {
      page_count: merged.getPageCount(),
    });
  },

  async split(file: File, mode: string, pageRange?: string): Promise<ProcessResponse> {
    const src = await PDFDocument.load(await file.arrayBuffer(), {
      ignoreEncryption: true,
    });
    const total = src.getPageCount();
    const baseName = file.name.replace(/\.pdf$/i, "");

    if (mode === "all") {
      const zip = new JSZip();
      for (let i = 0; i < total; i++) {
        const single = await PDFDocument.create();
        const [page] = await single.copyPages(src, [i]);
        single.addPage(page);
        const bytes = await single.save({ useObjectStreams: true });
        zip.file(`${baseName}_page_${i + 1}.pdf`, bytes);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      return makeBlobResponse(zipBlob, `${baseName}_split.zip`, {
        page_count: total,
      });
    }

    const indices = parsePageIndices(pageRange || "1", total);
    if (indices.length === 0) {
      throw new Error(`No valid pages found in range "${pageRange}" (1-${total}).`);
    }
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, indices);
    copied.forEach((p) => out.addPage(p));
    const bytes = await out.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    return makeBlobResponse(blob, `${baseName}_extracted.pdf`, {
      page_count: out.getPageCount(),
    });
  },

  async compress(
    file: File,
    level: "low" | "medium" | "high"
  ): Promise<ProcessResponse> {
    const src = await PDFDocument.load(await file.arrayBuffer(), {
      ignoreEncryption: true,
    });
    if (level === "high") {
      src.setTitle("");
      src.setAuthor("");
      src.setSubject("");
      src.setKeywords([]);
      src.setCreator("");
      src.setProducer("");
    }
    const bytes = await src.save({
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: level === "high" ? 200 : 50,
    });
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    const originalSize = file.size;
    const compressedSize = blob.size;
    const savedBytes = Math.max(0, originalSize - compressedSize);
    const ratio =
      originalSize > 0
        ? Math.round((savedBytes / originalSize) * 1000) / 10
        : 0;
    const baseName = file.name.replace(/\.pdf$/i, "");
    return makeBlobResponse(blob, `${baseName}_compressed.pdf`, {
      page_count: src.getPageCount(),
      original_size: originalSize,
      compressed_size: compressedSize,
      saved_bytes: savedBytes,
      compression_ratio: ratio,
    });
  },

  async imageToPdf(
    files: File[],
    pageSize: string = "a4",
    orientation: string = "auto",
    margin: string = "small"
  ): Promise<ProcessResponse> {
    const pdf = await PDFDocument.create();
    const marginMap: Record<string, number> = {
      none: 0,
      small: 20,
      medium: 40,
      large: 64,
    };
    const m = marginMap[margin] ?? 20;

    const sizes: Record<string, [number, number]> = {
      a4: [595.28, 841.89],
      letter: [612, 792],
    };

    for (const file of files) {
      const { bytes, type } = await fileToEmbeddableImageBytes(file);
      const image =
        type === "jpg" ? await pdf.embedJpg(bytes) : await pdf.embedPng(bytes);
      const imgW = image.width;
      const imgH = image.height;

      let pageW: number;
      let pageH: number;

      if (pageSize === "fit") {
        pageW = imgW + m * 2;
        pageH = imgH + m * 2;
      } else {
        const [baseW, baseH] = sizes[pageSize] ?? sizes.a4;
        const isLandscape =
          orientation === "landscape" ||
          (orientation === "auto" && imgW > imgH);
        pageW = isLandscape ? baseH : baseW;
        pageH = isLandscape ? baseW : baseH;
      }

      const page = pdf.addPage([pageW, pageH]);
      const availW = Math.max(1, pageW - m * 2);
      const availH = Math.max(1, pageH - m * 2);
      const scale = Math.min(availW / imgW, availH / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      page.drawImage(image, {
        x: (pageW - drawW) / 2,
        y: (pageH - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }

    const bytes = await pdf.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    return makeBlobResponse(blob, "images.pdf", {
      page_count: pdf.getPageCount(),
    });
  },

  async getMetadata(file: File): Promise<MetadataResponse> {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), {
      ignoreEncryption: true,
    });
    return {
      success: true,
      filename: file.name,
      metadata: {
        title: pdf.getTitle() || "",
        author: pdf.getAuthor() || "",
        subject: pdf.getSubject() || "",
        keywords: pdf.getKeywords() || "",
        creator: pdf.getCreator() || "",
        producer: pdf.getProducer() || "",
        creation_date: pdf.getCreationDate()?.toISOString() || "",
        mod_date: pdf.getModificationDate()?.toISOString() || "",
        page_count: pdf.getPageCount(),
        is_encrypted: pdf.isEncrypted,
        format: "PDF",
      },
    };
  },

  async updateMetadata(
    file: File,
    metadata: {
      title?: string;
      author?: string;
      subject?: string;
      keywords?: string;
      creator?: string;
      producer?: string;
    }
  ): Promise<ProcessResponse> {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), {
      ignoreEncryption: true,
    });
    if (metadata.title !== undefined) pdf.setTitle(metadata.title);
    if (metadata.author !== undefined) pdf.setAuthor(metadata.author);
    if (metadata.subject !== undefined) pdf.setSubject(metadata.subject);
    if (metadata.keywords !== undefined) {
      pdf.setKeywords(
        metadata.keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean)
      );
    }
    if (metadata.creator !== undefined) pdf.setCreator(metadata.creator);
    if (metadata.producer !== undefined) pdf.setProducer(metadata.producer);

    const bytes = await pdf.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    const baseName = file.name.replace(/\.pdf$/i, "");
    return makeBlobResponse(blob, `${baseName}_metadata.pdf`, {
      page_count: pdf.getPageCount(),
      updated_metadata: {
        title: metadata.title ?? "",
        author: metadata.author ?? "",
        subject: metadata.subject ?? "",
        keywords: metadata.keywords ?? "",
        creator: metadata.creator ?? "",
        producer: metadata.producer ?? "",
      },
    });
  },

  async rotate(
    file: File,
    rotation: number,
    pages: string = "all"
  ): Promise<ProcessResponse> {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), {
      ignoreEncryption: true,
    });
    const allPages = pdf.getPages();
    const indices = parsePageIndices(pages, allPages.length);
    for (const idx of indices) {
      const page = allPages[idx];
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + rotation) % 360));
    }
    const bytes = await pdf.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    const baseName = file.name.replace(/\.pdf$/i, "");
    return makeBlobResponse(blob, `${baseName}_rotated.pdf`, {
      page_count: pdf.getPageCount(),
    });
  },

  async reorder(file: File, newOrder: string): Promise<ProcessResponse> {
    const src = await PDFDocument.load(await file.arrayBuffer(), {
      ignoreEncryption: true,
    });
    const total = src.getPageCount();
    const indices = parsePageIndices(newOrder, total);
    if (indices.length === 0) {
      throw new Error(`Invalid page order "${newOrder}" for ${total}-page PDF.`);
    }
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, indices);
    copied.forEach((p) => out.addPage(p));
    const bytes = await out.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    const baseName = file.name.replace(/\.pdf$/i, "");
    return makeBlobResponse(blob, `${baseName}_reordered.pdf`, {
      page_count: out.getPageCount(),
      remaining_pages: out.getPageCount(),
    });
  },

  async deletePages(file: File, pages: string): Promise<ProcessResponse> {
    const src = await PDFDocument.load(await file.arrayBuffer(), {
      ignoreEncryption: true,
    });
    const total = src.getPageCount();
    const toDelete = new Set(parsePageIndices(pages, total));
    const keepIndices = Array.from({ length: total }, (_, i) => i).filter(
      (i) => !toDelete.has(i)
    );
    if (keepIndices.length === 0) {
      throw new Error("Cannot delete all pages from the PDF.");
    }
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, keepIndices);
    copied.forEach((p) => out.addPage(p));
    const bytes = await out.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    const baseName = file.name.replace(/\.pdf$/i, "");
    return makeBlobResponse(blob, `${baseName}_deleted.pdf`, {
      page_count: out.getPageCount(),
      remaining_pages: out.getPageCount(),
    });
  },

  async watermark(
    file: File,
    text: string,
    opacity: number = 0.3,
    fontSize: number = 48,
    rotation: number = 45
  ): Promise<ProcessResponse> {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), {
      ignoreEncryption: true,
    });
    const font = await pdf.embedFont(StandardFonts.HelveticaBold);
    const pages = pdf.getPages();
    for (const page of pages) {
      const { width, height } = page.getSize();
      const textWidth = font.widthOfTextAtSize(text, fontSize);
      page.drawText(text, {
        x: Math.max(20, (width - textWidth * Math.cos((rotation * Math.PI) / 180)) / 2),
        y: height / 2,
        size: fontSize,
        font,
        color: rgb(0.45, 0.45, 0.5),
        opacity,
        rotate: degrees(rotation),
      });
    }
    const bytes = await pdf.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    const baseName = file.name.replace(/\.pdf$/i, "");
    return makeBlobResponse(blob, `${baseName}_watermarked.pdf`, {
      page_count: pages.length,
    });
  },

  async pageNumbers(
    file: File,
    position: string = "bottom-center",
    formatStyle: string = "Page {page} of {total}",
    fontSize: number = 10,
    startNum: number = 1
  ): Promise<ProcessResponse> {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), {
      ignoreEncryption: true,
    });
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const pages = pdf.getPages();
    const total = pages.length;

    pages.forEach((page, idx) => {
      const { width, height } = page.getSize();
      const label = formatStyle
        .replace(/\{page\}/g, String(startNum + idx))
        .replace(/\{total\}/g, String(startNum + total - 1));
      const textWidth = font.widthOfTextAtSize(label, fontSize);
      const margin = 24;

      let x = (width - textWidth) / 2;
      if (position.endsWith("left")) x = margin;
      else if (position.endsWith("right")) x = width - textWidth - margin;

      const y = position.startsWith("top") ? height - margin - fontSize : margin;

      page.drawText(label, {
        x,
        y,
        size: fontSize,
        font,
        color: rgb(0.25, 0.25, 0.28),
      });
    });

    const bytes = await pdf.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    const baseName = file.name.replace(/\.pdf$/i, "");
    return makeBlobResponse(blob, `${baseName}_numbered.pdf`, {
      page_count: total,
    });
  },

  async toImages(
    file: File,
    format: "jpg" | "png" = "jpg",
    dpi: number = 150
  ): Promise<ProcessResponse> {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url
    ).toString();

    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() })
      .promise;
    const total = doc.numPages;
    const zip = new JSZip();
    const scale = dpi / 72;
    const mime = format === "png" ? "image/png" : "image/jpeg";
    const baseName = file.name.replace(/\.pdf$/i, "");

    for (let i = 1; i <= total; i++) {
      const page = await doc.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable");
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;

      const imgBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Failed to render page"))),
          mime,
          0.92
        );
      });
      zip.file(`${baseName}_page_${i}.${format}`, imgBlob);
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    return makeBlobResponse(zipBlob, `${baseName}_images.zip`, {
      images_converted: total,
      format,
    });
  },

  async protect(file: File, password: string): Promise<ProcessResponse> {
    void file;
    void password;
    throw new Error(
      "AES-256 PDF password encryption requires the FastAPI backend server (not supported in static GitHub Pages mode)."
    );
  },
};
