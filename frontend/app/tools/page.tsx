import Link from "next/link";
import {
  Layers,
  Scissors,
  Minimize2,
  Image as ImageIcon,
  FileText,
  RotateCw,
  LayoutGrid,
  FileCheck2,
  FileDigit,
  Lock,
  ArrowRight,
  Shield,
  FileStack,
  LucideIcon,
} from "lucide-react";

interface ToolItem {
  name: string;
  href: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
  disabled?: boolean;
}

interface ToolSection {
  title: string;
  tools: ToolItem[];
}

const TOOL_SECTIONS: ToolSection[] = [
  {
    title: "Core Operations",
    tools: [
      {
        name: "Merge PDF",
        href: "/tools/merge",
        description: "Combine multiple PDF documents into one ordered file.",
        icon: Layers,
        badge: "Core",
      },
      {
        name: "Split PDF",
        href: "/tools/split",
        description: "Extract specific pages, page ranges, or split all pages into a ZIP.",
        icon: Scissors,
        badge: "Core",
      },
      {
        name: "Compress PDF",
        href: "/tools/compress",
        description: "Reduce document file size with Low, Medium, and High compression modes.",
        icon: Minimize2,
        badge: "Core",
      },
      {
        name: "Image to PDF",
        href: "/tools/image-to-pdf",
        description: "Convert JPG, PNG, and WebP images into a formatted PDF document.",
        icon: ImageIcon,
        badge: "Core",
      },
      {
        name: "PDF Metadata",
        href: "/tools/metadata",
        description: "View and edit document title, author, subject, keywords, and creator.",
        icon: FileText,
        badge: "Core",
      },
    ],
  },
  {
    title: "Page Management & Presentation",
    tools: [
      {
        name: "Rotate PDF",
        href: "/tools/rotate",
        description: "Rotate document pages by 90°, 180°, or 270° clockwise.",
        icon: RotateCw,
      },
      {
        name: "Reorder & Delete Pages",
        href: "/tools/organize",
        description: "Rearrange page sequences or delete unwanted pages easily.",
        icon: FileStack,
      },
      {
        name: "Add Watermark",
        href: "/tools/watermark",
        description: "Apply custom text watermarks with opacity and angle controls.",
        icon: FileCheck2,
      },
      {
        name: "Add Page Numbers",
        href: "/tools/page-numbers",
        description: "Stamp automated page numbers with customizable positions.",
        icon: FileDigit,
      },
    ],
  },
  {
    title: "Conversion & Security",
    tools: [
      {
        name: "PDF to Images",
        href: "/tools/to-images",
        description: "Convert each page of your PDF into high-res JPG or PNG images.",
        icon: LayoutGrid,
      },
      {
        name: "Password Protect",
        href: "/tools/protect",
        description: "Encrypt your PDF with standard AES-256 password protection.",
        icon: Lock,
      },
      {
        name: "OCR Text Extraction",
        href: "#",
        description: "Optical Character Recognition for scanned images and docs.",
        icon: Shield,
        badge: "Coming in v1.1",
        disabled: true,
      },
    ],
  },
];

export default function AllToolsPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
          All PDF Tools
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-2xl">
          Explore the full suite of PDFKit Open utilities. Every tool operates with local sandboxing, rapid processing, and zero privacy tracking.
        </p>
      </div>

      <div className="space-y-10">
        {TOOL_SECTIONS.map((section, sIdx) => (
          <div key={sIdx} className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              {section.title}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {section.tools.map((tool, tIdx) => {
                const Icon = tool.icon;
                if (tool.disabled) {
                  return (
                    <div
                      key={tIdx}
                      className="p-5 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/40 opacity-70 flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-400 flex items-center justify-center">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                            {tool.badge}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-neutral-600 dark:text-neutral-300">
                            {tool.name}
                          </h3>
                          <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                            {tool.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={tIdx}
                    href={tool.href}
                    className="group p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-700 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Icon className="w-5 h-5" />
                        </div>
                        {tool.badge && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400">
                            {tool.badge}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-neutral-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors flex items-center justify-between">
                          <span>{tool.name}</span>
                          <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-rose-600" />
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                          {tool.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
