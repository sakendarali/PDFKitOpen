"use client";

import { useState } from "react";
import { Image as ImageIcon, AlertCircle } from "lucide-react";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { FileDropzone } from "@/components/upload/FileDropzone";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadCard } from "@/components/tools/DownloadCard";
import { api, ProcessResponse } from "@/lib/api";

export default function ImageToPdfPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState("a4");
  const [orientation, setOrientation] = useState("auto");
  const [margin, setMargin] = useState("small");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessResponse | null>(null);

  const handleFilesSelected = (newFiles: File[]) => {
    setError(null);
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleRemove = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setFiles((prev) => {
      const copy = [...prev];
      const temp = copy[index - 1];
      copy[index - 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  const handleMoveDown = (index: number) => {
    if (index === files.length - 1) return;
    setFiles((prev) => {
      const copy = [...prev];
      const temp = copy[index + 1];
      copy[index + 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  const handleConvert = async () => {
    if (files.length === 0) {
      setError("Please select at least one image file to convert.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.imageToPdf(files, pageSize, orientation, margin);
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to convert images to PDF.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFiles([]);
    setResult(null);
    setError(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <ToolHeader
        title="Image to PDF"
        description="Convert JPG, PNG, and WebP images into a high-resolution, beautifully formatted PDF document."
        badge="Core Tool"
        icon={ImageIcon}
      />

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <ProcessingStatus
          message="Converting images to PDF..."
          submessage="Formatting page layouts, calculating aspect ratios, and embedding compressed image streams..."
        />
      )}

      {!loading && result && (
        <DownloadCard
          title="Images Converted to PDF!"
          filename={result.filename}
          fileSize={result.file_size}
          downloadUrl={result.download_url}
          metrics={[
            { label: "Images Processed", value: files.length },
            { label: "PDF Page Count", value: result.page_count ?? "N/A" },
          ]}
          onReset={handleReset}
        />
      )}

      {!loading && !result && (
        <div className="space-y-6">
          <FileDropzone
            onFilesSelected={handleFilesSelected}
            multiple={true}
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            iconType="image"
            label={files.length === 0 ? "Select or drop images to convert" : "Add more images"}
            description="Supports JPG, JPEG, PNG, and WebP images"
          />

          <FileList
            files={files}
            onRemove={handleRemove}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            allowReorder={true}
          />

          {files.length > 0 && (
            <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-5">
              <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                Layout Settings
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Page Size */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Page Size
                  </label>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs focus:outline-none focus:border-rose-500"
                  >
                    <option value="a4">A4 (Standard)</option>
                    <option value="letter">US Letter</option>
                    <option value="fit">Fit to Image Size</option>
                  </select>
                </div>

                {/* Orientation */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Orientation
                  </label>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs focus:outline-none focus:border-rose-500"
                  >
                    <option value="auto">Auto (Match image)</option>
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </div>

                {/* Margin */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Margin
                  </label>
                  <select
                    value={margin}
                    onChange={(e) => setMargin(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs focus:outline-none focus:border-rose-500"
                  >
                    <option value="none">No Margin (Full Bleed)</option>
                    <option value="small">Small Margin (20pt)</option>
                    <option value="normal">Normal Margin (40pt)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                <span className="text-xs text-neutral-500">
                  {files.length} image{files.length > 1 ? "s" : ""} ready
                </span>

                <button
                  onClick={handleConvert}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 transition-all cursor-pointer"
                >
                  Convert to PDF
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
