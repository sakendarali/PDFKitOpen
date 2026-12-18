import Link from "next/link";
import {
  FileText,
  Shield,
  Zap,
  Code2,
  Lock,
  GitPullRequest,
  CheckCircle2,
  Cpu,
  Server,
  Layers,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-12">
      {/* Header */}
      <div className="space-y-4 border-b border-neutral-200/80 dark:border-neutral-800 pb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/60">
          <span>Open Source Initiative</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
          About PDFKit Open
        </h1>
        <p className="text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
          PDFKit Open is a production-grade, open-source PDF utility ecosystem designed to give individuals, developers, and businesses complete autonomy over document processing without SaaS paywalls or privacy compromises.
        </p>
      </div>

      {/* Core Tenets */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
          Architectural Principles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-neutral-900 dark:text-white">
              Zero Persistent Retention
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Files uploaded to PDFKit Open are processed directly in temporary disk buffers with sanitized random identifiers. An automated garbage collection engine continuously purges expired assets.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-neutral-900 dark:text-white">
              High-Speed C-Engine Processing
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Unlike JavaScript-only web workers that struggle with heavy 500-page documents, our backend leverages PyMuPDF (MuPDF C bindings) for native performance, preserving exact typography and vectors.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-neutral-900 dark:text-white">
              Self-Hostable Anywhere
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              With pre-built multi-stage Dockerfiles and `docker-compose.yml`, you can spin up PDFKit Open locally on your laptop, or deploy in an internal corporate VPC in under two minutes.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-neutral-900 dark:text-white">
              No Data Mining or Advertising
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Commercial PDF web tools often index documents for generative model training or advertising attribution. PDFKit Open is MIT-licensed and never inspects or sells your data.
            </p>
          </div>
        </div>
      </section>

      {/* Tech Stack Breakdown */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
          Full Technology Stack
        </h2>

        <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-semibold text-sm text-neutral-800 dark:text-neutral-200">
                <Layers className="w-4 h-4 text-rose-600" />
                <span>Frontend Layer</span>
              </div>
              <ul className="text-xs text-neutral-500 dark:text-neutral-400 space-y-1 list-disc list-inside">
                <li>Next.js (App Router with Server & Client components)</li>
                <li>TypeScript for strict compile-time type safety</li>
                <li>Tailwind CSS for responsive SaaS-inspired styling</li>
                <li>Lucide Icons for clean visual affordances</li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 font-semibold text-sm text-neutral-800 dark:text-neutral-200">
                <Server className="w-4 h-4 text-indigo-600" />
                <span>Backend Services</span>
              </div>
              <ul className="text-xs text-neutral-500 dark:text-neutral-400 space-y-1 list-disc list-inside">
                <li>FastAPI (Asynchronous Python REST API)</li>
                <li>PyMuPDF (High-speed MuPDF C bindings)</li>
                <li>pypdf & Pillow for image streams and cross-compilation</li>
                <li>Pytest with 100% endpoint test coverage</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Licensing & Links */}
      <section className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/40 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
            MIT Open-Source License
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Free for commercial and personal usage. Inspect, fork, and build upon the source code.
          </p>
        </div>

        <a
          href="https://github.com/sakendarali/PDFKitOpen"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
        >
          <GitPullRequest className="w-4 h-4" />
          <span>Star on GitHub</span>
        </a>
      </section>
    </div>
  );
}
