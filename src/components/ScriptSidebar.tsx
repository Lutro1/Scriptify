import { useState, useRef } from "react";
import { Star, Trash2, Plus, PanelLeftClose, GripVertical, FileText } from "lucide-react";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, verticalListSortingStrategy, useSortable, arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type SavedScript } from "@/hooks/useScriptLibrary";
import { cn } from "@/lib/utils";

interface SidebarItemProps {
  script: SavedScript;
  active: boolean;
  onSelect: () => void;
  onFavorite: () => void;
  onDelete: () => void;
  onRename: (title: string) => void;
}

function SidebarItem({ script, active, onSelect, onFavorite, onDelete, onRename }: SidebarItemProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(script.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: script.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== script.title) onRename(trimmed);
    setEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={cn(
        "group flex items-center gap-2 rounded-lg px-2.5 py-2 cursor-pointer transition-all duration-150 border-l-2",
        active
          ? "bg-orange-500/10 border-orange-500 text-white"
          : "border-transparent text-[#a87c6b] hover:text-[#f5e6d3] hover:bg-white/5",
        script.favorite && !active && "border-orange-800/50"
      )}
    >
      {/* Drag handle */}
      <span
        {...attributes}
        {...listeners}
        className="opacity-0 group-hover:opacity-30 hover:!opacity-70 transition-opacity cursor-grab shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="h-3 w-3" />
      </span>

      {/* File icon */}
      <FileText className={cn("h-3.5 w-3.5 shrink-0", active ? "text-orange-400" : "text-[#a87c6b]")} />

      {/* Title */}
      <span
        className="flex-1 text-xs truncate"
        onDoubleClick={(e) => {
          e.stopPropagation();
          setEditing(true);
          setDraft(script.title);
          setTimeout(() => inputRef.current?.focus(), 0);
        }}
      >
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => { if (e.key === "Enter") commitRename(); if (e.key === "Escape") setEditing(false); }}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-transparent border-b border-orange-500/50 outline-none text-xs text-[#f5e6d3]"
          />
        ) : script.title}
      </span>

      {/* Actions */}
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          onClick={(e) => { e.stopPropagation(); onFavorite(); }}
          className={cn(
            "p-1 rounded hover:text-orange-400 transition-colors cursor-pointer",
            script.favorite ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          )}
        >
          <Star className={cn("h-3 w-3", script.favorite ? "fill-orange-400 text-orange-400" : "")} />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-1 rounded hover:text-red-400 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

interface ScriptSidebarProps {
  scripts: SavedScript[];
  activeId: string | null;
  onSelect: (script: SavedScript) => void;
  onNew: () => void;
  onFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onReorder: (scripts: SavedScript[]) => void;
  onClose: () => void;
}

export function ScriptSidebar({ scripts, activeId, onSelect, onNew, onFavorite, onDelete, onRename, onReorder, onClose }: ScriptSidebarProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = scripts.findIndex((s) => s.id === active.id);
    const newIndex = scripts.findIndex((s) => s.id === over.id);
    onReorder(arrayMove(scripts, oldIndex, newIndex));
  };

  return (
    <aside className="flex flex-col w-56 shrink-0 border-r border-[#3d1200] bg-[#080100] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#3d1200]">
        <span className="text-xs font-semibold text-[#f5e6d3]">Scripts</span>
        <div className="flex items-center gap-1">
          <button
            onClick={onNew}
            title="New script"
            className="p-1 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={onClose}
            title="Close sidebar"
            className="p-1 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-2">
        {scripts.length === 0 ? (
          <p className="text-[10px] text-[#a87c6b]/40 text-center mt-8 px-3 leading-relaxed">
            No saved scripts yet.
            <br />
            Save your first script to start your library.
          </p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={scripts.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              {scripts.map((script) => (
                <SidebarItem
                  key={script.id}
                  script={script}
                  active={script.id === activeId}
                  onSelect={() => onSelect(script)}
                  onFavorite={() => onFavorite(script.id)}
                  onDelete={() => onDelete(script.id)}
                  onRename={(title) => onRename(script.id, title)}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>
    </aside>
  );
}
