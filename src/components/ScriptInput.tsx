import { Undo2, Redo2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScriptInputProps {
  value: string;
  onChange: (v: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  /** When true, renders only the undo/redo toolbar buttons (no textarea) */
  toolbarOnly?: boolean;
}

export function ScriptInput({
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  toolbarOnly,
  value,
  onChange,
}: ScriptInputProps) {
  const toolbar = (
    <div className="flex items-center gap-0.5">
      <button
        onClick={onUndo}
        disabled={!canUndo}
        title="Undo"
        className={cn(
          "p-1.5 rounded-md transition-colors",
          canUndo
            ? "text-[#a87c6b] hover:text-white hover:bg-white/5 cursor-pointer"
            : "text-[#3d1200] cursor-not-allowed"
        )}
      >
        <Undo2 className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={onRedo}
        disabled={!canRedo}
        title="Redo"
        className={cn(
          "p-1.5 rounded-md transition-colors",
          canRedo
            ? "text-[#a87c6b] hover:text-white hover:bg-white/5 cursor-pointer"
            : "text-[#3d1200] cursor-not-allowed"
        )}
      >
        <Redo2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  if (toolbarOnly) return toolbar;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b]">
          Script Editor
        </label>
        {toolbar}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Paste or type your sales script here...\n\nTip: Use [Name], [Company], [Pain Point] as placeholder tags.`}
        className={cn(
          "w-full min-h-60 resize-y rounded-lg border border-[#3d1200]",
          "bg-[#1a0800] text-[#f5e6d3] placeholder:text-[#a87c6b]/50",
          "p-4 text-sm leading-relaxed font-mono",
          "focus:outline-none focus:border-orange-600/50",
          "transition-colors"
        )}
      />
    </div>
  );
}
