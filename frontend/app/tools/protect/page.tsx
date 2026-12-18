"use client";

import { useState } from "react";
import { Lock, AlertCircle, FileCheck, Eye, EyeOff } from "lucide-react";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { FileDropzone } from "@/components/upload/FileDropzone";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadCard } from "@/components/tools/DownloadCard";
import { api, ProcessResponse } from "@/lib/api";
import { formatFileSize } from "@/lib/utils";

export default function ProtectPage() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessResponse | null>(null);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setError(null);
    }
  };

  const handleProtect = async () => {
    if (!file) return;
    if (!password) {
      setError("Please specify a document password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.protect(file, password);
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to protect PDF.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setPassword("");
    setConfirmPassword("");
    setError(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <ToolHeader
        title="Password Protect PDF"
        description="Encrypt your sensitive PDF with military-grade AES-256 bit security to prevent unauthorized access."
        badge="Security Tool"
        icon={Lock}
      />

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <ProcessingStatus
          message="Encrypting PDF document..."
          submessage="Generating AES-256 encryption keys and encoding document objects..."
        />
      )}

      {!loading && result && (
        <DownloadCard
          title="Document Encrypted Successfully!"
          filename={result.filename}
          fileSize={result.file_size}
          downloadUrl={result.download_url}
          metrics={[
            { label: "Encryption", value: "AES-256" },
            { label: "Pages Protected", value: result.page_count ?? "N/A" },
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
              label="Select or drop a PDF file to encrypt"
              description="Protect confidential documents with a password"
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

              {/* Password fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter strong password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm focus:outline-none focus:border-rose-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Confirm Password
                  </label>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <p className="text-xs text-neutral-400">
                Ensure you remember your password. Once encrypted, the document cannot be opened without it.
              </p>

              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex justify-end">
                <button
                  onClick={handleProtect}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 transition-all cursor-pointer"
                >
                  Encrypt & Protect PDF
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
