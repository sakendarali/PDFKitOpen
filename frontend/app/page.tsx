"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Layers,
  Scissors,
  Minimize2,
  Image as ImageIcon,
  FileText,
  RotateCw,
  LayoutGrid,
  ShieldCheck,
  Zap,
  Lock,
  ArrowRight,
  GitPullRequest,
  CheckCircle,
  Sparkles,
  FileCheck2,
  FileDigit,
} from "lucide-react";
import { FileDropzone } from "@/components/upload/FileDropzone";

const POPULAR_TOOLS = [
  {
    id: "merge",
    name: "Merge PDF",
    description: "Combine multiple PDF documents into a single, cohesive file in any custom order.",
    icon: Layers,
    href: "/tools/merge",
    badge: "Most Popular",
    color: "from-rose-500/20 to-orange-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30",
  },
  {
    id: "split",
    name: "Split PDF",
    description: "Extract specific page ranges, pick select pages, or split every single page into a ZIP archive.",
    icon: Scissors,
    href: "/tools/split",
    badge: "Essential",
    color: "from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30",
  },
  {
    id: "compress",
    name: "Compress PDF",
    description: "Optimize and shrink document file size with Low, Medium, and High compression profiles.",
    icon: Minimize2,
    href: "/tools/compress",
    badge: "Save Space",
    color: "from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  },
  {
    id: "image-to-pdf",
    name: "Image to PDF",
    description: "Transform JPG, PNG, and WebP images into clean, formatted PDF documents with custom page sizing.",
    icon: ImageIcon,
    href: "/tools/image-to-pdf",
    badge: "High Res",
    color: "from-purple-500/20 to-pink-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30",
  },
  {
    id: "metadata",
    name: "PDF Metadata",
    description: "View and edit document title, author, subject, keywords, and creator parameters.",
    icon: FileText,
    href: "/tools/metadata",
    badge: "Inspect",
    color: "from-amber-500/20 to-yellow-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30",
  },
  {
    id: "to-images",
    name: "PDF to Images",
    description: "Convert each page of your PDF into high-resolution JPG or PNG images bundled in a ZIP.",
    icon: LayoutGrid,
    href: "/tools/to-images",
    badge: "Export",
    color: "from-cyan-500/20 to-sky-500/20 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
  },
];

const ALL_TOOLS_CATEGORIES = [
  {
    category: "Organize & Structure",
    items: [
      { name: "Merge PDF", href: "/tools/merge", desc: "Combine multiple PDFs into one unified file." },
      { name: "Split PDF", href: "/tools/split", desc: "Extract ranges or separate all pages individually." },
      { name: "Rotate PDF", href: "/tools/rotate", desc: "Rotate pages 90°, 180°, or 270° clockwise." },
      { name: "Reorder & Delete Pages", href: "/tools/organize", desc: "Arrange page sequences or remove unwanted pages." },
    ],
  },
  {
    category: "Optimization & Conversion",
    items: [
      { name: "Compress PDF", href: "/tools/compress", desc: "Shrink document size while retaining clarity." },
      { name: "Image to PDF", href: "/tools/image-to-pdf", desc: "Turn JPG, PNG, and WebP into crisp PDFs." },
      { name: "PDF to Images", href: "/tools/to-images", desc: "Export PDF pages as individual image files." },
      {
        name: "OCR Text Extraction",
        href: "#",
        desc: "Optical Character Recognition for scanned documents.",
        badge: "Coming in v1.1",
        disabled: true,
      },
    ],
  },
  {
    category: "Security & Presentation",
    items: [
      { name: "PDF Metadata", href: "/tools/metadata", desc: "Inspect and update PDF title, author, and tags." },
      { name: "Add Watermark", href: "/tools/watermark", desc: "Stamp custom text watermarks across pages." },
      { name: "Add Page Numbers", href: "/tools/page-numbers", desc: "Stamp header/footer page numbers and labels." },
      { name: "Protect PDF", href: "/tools/protect", desc: "Encrypt PDF with secure AES-256 password protection." },
    ],
  },
];

export default function HomePage() {
  const router = useRouter();
  const [quickFile, setQuickFile] = useState<File | null>(null);

  const handleQuickUpload = (files: File[]) => {
    if (files.length > 0) {
      setQuickFile(files[0]);
    }
  };

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="text-center space-y-6 pt-4 md:pt-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/60 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-rose-500" />
          <span>100% Free & Open-Source PDF Toolkit</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-neutral-900 dark:text-white max-w-4xl mx-auto leading-tight">
          All Your PDF Tools in <span className="bg-gradient-to-r from-rose-600 via-orange-600 to-indigo-600 bg-clip-text text-transparent">One Place</span>
        </h1>

        <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto leading-relaxed">
          PDFKit Open provides blazing-fast, privacy-centered PDF operations right in your browser. No subscription paywalls, no tracking, and zero persistent file retention.
        </p>

        {/* Quick Launch Dropzone */}
        <div className="max-w-xl mx-auto pt-4">
          {!quickFile ? (
            <FileDropzone
              onFilesSelected={handleQuickUpload}
              multiple={false}
              label="Drop any PDF here for instant action"
              description="Drop a document to instantly choose your preferred operation"
            />
          ) : (
            <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-md space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-rose-600" />
                  <span className="font-semibold text-sm truncate max-w-xs">{quickFile.name}</span>
                </div>
                <button
                  onClick={() => setQuickFile(null)}
                  className="text-xs text-neutral-400 hover:text-neutral-600 cursor-pointer"
                >
                  Change file
                </button>
              </div>

              <p className="text-xs text-neutral-500 text-left">
                Select an operation to apply to this document:
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => router.push("/tools/compress")}
                  className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-rose-400 hover:bg-rose-50/40 dark:hover:bg-rose-950/30 text-xs font-medium text-left flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Compress</span>
                </button>
                <button
                  onClick={() => router.push("/tools/split")}
                  className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-rose-400 hover:bg-rose-50/40 dark:hover:bg-rose-950/30 text-xs font-medium text-left flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Scissors className="w-4 h-4 text-blue-500 shrink-0" />
                  <span>Split</span>
                </button>
                <button
                  onClick={() => router.push("/tools/metadata")}
                  className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-rose-400 hover:bg-rose-50/40 dark:hover:bg-rose-950/30 text-xs font-medium text-left flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Metadata</span>
                </button>
                <button
                  onClick={() => router.push("/tools/rotate")}
                  className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-rose-400 hover:bg-rose-50/40 dark:hover:bg-rose-950/30 text-xs font-medium text-left flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCw className="w-4 h-4 text-purple-500 shrink-0" />
                  <span>Rotate</span>
                </button>
                <button
                  onClick={() => router.push("/tools/watermark")}
                  className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-rose-400 hover:bg-rose-50/40 dark:hover:bg-rose-950/30 text-xs font-medium text-left flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <FileCheck2 className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Watermark</span>
                </button>
                <button
                  onClick={() => router.push("/tools/page-numbers")}
                  className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-rose-400 hover:bg-rose-50/40 dark:hover:bg-rose-950/30 text-xs font-medium text-left flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <FileDigit className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>Page Numbers</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Popular Tools Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-neutral-200/60 dark:border-neutral-800 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">
              Popular Tools
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
              Frequently accessed PDF utilities for daily productivity
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors"
          >
            <span>View All Tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {POPULAR_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.id}
                href={tool.href}
                className="group relative p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 hover:border-neutral-300 dark:hover:border-neutral-700 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${tool.color} border flex items-center justify-center group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    {tool.badge && (
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                        {tool.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-neutral-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors flex items-center gap-1.5">
                      <span>{tool.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-rose-600" />
                    </h3>
                    <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center text-xs font-semibold text-neutral-700 dark:text-neutral-300 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                  <span>Launch Tool</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Full Tool Catalog Grid */}
      <section className="space-y-8 bg-neutral-100/60 dark:bg-neutral-900/30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-12 rounded-3xl">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Comprehensive Toolkit Catalog
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
            Engineered modularly with Python PyMuPDF and Next.js for high performance and extensibility
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ALL_TOOLS_CATEGORIES.map((cat, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-4"
            >
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                {cat.category}
              </h3>
              <div className="space-y-3">
                {cat.items.map((item, i) => (
                  <div key={i} className="group">
                    {item.disabled ? (
                      <div className="p-3 rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/40 opacity-75">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-neutral-500">{item.name}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-neutral-200/60 dark:bg-neutral-800 text-neutral-500">
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-0.5">{item.desc}</p>
                      </div>
                    ) : (
                      <Link
                        href={item.href}
                        className="block p-3 rounded-xl border border-neutral-100 dark:border-neutral-800 hover:border-neutral-200 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                            {item.name}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {item.desc}
                        </p>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose PDFKit Open Section */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white">
            Why Choose PDFKit Open?
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Built from first principles as an ethical, reliable open-source alternative to proprietary paywalled PDF tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-neutral-900 dark:text-white">
              Privacy-First Architecture
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Documents are processed directly in sandboxed temporary memory buffers. We never inspect, index, or store document text. Automatic background garbage collection eliminates data upon completion.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-neutral-900 dark:text-white">
              PyMuPDF High-Speed Engine
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Powered by high-performance C-bindings (MuPDF via PyMuPDF) running on FastAPI. Operations take milliseconds rather than seconds, even on complex multi-hundred-page documents.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-neutral-900 dark:text-white">
              Zero Paywalls & Limits
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              No daily conversion credits, no artificial file size caps, and no watermarks forced onto your documents. Deploy locally or into your private cloud with one Docker command.
            </p>
          </div>
        </div>
      </section>

      {/* Open Source Contribution Section */}
      <section className="p-8 md:p-12 rounded-3xl bg-gradient-to-r from-neutral-900 to-neutral-800 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/10 text-rose-300 border border-white/10">
            <GitPullRequest className="w-3.5 h-3.5" />
            <span>Community Driven • MIT License</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Contribute to PDFKit Open
          </h2>

          <p className="text-sm text-neutral-300 leading-relaxed">
            PDFKit Open is completely open-source. Help us build the future of document tools by submitting new features, improving compression algorithms, or translating interfaces.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="https://github.com/sakendarali/PDFKitOpen"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-600/30 transition-all cursor-pointer"
            >
              <span>Explore GitHub Repository</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-all"
            >
              <span>Read Architecture Overview</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
