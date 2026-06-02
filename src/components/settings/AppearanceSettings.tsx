import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { usePreferences } from "../../hooks/usePreferences";

export function AppearanceSettings() {
  const { preferences, updatePreferences, resetPreferences } = usePreferences();
  return (
    <section className="app-card p-5">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="h-5 w-5 accent-text" />
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Apariencia y lectura</h2>
      </div>
      <div className="mt-5 space-y-4">
        <label className="flex items-center justify-between gap-4 rounded-2xl tinted-panel p-4 dark:bg-slate-900">
          <span>
            <span className="block font-semibold">Animaciones</span>
            <span className="text-sm text-slate-500">Transiciones y aparición de tarjetas.</span>
          </span>
          <input type="checkbox" checked={preferences.animations} onChange={(event) => updatePreferences({ animations: event.target.checked })} />
        </label>
        <label className="block rounded-2xl tinted-panel p-4 dark:bg-slate-900">
          <span className="font-semibold">Densidad</span>
          <select className="control mt-2 w-full" value={preferences.density} onChange={(event) => updatePreferences({ density: event.target.value as "comfortable" | "compact" })}>
            <option value="comfortable">Cómoda</option>
            <option value="compact">Compacta</option>
          </select>
        </label>
        <label className="block rounded-2xl tinted-panel p-4 dark:bg-slate-900">
          <span className="font-semibold">Porcentajes</span>
          <select className="control mt-2 w-full" value={preferences.percentStyle} onChange={(event) => updatePreferences({ percentStyle: event.target.value as "decimal" | "percent" })}>
            <option value="percent">35%</option>
            <option value="decimal">0.35</option>
          </select>
        </label>
        <button type="button" className="soft-button" onClick={resetPreferences}>
          <RotateCcw className="h-4 w-4" />
          Reiniciar preferencias
        </button>
      </div>
    </section>
  );
}
