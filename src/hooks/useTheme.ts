import { useState, useEffect } from "react";

export type Theme = "original" | "dark" | "light";

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    return (localStorage.getItem("scriptify-theme") as Theme) || "original";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("scriptify-theme", theme);
  }, [theme]);

  // Apply on mount
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, []);

  const setTheme = (t: Theme) => setThemeState(t);

  return { theme, setTheme };
}
