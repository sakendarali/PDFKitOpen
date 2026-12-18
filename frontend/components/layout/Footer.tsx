import Link from "next/link";
import { FileText, Shield, Heart, Lock } from "lucide-react";
import { GithubIcon } from "@/components/common/GithubIcon";

export function Footer() {
  return (
    <footer className="border-t border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-rose-600 to-indigo-600 flex items-center justify-center text-white">
                <FileText className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-neutral-900 dark:text-white">
                PDFKit<span className="text-rose-600">Open</span>
              </span>
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Open-source, privacy-first PDF utility suite built for developers, businesses, and everyone. Free forever.
            </p>
            <div className="flex items-center gap-2 text-xs text-neutral-400 dark:text-neutral-500 pt-1">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              <span>Zero file retention. Client-isolated processing.</span>
            </div>
          </div>

          {/* Core Tools */}
          <div>
            <h4 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider mb-3">
              Core Tools
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/tools/merge" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  Merge PDF
                </Link>
              </li>
              <li>
                <Link href="/tools/split" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  Split & Extract Pages
                </Link>
              </li>
              <li>
                <Link href="/tools/compress" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  Compress PDF
                </Link>
              </li>
              <li>
                <Link href="/tools/image-to-pdf" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  Image to PDF
                </Link>
              </li>
              <li>
                <Link href="/tools/metadata" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  PDF Metadata Editor
                </Link>
              </li>
            </ul>
          </div>

          {/* Additional Tools */}
          <div>
            <h4 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider mb-3">
              More Utilities
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/tools/to-images" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  PDF to Images (JPG/PNG)
                </Link>
              </li>
              <li>
                <Link href="/tools/rotate" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  Rotate PDF
                </Link>
              </li>
              <li>
                <Link href="/tools/organize" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  Reorder & Delete Pages
                </Link>
              </li>
              <li>
                <Link href="/tools/watermark" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  Add Watermark
                </Link>
              </li>
              <li>
                <Link href="/tools/page-numbers" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  Add Page Numbers
                </Link>
              </li>
              <li>
                <Link href="/tools/protect" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  Password Protect PDF
                </Link>
              </li>
            </ul>
          </div>

          {/* Project & Community */}
          <div>
            <h4 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider mb-3">
              Open Source
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  About PDFKit Open
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/sakendarali/PDFKitOpen"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
                >
                  <GithubIcon className="w-3.5 h-3.5" />
                  GitHub Repository
                </a>
              </li>
              <li>
                <span className="text-neutral-400 text-xs">Released under MIT License</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-neutral-200/60 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 gap-4">
          <p>© PDFKit Open. Built with open-source pride.</p>
          <div className="flex items-center gap-2.5">
            <span title="Privacy Protected" className="p-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
              <Shield className="w-4 h-4 text-emerald-500" />
            </span>
            <span title="Secure Local Processing" className="p-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
              <Lock className="w-4 h-4 text-indigo-500" />
            </span>
            <span title="Free & Open Source" className="p-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
