import { useRef, useState } from "react";
import { ImageIcon, FileText } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ScriptUploadProps {
  onExtracted: (text: string) => void;
}

export function ScriptUpload({ onExtracted }: ScriptUploadProps) {
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingType, setLoadingType] = useState<"image" | "file" | null>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image file"); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error("Image must be under 10 MB"); return; }
    setLoading(true);
    setLoadingType("image");
    setProgress(0);
    try {
      const Tesseract = await import("tesseract.js");
      const result = await Tesseract.recognize(file, "eng", {
        logger: (m: { status: string; progress: number }) => {
          if (m.status === "recognizing text") setProgress(Math.round(m.progress * 100));
        },
      });
      onExtracted(result.data.text);
      toast.success("Text extracted from image");
    } catch (err: unknown) {
      toast.error("OCR failed: " + (err instanceof Error ? err.message : "Unknown error"));
    } finally {
      setLoading(false);
      setLoadingType(null);
      setProgress(0);
      if (imageRef.current) imageRef.current.value = "";
    }
  };

  const handleFileUpload = async (file: File) => {
    setLoading(true);
    setLoadingType("file");
    try {
      if (file.name.endsWith(".pdf")) {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
        let text = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          text += content.items.map((item: { str?: string }) => item.str ?? "").join(" ") + "\n";
        }
        onExtracted(text);
        toast.success("Text extracted from PDF");
      } else if (file.name.endsWith(".docx") || file.name.endsWith(".doc")) {
        const mammoth = await import("mammoth");
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        onExtracted(result.value);
        toast.success("Text extracted from document");
      } else {
        toast.error("Unsupported file type. Use PDF, DOC, or DOCX.");
      }
    } catch (err: unknown) {
      toast.error("Extraction failed: " + (err instanceof Error ? err.message : "Unknown error"));
    } finally {
      setLoading(false);
      setLoadingType(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-3">
        {/* Image / OCR */}
        <button
          onClick={() => imageRef.current?.click()}
          disabled={loading}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer",
            "border-[#3d1200] text-[#a87c6b] hover:text-[#f5e6d3] hover:border-orange-800/60 hover:bg-white/3",
            loading && loadingType === "image" && "opacity-60"
          )}
        >
          <ImageIcon className="h-4 w-4" />
          {loading && loadingType === "image" ? `Extracting${progress > 0 ? ` ${progress}%` : "…"}` : "Image (OCR)"}
        </button>
        <input ref={imageRef} type="file" accept="image/*" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); }} />

        {/* PDF / DOC */}
        <button
          onClick={() => fileRef.current?.click()}
          disabled={loading}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer",
            "border-[#3d1200] text-[#a87c6b] hover:text-[#f5e6d3] hover:border-orange-800/60 hover:bg-white/3",
            loading && loadingType === "file" && "opacity-60"
          )}
        >
          <FileText className="h-4 w-4" />
          {loading && loadingType === "file" ? "Extracting…" : "PDF / DOC"}
        </button>
        <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); }} />
      </div>

      {/* Progress bar */}
      {loading && (
        <div className="h-0.5 w-full rounded-full bg-[#3d1200] overflow-hidden">
          <div
            className={cn("h-full rounded-full bg-orange-500 transition-all duration-300", progress === 0 && "animate-pulse w-full")}
            style={progress > 0 ? { width: `${progress}%` } : undefined}
          />
        </div>
      )}
    </div>
  );
}
