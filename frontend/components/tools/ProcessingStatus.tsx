import { Loader2 } from "lucide-react";

interface ProcessingStatusProps {
  message?: string;
  submessage?: string;
}

export function ProcessingStatus({
  message = "Processing your document...",
  submessage = "Applying transformations in high-performance memory...",
}: ProcessingStatusProps) {
  return (
    <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-8 text-center space-y-4 shadow-sm">
      <div className="flex justify-center">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 flex items-center justify-center text-rose-600 dark:text-rose-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      </div>

      <div className="space-y-1">
        <h4 className="text-base font-semibold text-neutral-800 dark:text-neutral-100">
          {message}
        </h4>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mx-auto">
          {submessage}
        </p>
      </div>

      {/* Animated progress bar */}
      <div className="w-full max-w-xs mx-auto bg-neutral-100 dark:bg-neutral-800 rounded-full h-1.5 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-rose-500 to-indigo-600 rounded-full w-2/3 animate-pulse" />
      </div>
    </div>
  );
}
