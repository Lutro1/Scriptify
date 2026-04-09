import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ScriptOutput } from "@/components/ScriptOutput";
import { ScriptUpload } from "@/components/ScriptUpload";
import { ScriptSidebar } from "@/components/ScriptSidebar";
import { useUndoRedo } from "@/hooks/useUndoRedo";
import { useScriptLibrary, type SavedScript } from "@/hooks/useScriptLibrary";
import { trainers } from "@/lib/trainers";
import { toast } from "sonner";
import { LogOut, Undo2, Redo2, Sparkles, PanelLeftOpen, Settings, Check } from "lucide-react";
import { useTheme, type Theme } from "@/hooks/useTheme";
import { Link } from "react-router-dom";
import type { User } from "@supabase/supabase-js";

const EXAMPLE_SCRIPT = `Hey [Name], it's [Your Name] calling from [Company].

The reason I'm reaching out is I work with [Industry] businesses like yours, and I've noticed a lot of them are struggling with [Pain Point].

What we do is help teams [Key Benefit] — usually within the first [Timeframe].

I'm not trying to sell you anything today — I just wanted to see if this is even something that's on your radar?`;

export default function Index() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [scriptTitle, setScriptTitle] = useState("Untitled Script");
  const [saving, setSaving] = useState(false);
  const [savedRecently, setSavedRecently] = useState(false);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedRecentlyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedTrainer, setSelectedTrainer] = useState("");
  const [optimizing, setOptimizing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  const { state: script, setState: setScript, undo, redo, canUndo, canRedo, reset: resetScript } =
    useUndoRedo("");

  const { scripts, saveScript, updateScript, deleteScript, toggleFavorite, renameScript, reorderScripts } =
    useScriptLibrary(user?.id ?? null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) navigate("/auth");
      else setUser(session.user);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate("/auth");
      else setUser(session.user);
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  // Auto-save: debounce 1.5 s after user stops typing
  useEffect(() => {
    if (!user || !script.trim()) return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(async () => {
      setSaving(true);
      if (activeId) {
        await updateScript(activeId, script);
      } else {
        const saved = await saveScript(scriptTitle.trim() || "Untitled Script", script);
        if (saved) { setActiveId(saved.id); setScriptTitle(saved.title); }
      }
      setSaving(false);
      setSavedRecently(true);
      if (savedRecentlyTimer.current) clearTimeout(savedRecentlyTimer.current);
      savedRecentlyTimer.current = setTimeout(() => setSavedRecently(false), 2000);
    }, 1500);
    return () => { if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current); };
  }, [script]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
  };

  const handleSelect = (s: SavedScript) => {
    setActiveId(s.id);
    setScriptTitle(s.title);
    resetScript(s.content);
  };

  const handleNew = async () => {
    if (user) {
      setSaving(true);
      const saved = await saveScript("Untitled Script", "");
      setSaving(false);
      if (saved) {
        setActiveId(saved.id);
        setScriptTitle(saved.title);
        resetScript("");
      }
    } else {
      setActiveId(null);
      setScriptTitle("Untitled Script");
      resetScript("");
    }
  };

  const handleTitleBlur = async () => {
    const trimmed = scriptTitle.trim() || "Untitled Script";
    setScriptTitle(trimmed);
    if (activeId) await renameScript(activeId, trimmed);
  };

  const handleOptimize = async () => {
    if (!selectedTrainer || !script.trim()) return;
    setOptimizing(true);
    try {
      const { data, error } = await supabase.functions.invoke("optimize-script", {
        body: { script, trainerId: selectedTrainer },
      });
      if (error) throw error;
      if (data?.result) setScript(data.result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Optimization failed";
      toast.error(message);
    } finally {
      setOptimizing(false);
    }
  };

  if (!user) return null;

  return (
    <div className="flex h-screen bg-[#0d0200] overflow-hidden font-[--font-display] text-[#f5e6d3]">
      {/* ── Sidebar ── */}
      {sidebarOpen && (
        <ScriptSidebar
          scripts={scripts}
          activeId={activeId}
          onSelect={handleSelect}
          onNew={handleNew}
          onFavorite={toggleFavorite}
          onDelete={(id) => {
            deleteScript(id);
            if (id === activeId) { setActiveId(null); resetScript(""); }
          }}
          onRename={renameScript}
          onReorder={reorderScripts}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Main ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Header */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-[#3d1200] bg-[#0d0200] shrink-0">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer mr-1"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
            {/* Logo — links to landing page */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="h-8 w-8 rounded-lg bg-orange-500 flex items-center justify-center shadow-[0_0_12px_rgba(249,115,22,0.4)] group-hover:bg-orange-600 transition-colors">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="font-bold text-white tracking-wide group-hover:text-orange-200 transition-colors">Scriptify</span>
            </Link>
          </div>
          {/* Center nav */}
          <div className="flex items-center gap-1">
            {[
              { label: 'CRM', to: '/app/crm' },
              { label: 'Scraper', to: '/app/scraper' },
              { label: 'Speed Dial', to: '/app/speed-dial' },
            ].map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="px-3 py-1.5 rounded-md text-xs font-semibold tracking-widest uppercase text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] hidden sm:block">
              Memorize Like a Pro
            </span>
            <button
              onClick={() => setSettingsOpen(true)}
              title="Settings"
              className="p-1.5 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Settings className="h-4 w-4" />
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs text-[#a87c6b] hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">

          {/* Left column — form */}
          <div className="flex-1 overflow-y-auto px-10 py-10 min-w-0">
            <div className="max-w-xl">

              {/* Hero */}
              <h1 className="text-4xl font-bold leading-tight text-white mb-1">
                Nail your script.
              </h1>
              <h1 className="text-4xl font-bold leading-tight text-orange-400 italic mb-4">
                Every single time.
              </h1>
              <p className="text-sm text-[#a87c6b] leading-relaxed max-w-sm mb-3">
                Paste your sales script below. We'll show you the first letter of every word — the same technique actors use to memorize lines fast.
              </p>
              <button
                onClick={() => { setActiveId(null); resetScript(EXAMPLE_SCRIPT); }}
                className="text-sm text-orange-400 hover:text-orange-300 transition-colors cursor-pointer mb-8"
              >
                Try an example →
              </button>

              {/* Upload buttons */}
              <ScriptUpload onExtracted={(text) => { setScript(text); setActiveId(null); }} />

              {/* Script editor */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] shrink-0">
                      Your Script
                    </span>
                    <input
                      value={scriptTitle}
                      onChange={(e) => setScriptTitle(e.target.value)}
                      onBlur={handleTitleBlur}
                      onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
                      className="text-xs text-[#f5e6d3] bg-transparent border-b border-[#3d1200] focus:border-orange-700/60 outline-none px-1 py-0.5 w-36 transition-colors placeholder:text-[#a87c6b]/40"
                      placeholder="Untitled Script"
                    />
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={undo}
                      disabled={!canUndo}
                      title="Undo"
                      className="p-1.5 rounded-md transition-colors cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed text-[#a87c6b] hover:text-white hover:bg-white/5"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={redo}
                      disabled={!canRedo}
                      title="Redo"
                      className="p-1.5 rounded-md transition-colors cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed text-[#a87c6b] hover:text-white hover:bg-white/5"
                    >
                      <Redo2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <textarea
                  value={script}
                  onChange={(e) => setScript(e.target.value)}
                  placeholder="Paste your sales script here..."
                  rows={10}
                  className="w-full resize-none rounded-xl border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] placeholder:text-[#a87c6b]/40 p-4 text-sm leading-relaxed font-mono focus:outline-none focus:border-orange-700/50 transition-colors"
                />
              </div>

              {/* Trainer row */}
              <div className="flex gap-3 mt-3">
                <select
                  value={selectedTrainer}
                  onChange={(e) => setSelectedTrainer(e.target.value)}
                  className="flex-1 rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] px-3 py-2.5 text-sm focus:outline-none focus:border-orange-700/50 transition-colors cursor-pointer appearance-none"
                >
                  <option value="" style={{ background: "#1a0800" }}>Choose a trainer...</option>
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id} style={{ background: "#1a0800" }}>
                      {t.name} — {t.specialty}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleOptimize}
                  disabled={!selectedTrainer || !script.trim() || optimizing}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-orange-900/40 border border-orange-800/60 text-orange-400 text-sm font-medium hover:bg-orange-800/40 hover:text-orange-300 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4" />
                  {optimizing ? "Optimizing…" : "Optimize Script"}
                </button>
              </div>

              {/* Auto-save status */}
              <div className="mt-3 h-5 flex items-center justify-end">
                {saving && (
                  <span className="text-[11px] text-[#a87c6b] animate-pulse">Saving…</span>
                )}
                {!saving && savedRecently && (
                  <span className="flex items-center gap-1 text-[11px] text-orange-400/70 animate-fade-in">
                    <Check className="h-3 w-3" /> Saved
                  </span>
                )}
              </div>

            </div>
          </div>

          {/* Right column — memorization output */}
          <div className="w-96 shrink-0 border-l border-[#3d1200] overflow-hidden flex flex-col">
            <ScriptOutput script={script} />
          </div>

        </div>
      </div>

      {/* Settings popup */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={() => setSettingsOpen(false)}>
          <div className="bg-[#1a0800] border border-[#3d1200] rounded-xl p-6 w-80 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-semibold text-base text-white mb-1">Settings</h2>
            <p className="text-xs text-[#a87c6b] mb-5">Customize your Scriptify experience.</p>

            <p className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-3">Color Scheme</p>
            <div className="grid grid-cols-3 gap-3">
              {([
                { id: "original", label: "Original", bg: "#0d0200", card: "#1a0800", accent: "#f97316" },
                { id: "dark",     label: "Dark",     bg: "#0d1117", card: "#161b22", accent: "#6366f1" },
                { id: "light",    label: "Light",    bg: "#f6f8fa", card: "#ffffff", accent: "#ea580c" },
              ] as { id: Theme; label: string; bg: string; card: string; accent: string }[]).map(({ id, label, bg, card, accent }) => (
                <button
                  key={id}
                  onClick={() => setTheme(id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-lg border transition-all cursor-pointer ${
                    theme === id ? "border-orange-500 bg-orange-500/10" : "border-[#3d1200] hover:border-orange-800/60 hover:bg-white/5"
                  }`}
                >
                  {/* Mini preview */}
                  <div className="w-full h-10 rounded-md overflow-hidden border border-white/10" style={{ backgroundColor: bg }}>
                    <div className="m-1.5 h-3 rounded-sm" style={{ backgroundColor: card }} />
                    <div className="mx-1.5 mt-1 h-1.5 w-2/3 rounded-full" style={{ backgroundColor: accent, opacity: 0.8 }} />
                  </div>
                  <span className={`text-[10px] font-semibold tracking-wide ${theme === id ? "text-orange-400" : "text-[#a87c6b]"}`}>
                    {label}
                  </span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setSettingsOpen(false)}
              className="mt-5 w-full py-2 rounded-md text-xs font-semibold text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
