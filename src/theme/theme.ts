import { useEffect, useState } from "react";

export type ThemeChoice = "light" | "dark" | "system";

const STORAGE_KEY = "theme";
const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<(c: ThemeChoice) => void>();

export const readTheme = (): ThemeChoice => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
};

/** Put the `dark` class on <html> when the choice (or the device, for "system") says so */
export const applyTheme = (choice: ThemeChoice = readTheme()) => {
  const dark = choice === "dark" || (choice === "system" && darkQuery().matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
};

export const setTheme = (choice: ThemeChoice) => {
  if (choice === "system") localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, choice);
  applyTheme(choice);
  listeners.forEach((l) => l(choice));
};

/** Call once at start-up: applies the saved theme and follows the device while on "system" */
export const initTheme = () => {
  applyTheme();
  darkQuery().addEventListener("change", () => {
    if (readTheme() === "system") applyTheme("system");
  });
};

export const useTheme = () => {
  const [choice, setChoice] = useState<ThemeChoice>(readTheme);
  useEffect(() => {
    listeners.add(setChoice);
    return () => {
      listeners.delete(setChoice);
    };
  }, []);
  return [choice, setTheme] as const;
};
