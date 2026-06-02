import { Moon, Monitor, Palette, Sun } from "lucide-react";
import { usePreferences } from "../../hooks/usePreferences";

const ACCENTS = ["#0F766E", "#2EC4A6", "#2563EB", "#7C3AED", "#D97706"];

export function ThemeSettings() {
  const { preferences, updatePreferences } = usePreferences();
  return (
    <section className="app-card p-5">
      <div className="flex items-center gap-2">
        <Palette className="h-5 w-5 accent-text" />
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Tema</h2>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { value: "light", label: "Claro", icon: Sun },
          { value: "dark", label: "Oscuro", icon: Moon },
          { value: "system", label: "Sistema", icon: Monitor },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => updatePreferences({ theme: item.value as "light" | "dark" | "system" })}
              className={`rounded-2xl border p-4 text-left transition ${
                preferences.theme === item.value
                  ? "accent-border accent-soft"
                  : "border-slate-200 bg-white dark:border-slate-700 dark:bg-ink-900"
              }`}
            >
              <Icon className="h-5 w-5" />
              <p className="mt-2 font-semibold">{item.label}</p>
            </button>
          );
        })}
      </div>
      <div className="mt-5">
        <p className="muted-label">Color principal</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ACCENTS.map((accent) => (
            <button
              key={accent}
              type="button"
              onClick={() => updatePreferences({ accent })}
              className={`h-9 w-9 rounded-full border-4 ${preferences.accent === accent ? "border-slate-900 dark:border-white" : "border-white dark:border-slate-700"}`}
              style={{ backgroundColor: accent }}
              aria-label={`Usar color ${accent}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
