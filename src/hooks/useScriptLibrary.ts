import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface SavedScript {
  id: string;
  title: string;
  content: string;
  favorite: boolean;
  createdAt: string;
  order: number;
}

export function useScriptLibrary(userId: string | null) {
  const [scripts, setScripts] = useState<SavedScript[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchScripts = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("scripts")
        .select("*")
        .eq("user_id", userId)
        .order("order", { ascending: true });
      if (error) throw error;
      setScripts(
        (data ?? []).map((r: any) => ({
          id: r.id,
          title: r.title,
          content: r.content,
          favorite: r.favorite ?? false,
          createdAt: r.created_at,
          order: r.order ?? 0,
        }))
      );
    } catch (err: any) {
      console.error("fetchScripts:", err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchScripts();
  }, [fetchScripts]);

  const saveScript = useCallback(
    async (title: string, content: string) => {
      if (!userId) return null;
      const maxOrder = scripts.reduce((m, s) => Math.max(m, s.order), -1);
      const { data, error } = await supabase
        .from("scripts")
        .insert({ user_id: userId, title, content, favorite: false, order: maxOrder + 1 })
        .select()
        .single();
      if (error) { toast.error(error.message); return null; }
      const saved: SavedScript = {
        id: data.id,
        title: data.title,
        content: data.content,
        favorite: data.favorite,
        createdAt: data.created_at,
        order: data.order,
      };
      setScripts((prev) => [...prev, saved]);
      return saved;
    },
    [userId, scripts]
  );

  const updateScript = useCallback(
    async (id: string, content: string) => {
      const { error } = await supabase
        .from("scripts")
        .update({ content })
        .eq("id", id);
      if (error) { toast.error(error.message); return; }
      setScripts((prev) =>
        prev.map((s) => (s.id === id ? { ...s, content } : s))
      );
    },
    []
  );

  const deleteScript = useCallback(async (id: string) => {
    const { error } = await supabase.from("scripts").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    setScripts((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const toggleFavorite = useCallback(async (id: string) => {
    const script = scripts.find((s) => s.id === id);
    if (!script) return;
    const next = !script.favorite;
    const { error } = await supabase
      .from("scripts")
      .update({ favorite: next })
      .eq("id", id);
    if (error) { toast.error(error.message); return; }
    setScripts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, favorite: next } : s))
    );
  }, [scripts]);

  const renameScript = useCallback(async (id: string, title: string) => {
    const { error } = await supabase
      .from("scripts")
      .update({ title })
      .eq("id", id);
    if (error) { toast.error(error.message); return; }
    setScripts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title } : s))
    );
  }, []);

  const reorderScripts = useCallback(
    async (reordered: SavedScript[]) => {
      setScripts(reordered);
      const updates = reordered.map((s, i) =>
        supabase.from("scripts").update({ order: i }).eq("id", s.id)
      );
      await Promise.all(updates);
    },
    []
  );

  // Sorted: favorites first, then by order
  const sortedScripts = [...scripts].sort((a, b) => {
    if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
    return a.order - b.order;
  });

  return {
    scripts: sortedScripts,
    loading,
    saveScript,
    updateScript,
    deleteScript,
    toggleFavorite,
    renameScript,
    reorderScripts,
    refetch: fetchScripts,
  };
}
