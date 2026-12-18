"use client";

import { useState } from "react";
import { Minimize2, AlertCircle, FileCheck, Zap, Gauge, Sparkles } from "lucide-react";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { FileDropzone } from "@/components/upload/FileDropzone";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadCard } from "@/components/tools/DownloadCard";
import { api, ProcessResponse } from "@/lib/api";
import { formatFileSize } from "@/lib/utils";

export default function CompressPage() {
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState<"low" | "medium" | "high">("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessResponse | null>(null);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setError(null);
    }
  };

  const handleCompress = async () => {
    if (!file) {
      setError("Please select a PDF document first.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.compress(file, level);
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to compress PDF file.");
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
        title="Compress PDF"
        description="Reduce PDF file size while maintaining pristine document readability and font vectors."
        badge="Core Tool"
        icon={Minimize2}
      />

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <ProcessingStatus
          message="Optimizing PDF..."
          submessage="Applying stream deflation, duplicate object removal, and clean stream garbage collection..."
        />
      )}

      {!loading && result && (
        <DownloadCard
          title="Document Compressed Successfully!"
          filename={result.filename}
          fileSize={result.file_size}
          downloadUrl={result.download_url}
          metrics={[
            {
              label: "Original Size",
              value: formatFileSize(result.original_size ?? 0),
            },
            {
              label: "Compressed Size",
              value: formatFileSize(result.compressed_size ?? 0),
            },
            {
              label: "Space Saved",
              value: `${result.compression_ratio ?? 0}%`,
            },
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
              label="Select or drop a PDF file to compress"
              description="Upload document to optimize and reduce storage size"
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
                    <p className="text-xs text-neutral-400">Current size: {formatFileSize(file.size)}</p>
                  </div>
                </div>

                <button
                  onClick={() => setFile(null)}
                  className="text-xs text-neutral-400 hover:text-neutral-700 cursor-pointer"
                >
                  Change file
                </button>
              </div>

              {/* Compression Levels */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                  Select Compression Level
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setLevel("low")}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      level === "low"
                        ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 font-semibold"
                        : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 text-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-sm font-bold">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Low Compression</span>
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-1">
                      Highest visual quality. Removes metadata & redundant objects.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLevel("medium")}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      level === "medium"
                        ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 font-semibold"
                        : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 text-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-sm font-bold">
                      <Zap className="w-4 h-4 text-emerald-500" />
                      <span>Medium (Recommended)</span>
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-1">
                      Ideal balance of substantial size reduction and crisp clarity.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLevel("high")}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      level === "high"
                        ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 font-semibold"
                        : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 text-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-sm font-bold">
                      <Gauge className="w-4 h-4 text-indigo-500" />
                      <span>High Compression</span>
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-1">
                      Maximum compression for emails and strict portal file limits.
                    </div>
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex justify-end">
                <button
                  onClick={handleCompress}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 transition-all cursor-pointer"
                >
                  Compress PDF Now
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
