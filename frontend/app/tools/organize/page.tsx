"use client";

import { useState } from "react";
import { FileStack, AlertCircle, FileCheck, Trash2, ArrowRight } from "lucide-react";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { FileDropzone } from "@/components/upload/FileDropzone";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadCard } from "@/components/tools/DownloadCard";
import { api, ProcessResponse } from "@/lib/api";
import { formatFileSize } from "@/lib/utils";

export default function OrganizePage() {
  const [file, setFile] = useState<File | null>(null);
  const [action, setAction] = useState<"reorder" | "delete">("delete");
  const [pagesInput, setPagesInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessResponse | null>(null);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setError(null);
    }
  };

  const handleProcess = async () => {
    if (!file) return;
    if (!pagesInput.trim()) {
      setError(
        action === "delete"
          ? "Please specify page numbers to delete."
          : "Please specify the new page order."
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (action === "delete") {
        const res = await api.deletePages(file, pagesInput);
        setResult(res);
      } else {
        const res = await api.reorder(file, pagesInput);
        setResult(res);
      }
    } catch (err: any) {
      setError(err.message || "Failed to organize pages.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setPagesInput("");
    setError(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <ToolHeader
        title="Reorder & Delete Pages"
        description="Rearrange the page sequence of your PDF or remove specific unwanted pages with immediate precision."
        badge="Page Tool"
        icon={FileStack}
      />

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <ProcessingStatus
          message="Rebuilding PDF page tree..."
          submessage="Restructuring document dictionary and page hierarchy..."
        />
      )}

      {!loading && result && (
        <DownloadCard
          title="Document Reorganized!"
          filename={result.filename}
          fileSize={result.file_size}
          downloadUrl={result.download_url}
          metrics={[
            { label: "Operation", value: action === "delete" ? "Delete Pages" : "Reorder Pages" },
            { label: "Remaining Pages", value: result.page_count ?? result.remaining_pages ?? "N/A" },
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
              label="Select or drop a PDF file to organize"
              description="Upload to reorder or remove pages"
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

              {/* Action choice */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                  Select Action
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAction("delete");
                      setPagesInput("");
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      action === "delete"
                        ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 font-semibold"
                        : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 text-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    <div className="text-sm font-bold flex items-center gap-1.5">
                      <Trash2 className="w-4 h-4 text-rose-500" />
                      <span>Delete Pages</span>
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-1">
                      Remove select pages from document
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAction("reorder");
                      setPagesInput("");
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      action === "reorder"
                        ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 font-semibold"
                        : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 text-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    <div className="text-sm font-bold flex items-center gap-1.5">
                      <FileStack className="w-4 h-4 text-indigo-500" />
                      <span>Reorder Sequence</span>
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-1">
                      Arrange exact page order (e.g. 3, 1, 2)
                    </div>
                  </button>
                </div>
              </div>

              {/* Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                  {action === "delete" ? "Pages to Delete" : "New Page Order"}
                </label>
                <input
                  type="text"
                  value={pagesInput}
                  onChange={(e) => setPagesInput(e.target.value)}
                  placeholder={action === "delete" ? "e.g. 2, 4-6" : "e.g. 3, 1, 2, 4"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm focus:outline-none focus:border-rose-500"
                />
                <p className="text-[11px] text-neutral-400">
                  {action === "delete"
                    ? "Enter comma-separated page numbers or ranges to remove (1-indexed)."
                    : "Specify the exact sequence of 1-based page numbers."}
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex justify-end">
                <button
                  onClick={handleProcess}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 transition-all cursor-pointer"
                >
                  {action === "delete" ? "Delete Pages" : "Reorder Pages"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
