import { clientPdfApi } from "./client-pdf";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";
const USE_CLIENT_ENGINE =
  process.env.NEXT_PUBLIC_STATIC_MODE === "true" && !API_BASE;

export interface ProcessResponse {
  success: boolean;
  message?: string;
  file_id: string;
  filename: string;
  file_size: number;
  download_url: string;
  page_count?: number;
  original_size?: number;
  compressed_size?: number;
  saved_bytes?: number;
  compression_ratio?: number;
  updated_metadata?: Record<string, string>;
  remaining_pages?: number;
  images_converted?: number;
  format?: string;
}

export interface MetadataResponse {
  success: boolean;
  filename: string;
  metadata: {
    title: string;
    author: string;
    subject: string;
    keywords: string;
    creator: string;
    producer: string;
    creation_date: string;
    mod_date: string;
    page_count: number;
    is_encrypted: boolean;
    format: string;
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorMsg = `Server error (${res.status})`;
    try {
      const errorJson = await res.json();
      if (errorJson.detail) {
        errorMsg = typeof errorJson.detail === "string" ? errorJson.detail : JSON.stringify(errorJson.detail);
      }
    } catch {
      // Keep default errorMsg
    }
    throw new Error(errorMsg);
  }
  return res.json();
}

export const api = {
  async merge(files: File[]): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) return clientPdfApi.merge(files);
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const res = await fetch(`${API_BASE}/api/pdf/merge`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async split(file: File, mode: string, pageRange?: string): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) return clientPdfApi.split(file, mode, pageRange);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("mode", mode);
    if (pageRange) formData.append("page_range", pageRange);
    const res = await fetch(`${API_BASE}/api/pdf/split`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async compress(file: File, level: "low" | "medium" | "high"): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) return clientPdfApi.compress(file, level);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("level", level);
    const res = await fetch(`${API_BASE}/api/pdf/compress`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async imageToPdf(
    files: File[],
    pageSize: string = "a4",
    orientation: string = "auto",
    margin: string = "small"
  ): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) {
      return clientPdfApi.imageToPdf(files, pageSize, orientation, margin);
    }
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("page_size", pageSize);
    formData.append("orientation", orientation);
    formData.append("margin", margin);
    const res = await fetch(`${API_BASE}/api/pdf/image-to-pdf`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async getMetadata(file: File): Promise<MetadataResponse> {
    if (USE_CLIENT_ENGINE) return clientPdfApi.getMetadata(file);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE}/api/pdf/metadata`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<MetadataResponse>(res);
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
    if (USE_CLIENT_ENGINE) return clientPdfApi.updateMetadata(file, metadata);
    const formData = new FormData();
    formData.append("file", file);
    if (metadata.title !== undefined) formData.append("title", metadata.title);
    if (metadata.author !== undefined) formData.append("author", metadata.author);
    if (metadata.subject !== undefined) formData.append("subject", metadata.subject);
    if (metadata.keywords !== undefined) formData.append("keywords", metadata.keywords);
    if (metadata.creator !== undefined) formData.append("creator", metadata.creator);
    if (metadata.producer !== undefined) formData.append("producer", metadata.producer);

    const res = await fetch(`${API_BASE}/api/pdf/metadata/update`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async rotate(file: File, rotation: number, pages: string = "all"): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) return clientPdfApi.rotate(file, rotation, pages);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("rotation", rotation.toString());
    formData.append("pages", pages);
    const res = await fetch(`${API_BASE}/api/pdf/rotate`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async reorder(file: File, newOrder: string): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) return clientPdfApi.reorder(file, newOrder);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("new_order", newOrder);
    const res = await fetch(`${API_BASE}/api/pdf/reorder`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async deletePages(file: File, pages: string): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) return clientPdfApi.deletePages(file, pages);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("pages", pages);
    const res = await fetch(`${API_BASE}/api/pdf/delete-pages`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async watermark(
    file: File,
    text: string,
    opacity: number = 0.3,
    fontSize: number = 48,
    rotation: number = 45
  ): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) {
      return clientPdfApi.watermark(file, text, opacity, fontSize, rotation);
    }
    const formData = new FormData();
    formData.append("file", file);
    formData.append("text", text);
    formData.append("opacity", opacity.toString());
    formData.append("font_size", fontSize.toString());
    formData.append("rotation", rotation.toString());
    const res = await fetch(`${API_BASE}/api/pdf/watermark`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async pageNumbers(
    file: File,
    position: string = "bottom-center",
    formatStyle: string = "Page {page} of {total}",
    fontSize: number = 10,
    startNum: number = 1
  ): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) {
      return clientPdfApi.pageNumbers(
        file,
        position,
        formatStyle,
        fontSize,
        startNum
      );
    }
    const formData = new FormData();
    formData.append("file", file);
    formData.append("position", position);
    formData.append("format_style", formatStyle);
    formData.append("font_size", fontSize.toString());
    formData.append("start_num", startNum.toString());
    const res = await fetch(`${API_BASE}/api/pdf/page-numbers`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async toImages(file: File, format: "jpg" | "png" = "jpg", dpi: number = 150): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) return clientPdfApi.toImages(file, format, dpi);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("format", format);
    formData.append("dpi", dpi.toString());
    const res = await fetch(`${API_BASE}/api/pdf/to-images`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },

  async protect(file: File, password: string): Promise<ProcessResponse> {
    if (USE_CLIENT_ENGINE) return clientPdfApi.protect(file, password);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("password", password);
    const res = await fetch(`${API_BASE}/api/pdf/protect`, {
      method: "POST",
      body: formData,
    });
    return handleResponse<ProcessResponse>(res);
  },
};
