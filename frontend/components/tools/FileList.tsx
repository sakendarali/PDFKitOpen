"use client";

import { FileText, Image as ImageIcon, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { formatFileSize } from "@/lib/utils";

interface FileListProps {
  files: File[];
  onRemove: (index: number) => void;
  onMoveUp?: (index: number) => void;
  onMoveDown?: (index: number) => void;
  allowReorder?: boolean;
}

export function FileList({
  files,
  onRemove,
  onMoveUp,
  onMoveDown,
  allowReorder = false,
}: FileListProps) {
  if (files.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-neutral-500 uppercase tracking-wider px-1">
        <span>Selected Files ({files.length})</span>
        {allowReorder && files.length > 1 && (
          <span className="text-[11px] font-normal normal-case text-neutral-400">
            Use arrows to reorder pages
          </span>
        )}
      </div>

      <div className="space-y-2">
        {files.map((file, index) => {
          const isImg = file.type.startsWith("image/");
          const Icon = isImg ? ImageIcon : FileText;

          return (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center justify-between p-3.5 rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 pr-4">
                <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-300 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-neutral-400">{formatFileSize(file.size)}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {allowReorder && (
                  <>
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => onMoveUp && onMoveUp(index)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      title="Move up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === files.length - 1}
                      onClick={() => onMoveDown && onMoveDown(index)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      title="Move down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition-colors"
                  title="Remove file"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
