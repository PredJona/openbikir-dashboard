import { Loader2, Menu, Moon, RotateCcw, Sun, Upload } from "lucide-react";
import type { PageId } from "./Sidebar";
import { NAV_ITEMS } from "./Sidebar";
import { usePreferences } from "../../hooks/usePreferences";
import type { DataSourceType } from "../../types/developer";

interface HeaderProps {
  activePage: PageId;
  sourceName?: string;
  sourceType?: DataSourceType;
  referenceSourceName?: string;
  referenceSourceType?: Extract<DataSourceType, "official" | "uploaded">;
  totalRows: number;
  dataBusy: boolean;
  onUploadFile: (file: File) => void;
  onResetOfficial: () => void;
  onOpenMenu: () => void;
}

export function Header({
  activePage,
  sourceName,
  sourceType = "clean_json",
  referenceSourceName,
  referenceSourceType = "official",
  totalRows,
  dataBusy,
  onUploadFile,
  onResetOfficial,
  onOpenMenu,
}: HeaderProps) {
  const { activeTheme, updatePreferences } = usePreferences();
  const page = NAV_ITEMS.find((item) => item.id === activePage);
  const isDark = activeTheme === "dark";
  const sourceLabel = sourceType === "clean_json" ? "JSON limpio" : sourceType === "uploaded" ? "Cargado" : "Oficial";
  const referenceLabel = referenceSourceType === "uploaded" ? "Excel cargado" : "Excel ref.";

  return (
    <header className="sticky top-0 z-20 border-b border-white/70 bg-[var(--app-bg)] px-4 py-4 backdrop-blur-xl dark:border-slate-700 dark:bg-ink-950/80 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" className="soft-button lg:hidden" onClick={onOpenMenu} aria-label="Abrir menú">
            <Menu className="h-4 w-4" />
          </button>
          <div>
            <p className="text-xs font-semibold uppercase accent-text">
              Estadística aplicada sobre Stack Overflow Developer Survey 2024
            </p>
            <h1 className="mt-1 text-xl font-bold text-slate-950 dark:text-white sm:text-2xl">{page?.label ?? "Dashboard"}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden rounded-2xl border border-white bg-white/80 px-3 py-2 text-xs text-slate-600 shadow-card dark:border-slate-700 dark:bg-ink-800 dark:text-slate-300 md:block">
            <span className="font-semibold text-slate-900 dark:text-white">{totalRows.toLocaleString("es-PA")}</span> filas · {sourceLabel} · {sourceName ?? "stackoverflow_clean.json"} · {referenceLabel}: {referenceSourceName ?? "histórico"}
          </div>
          <label className={`soft-button cursor-pointer ${dataBusy ? "pointer-events-none opacity-70" : ""}`}>
            {dataBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span className="hidden sm:inline">Cargar Excel ref.</span>
            <input
              className="sr-only"
              type="file"
              accept=".xlsx,.xls"
              disabled={dataBusy}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) onUploadFile(file);
              }}
            />
          </label>
          {referenceSourceType === "uploaded" ? (
            <button type="button" className="soft-button" onClick={onResetOfficial} disabled={dataBusy}>
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Excel ref.</span>
            </button>
          ) : null}
          <button
            type="button"
            className="soft-button"
            onClick={() => updatePreferences({ theme: isDark ? "light" : "dark" })}
            aria-label="Cambiar tema"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
