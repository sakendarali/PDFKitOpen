"use client";

import { useState } from "react";
import { RotateCw, AlertCircle, FileCheck } from "lucide-react";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { FileDropzone } from "@/components/upload/FileDropzone";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadCard } from "@/components/tools/DownloadCard";
import { api, ProcessResponse } from "@/lib/api";
import { formatFileSize } from "@/lib/utils";

export default function RotatePage() {
  const [file, setFile] = useState<File | null>(null);
  const [rotation, setRotation] = useState<number>(90);
  const [pages, setPages] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessResponse | null>(null);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setError(null);
    }
  };

  const handleRotate = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const res = await api.rotate(file, rotation, pages);
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to rotate PDF.");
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
        title="Rotate PDF"
        description="Rotate PDF pages by 90°, 180°, or 270° clockwise. Choose whether to rotate all pages or a targeted subset."
        badge="Page Tool"
        icon={RotateCw}
      />

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <ProcessingStatus
          message="Rotating document..."
          submessage="Updating page rotation transform matrices..."
        />
      )}

      {!loading && result && (
        <DownloadCard
          title="Document Rotated Successfully!"
          filename={result.filename}
          fileSize={result.file_size}
          downloadUrl={result.download_url}
          metrics={[
            { label: "Rotation Applied", value: `${rotation}°` },
            { label: "Pages", value: result.page_count ?? "N/A" },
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
              label="Select or drop a PDF file to rotate"
              description="Adjust orientation of pages permanently"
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

              {/* Angle selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                  Rotation Angle
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { deg: 90, label: "90° Clockwise" },
                    { deg: 180, label: "180° Flip" },
                    { deg: 270, label: "270° (90° Counter)" },
                  ].map((item) => (
                    <button
                      key={item.deg}
                      type="button"
                      onClick={() => setRotation(item.deg)}
                      className={`p-3 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                        rotation === item.deg
                          ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 font-bold"
                          : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 text-neutral-700 dark:text-neutral-300"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pages target */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                  Target Pages
                </label>
                <input
                  type="text"
                  value={pages}
                  onChange={(e) => setPages(e.target.value)}
                  placeholder="'all' or e.g. 1, 3, 5-7"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm focus:outline-none focus:border-rose-500"
                />
                <p className="text-[11px] text-neutral-400">
                  Enter 'all' to rotate all pages or specify page numbers (e.g. 1, 2-4).
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex justify-end">
                <button
                  onClick={handleRotate}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 transition-all cursor-pointer"
                >
                  Rotate PDF
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
