"use client";

import {
  createContext,
  useContext,
  useEffect,
  type ReactNode,
} from "react";

type Theme = "light";

type ThemeCtx = {
  theme: Theme;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeCtx>({
  theme: "light",
  toggle: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

function applyLight() {
  document.documentElement.dataset.theme = "light";
  document.documentElement.classList.add("light");
  document.documentElement.classList.remove("dark");
}

/** Light theme only — dark mode disabled. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    applyLight();
    window.localStorage.setItem("assoun-theme", "light");
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: "light", toggle: () => {} }}>
      {children}
    </ThemeContext.Provider>
  );
}
