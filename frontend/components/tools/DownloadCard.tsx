import { CheckCircle2, Download, RotateCcw, FileText, ArrowRight } from "lucide-react";
import { formatFileSize } from "@/lib/utils";

interface Metric {
  label: string;
  value: string | number;
}

interface DownloadCardProps {
  title?: string;
  filename: string;
  fileSize: number;
  downloadUrl: string;
  metrics?: Metric[];
  onReset: () => void;
}

export function DownloadCard({
  title = "Document ready!",
  filename,
  fileSize,
  downloadUrl,
  metrics = [],
  onReset,
}: DownloadCardProps) {
  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/20 p-6 md:p-8 space-y-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-100 dark:border-emerald-900/40 pb-6">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">{title}</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Processed cleanly and verified. Temporary storage will auto-purge.
            </p>
          </div>
        </div>

        <button
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200 cursor-pointer self-start sm:self-auto transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Process another</span>
        </button>
      </div>

      {/* Metrics grid if present */}
      {metrics.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {metrics.map((m, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800"
            >
              <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                {m.label}
              </div>
              <div className="text-base font-bold text-neutral-900 dark:text-white mt-0.5">
                {m.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* File summary and download action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-300 shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200 truncate">
              {filename}
            </p>
            <p className="text-xs text-neutral-400">{formatFileSize(fileSize)}</p>
          </div>
        </div>

        <button
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 cursor-pointer transition-all active:scale-[0.98]"
        >
          <Download className="w-4 h-4" />
          <span>Download File</span>
        </button>
      </div>
    </div>
  );
}
