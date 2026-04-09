import { useState } from "react";
import { Copy, Eye, EyeOff, Download, Check } from "lucide-react";
import { toFirstLetters } from "@/lib/scriptTransform";
import { toast } from "sonner";
import jsPDF from "jspdf";
import { cn } from "@/lib/utils";

interface ScriptOutputProps {
  script: string;
}

export function ScriptOutput({ script }: ScriptOutputProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const [copied, setCopied] = useState(false);

  const memorized = toFirstLetters(script);
  const hasContent = script.trim().length > 0;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(memorized);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth() - margin * 2;
    const lineHeight = 7;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(249, 115, 22);
    doc.text("Scriptify — Memorization View", margin, margin);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(13);
    doc.setTextColor(30, 30, 30);
    let y = margin + 14;
    const memorizedLines = doc.splitTextToSize(memorized, pageWidth);
    memorizedLines.forEach((line: string) => {
      if (y > 270) { doc.addPage(); y = margin; }
      doc.text(line, margin, y);
      y += lineHeight;
    });

    y += 8;
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(120, 60, 20);
    doc.text("Original Script", margin, y);
    y += lineHeight;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    const originalLines = doc.splitTextToSize(script, pageWidth);
    originalLines.forEach((line: string) => {
      if (y > 270) { doc.addPage(); y = margin; }
      doc.text(line, margin, y);
      y += lineHeight - 1;
    });

    doc.save("scriptify-memorization.pdf");
    toast.success("PDF exported");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#3d1200] shrink-0">
        <span className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b]">
          Memorization View
        </span>
        {hasContent && (
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setShowOriginal((v) => !v)}
              title={showOriginal ? "Hide original" : "Reveal original"}
              className="p-1.5 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              {showOriginal ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={handleCopy}
              title="Copy to clipboard"
              className="p-1.5 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-orange-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={handleExportPDF}
              title="Export PDF"
              className="p-1.5 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5">
        {!hasContent ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-sm text-[#a87c6b]/40 text-center leading-relaxed">
              Your memorization output
              <br />
              will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-5 animate-[fade-in_0.3s_ease-out]">
            <pre className="text-sm leading-relaxed font-mono text-[#f5e6d3] whitespace-pre-wrap">
              {memorized}
            </pre>

            {showOriginal && (
              <div className="pt-4 border-t border-[#3d1200]">
                <p className="text-[9px] font-bold tracking-widest uppercase text-[#a87c6b] mb-3">
                  Original Script
                </p>
                <pre className="text-sm leading-relaxed text-[#a87c6b]/60 whitespace-pre-wrap font-mono">
                  {script}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
