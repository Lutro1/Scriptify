import { useState, useCallback } from "react";

type SetStateAction<S> = S | ((prev: S) => S);

interface UseUndoRedoReturn<T> {
  state: T;
  setState: (action: SetStateAction<T>) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: (value: T) => void;
}

export function useUndoRedo<T>(initialState: T): UseUndoRedoReturn<T> {
  const [history, setHistory] = useState<T[]>([initialState]);
  const [index, setIndex] = useState(0);

  const state = history[index];

  const setState = useCallback(
    (action: SetStateAction<T>) => {
      setHistory((prev) => {
        const current = prev[index];
        const next =
          typeof action === "function"
            ? (action as (s: T) => T)(current)
            : action;
        if (next === current) return prev;
        // Trim future states
        const newHistory = prev.slice(0, index + 1);
        return [...newHistory, next];
      });
      setIndex((i) => i + 1);
    },
    [index]
  );

  const undo = useCallback(() => {
    setIndex((i) => Math.max(0, i - 1));
  }, []);

  const redo = useCallback(() => {
    setHistory((h) => {
      setIndex((i) => Math.min(h.length - 1, i + 1));
      return h;
    });
  }, []);

  const reset = useCallback((value: T) => {
    setHistory([value]);
    setIndex(0);
  }, []);

  return {
    state,
    setState,
    undo,
    redo,
    canUndo: index > 0,
    canRedo: index < history.length - 1,
    reset,
  };
}
