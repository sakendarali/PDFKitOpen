"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { UploadCloud, FileText, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  label?: string;
  description?: string;
  iconType?: "pdf" | "image";
}

export function FileDropzone({
  onFilesSelected,
  accept = ".pdf,application/pdf",
  multiple = false,
  maxFiles = 20,
  label = "Upload PDF file",
  description = "Drag and drop your file here, or click to browse",
  iconType = "pdf",
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      const selected = multiple ? droppedFiles.slice(0, maxFiles) : [droppedFiles[0]];
      onFilesSelected(selected);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      const selected = multiple ? selectedFiles.slice(0, maxFiles) : [selectedFiles[0]];
      onFilesSelected(selected);
      // Reset input value to allow re-uploading same file
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const Icon = iconType === "image" ? ImageIcon : FileText;

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={cn(
        "relative rounded-2xl border-2 border-dashed transition-all p-8 md:p-12 text-center cursor-pointer flex flex-col items-center justify-center gap-4 group",
        isDragging
          ? "border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 scale-[0.99]"
          : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-white dark:bg-neutral-900/40 shadow-sm"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="hidden"
      />

      <div className="w-16 h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-500 dark:text-neutral-400 group-hover:scale-110 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-all shadow-inner">
        <UploadCloud className="w-8 h-8" />
      </div>

      <div className="space-y-1">
        <h3 className="text-base md:text-lg font-semibold text-neutral-800 dark:text-neutral-200 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
          {label}
        </h3>
        <p className="text-xs md:text-sm text-neutral-500 dark:text-neutral-400 max-w-sm">
          {description}
        </p>
      </div>

      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200/80 dark:border-neutral-700/80 group-hover:bg-rose-50 group-hover:text-rose-700 group-hover:border-rose-200 dark:group-hover:bg-rose-950/40 dark:group-hover:text-rose-300 dark:group-hover:border-rose-900/50 transition-colors">
        <Icon className="w-3.5 h-3.5" />
        <span>Choose {multiple ? "Files" : "File"} from device</span>
      </div>

      <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
        Up to 100MB • Client-isolated • Processed in temporary memory
      </p>
    </div>
  );
}
