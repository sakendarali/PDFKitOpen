"use client";

import { useState } from "react";
import { Layers, Plus, AlertCircle } from "lucide-react";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { FileDropzone } from "@/components/upload/FileDropzone";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadCard } from "@/components/tools/DownloadCard";
import { api, ProcessResponse } from "@/lib/api";

export default function MergePage() {
  const [files, setFiles] = useState<File[]>([]);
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

  const handleMerge = async () => {
    if (files.length < 2) {
      setError("Please select at least 2 PDF files to merge.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.merge(files);
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to merge PDF files. Please verify the documents.");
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
        title="Merge PDF"
        description="Combine multiple PDF files into one clean document. Arrange the order of files exactly how you want them merged."
        badge="Core Tool"
        icon={Layers}
      />

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <ProcessingStatus
          message="Merging documents..."
          submessage="Concatenating pages and optimizing internal PDF cross-reference tables..."
        />
      )}

      {!loading && result && (
        <DownloadCard
          title="Documents Merged Successfully!"
          filename={result.filename}
          fileSize={result.file_size}
          downloadUrl={result.download_url}
          metrics={[
            { label: "Merged Files", value: files.length },
            { label: "Total Pages", value: result.page_count ?? "N/A" },
          ]}
          onReset={handleReset}
        />
      )}

      {!loading && !result && (
        <div className="space-y-6">
          <FileDropzone
            onFilesSelected={handleFilesSelected}
            multiple={true}
            label={files.length === 0 ? "Select or drop PDF files to merge" : "Add more PDF files"}
            description="Drag and drop multiple PDF files or browse from your computer"
          />

          <FileList
            files={files}
            onRemove={handleRemove}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            allowReorder={true}
          />

          {files.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-neutral-200/80 dark:border-neutral-800">
              <span className="text-xs text-neutral-500">
                {files.length} document{files.length > 1 ? "s" : ""} selected for merging
              </span>

              <button
                onClick={handleMerge}
                disabled={files.length < 2}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-semibold text-sm bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-md shadow-rose-600/20 transition-all cursor-pointer"
              >
                Merge {files.length} PDFs
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
