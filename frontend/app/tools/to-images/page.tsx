"use client";

import { useState } from "react";
import { LayoutGrid, AlertCircle, FileCheck } from "lucide-react";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { FileDropzone } from "@/components/upload/FileDropzone";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadCard } from "@/components/tools/DownloadCard";
import { api, ProcessResponse } from "@/lib/api";
import { formatFileSize } from "@/lib/utils";

export default function ToImagesPage() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const [dpi, setDpi] = useState(150);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessResponse | null>(null);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setError(null);
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const res = await api.toImages(file, format, dpi);
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to convert PDF to images.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <ToolHeader
        title="PDF to Images"
        description="Render each page of your PDF into high-definition JPG or PNG images and download as a ZIP archive."
        badge="Export Tool"
        icon={LayoutGrid}
      />

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <ProcessingStatus
          message="Rendering pages to images..."
          submessage="Rasterizing PDF vector elements at specified DPI resolution..."
        />
      )}

      {!loading && result && (
        <DownloadCard
          title="Images Exported Successfully!"
          filename={result.filename}
          fileSize={result.file_size}
          downloadUrl={result.download_url}
          metrics={[
            { label: "Format", value: format.toUpperCase() },
            { label: "Pages Rendered", value: result.page_count ?? "N/A" },
          ]}
          onReset={handleReset}
        />
      )}

      {!loading && !result && (
        <div className="space-y-6">
          {!file ? (
            <FileDropzone
              onFilesSelected={handleFileSelected}
              multiple={false}
              label="Select or drop a PDF file to convert to images"
              description="Export each page as high-quality JPG or PNG"
            />
          ) : (
            <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-300">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                      {file.name}
                    </h4>
                    <p className="text-xs text-neutral-400">{formatFileSize(file.size)}</p>
                  </div>
                </div>

                <button
                  onClick={handleReset}
                  className="text-xs text-neutral-400 hover:text-neutral-700 cursor-pointer"
                >
                  Change file
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Image Format
                  </label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as "jpg" | "png")}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm focus:outline-none focus:border-rose-500"
                  >
                    <option value="jpg">JPG (Smaller file size)</option>
                    <option value="png">PNG (Lossless clarity)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Resolution (DPI)
                  </label>
                  <select
                    value={dpi}
                    onChange={(e) => setDpi(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm focus:outline-none focus:border-rose-500"
                  >
                    <option value={100}>100 DPI (Draft / Web)</option>
                    <option value={150}>150 DPI (Standard)</option>
                    <option value={300}>300 DPI (High Resolution / Print)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex justify-end">
                <button
                  onClick={handleConvert}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 transition-all cursor-pointer"
                >
                  Convert to Images
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
