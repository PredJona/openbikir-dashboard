import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { UserPreferences } from "../types/developer";
import { DEFAULT_ACCENT, applyAccentVariables } from "../lib/theme";

const STORAGE_KEY = "stackdev-stats-preferences";
const LEGACY_STORAGE_KEYS = ["sofia-stats-preferences"];

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "light",
  accent: DEFAULT_ACCENT,
  animations: true,
  density: "comfortable",
  percentStyle: "percent",
};

interface PreferencesContextValue {
  preferences: UserPreferences;
  activeTheme: "light" | "dark";
  updatePreferences: (next: Partial<UserPreferences>) => void;
  resetPreferences: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function sanitizePreferences(raw: Partial<UserPreferences>): UserPreferences {
  return {
    theme: raw.theme === "dark" || raw.theme === "system" ? raw.theme : "light",
    accent: typeof raw.accent === "string" ? raw.accent : DEFAULT_PREFERENCES.accent,
    animations: typeof raw.animations === "boolean" ? raw.animations : DEFAULT_PREFERENCES.animations,
    density: raw.density === "compact" ? "compact" : "comfortable",
    percentStyle: raw.percentStyle === "decimal" ? "decimal" : "percent",
  };
}

function readInitialPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return sanitizePreferences({ ...DEFAULT_PREFERENCES, ...JSON.parse(raw) });

    const legacy = LEGACY_STORAGE_KEYS.map((key) => [key, localStorage.getItem(key)] as const).find(([, value]) => Boolean(value));
    if (legacy?.[1]) {
      const migrated = sanitizePreferences({ ...DEFAULT_PREFERENCES, ...JSON.parse(legacy[1]) });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      localStorage.removeItem(legacy[0]);
      return migrated;
    }
    return DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function getSystemDark(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(readInitialPreferences);
  const [systemDark, setSystemDark] = useState(getSystemDark);
  const activeTheme = preferences.theme === "system" ? (systemDark ? "dark" : "light") : preferences.theme;

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => setSystemDark(query.matches);
    handleChange();
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    document.documentElement.classList.toggle("dark", activeTheme === "dark");
    applyAccentVariables(document.documentElement, preferences.accent);
  }, [activeTheme, preferences]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      preferences,
      activeTheme,
      updatePreferences: (next) => setPreferences((current) => ({ ...current, ...next })),
      resetPreferences: () => setPreferences(DEFAULT_PREFERENCES),
    }),
    [activeTheme, preferences],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("usePreferences debe usarse dentro de PreferencesProvider.");
  return context;
}
