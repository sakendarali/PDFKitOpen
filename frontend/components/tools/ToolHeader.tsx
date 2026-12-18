import Link from "next/link";
import { ArrowLeft, LucideIcon } from "lucide-react";

interface ToolHeaderProps {
  title: string;
  description: string;
  badge?: string;
  icon?: LucideIcon;
}

export function ToolHeader({ title, description, badge, icon: Icon }: ToolHeaderProps) {
  return (
    <div className="mb-8 space-y-4">
      <Link
        href="/tools"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to All Tools</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/60 dark:border-neutral-800 pb-6">
        <div className="flex items-start gap-4">
          {Icon && (
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500/10 to-indigo-500/10 dark:from-rose-500/20 dark:to-indigo-500/20 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              <Icon className="w-6 h-6" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
                {title}
              </h1>
              {badge && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/50 dark:border-rose-900/50">
                  {badge}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400 max-w-2xl">
              {description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
