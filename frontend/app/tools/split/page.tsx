"use client";

import { useState } from "react";
import { Scissors, AlertCircle, FileCheck } from "lucide-react";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { FileDropzone } from "@/components/upload/FileDropzone";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadCard } from "@/components/tools/DownloadCard";
import { api, ProcessResponse } from "@/lib/api";
import { formatFileSize } from "@/lib/utils";

export default function SplitPage() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"extract" | "range" | "all">("extract");
  const [pageRange, setPageRange] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessResponse | null>(null);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setError(null);
    }
  };

  const handleSplit = async () => {
    if (!file) {
      setError("Please select a PDF file first.");
      return;
    }

    if ((mode === "extract" || mode === "range") && !pageRange.trim()) {
      setError("Please specify the page range (e.g. '1-3' or '1, 3, 5').");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.split(file, mode, pageRange);
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to split document. Check your page range values.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setPageRange("");
    setError(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <ToolHeader
        title="Split PDF"
        description="Extract specific pages, define custom page ranges, or separate each page of your document into individual files."
        badge="Core Tool"
        icon={Scissors}
      />

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <ProcessingStatus
          message="Splitting PDF..."
          submessage="Parsing document page streams and extracting requested content..."
        />
      )}

      {!loading && result && (
        <DownloadCard
          title="Document Split Completed!"
          filename={result.filename}
          fileSize={result.file_size}
          downloadUrl={result.download_url}
          metrics={[
            { label: "Operation Mode", value: mode.toUpperCase() },
            { label: "Result Pages", value: result.page_count ?? "N/A" },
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
              label="Select or drop a PDF file to split"
              description="Upload the document you want to extract or split pages from"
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
                  onClick={() => setFile(null)}
                  className="text-xs text-neutral-400 hover:text-neutral-700 cursor-pointer"
                >
                  Change file
                </button>
              </div>

              {/* Split Mode Selector */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                  Choose Split Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setMode("extract")}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      mode === "extract"
                        ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 font-semibold"
                        : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 text-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    <div className="text-sm">Extract Pages</div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      Extract select pages into 1 PDF
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode("range")}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      mode === "range"
                        ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 font-semibold"
                        : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 text-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    <div className="text-sm">Split by Range</div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      Target ranges like 1-3, 5-8
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode("all")}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      mode === "all"
                        ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 font-semibold"
                        : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 text-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    <div className="text-sm">Split Every Page</div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      Download individual pages in ZIP
                    </div>
                  </button>
                </div>
              </div>

              {/* Range Input for extract/range */}
              {mode !== "all" && (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                    Page Numbers or Range
                  </label>
                  <input
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    placeholder="e.g. 1-3, 5, 8-10"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                  <p className="text-[11px] text-neutral-400">
                    Use comma-separated single pages (e.g. 1, 4) or hyphenated ranges (e.g. 1-5).
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex justify-end">
                <button
                  onClick={handleSplit}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 transition-all cursor-pointer"
                >
                  Split Document
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
