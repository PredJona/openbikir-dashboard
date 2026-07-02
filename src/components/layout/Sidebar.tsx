import {
  BarChart3,
  BadgeDollarSign,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  Home,
  LineChart,
  Percent,
  Settings,
  Sigma,
} from "lucide-react";
import type { DataSourceType } from "../../types/developer";

export type PageId =
  | "dashboard"
  | "data"
  | "frequencies"
  | "descriptive"
  | "salary"
  | "regression"
  | "probabilities"
  | "technical"
  | "settings";

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "data", label: "Base de datos", icon: Database },
  { id: "frequencies", label: "Frecuencias", icon: FileSpreadsheet },
  { id: "descriptive", label: "Medidas descriptivas", icon: Sigma },
  { id: "salary", label: "Comparaciones salariales", icon: BadgeDollarSign },
  { id: "regression", label: "Regresión y correlación", icon: LineChart },
  { id: "probabilities", label: "Probabilidades", icon: Percent },
  { id: "technical", label: "Ficha técnica", icon: ClipboardCheck },
  { id: "settings", label: "Configuración", icon: Settings },
] satisfies Array<{ id: PageId; label: string; icon: typeof BarChart3 }>;

interface SidebarProps {
  activePage: PageId;
  onChangePage: (page: PageId) => void;
  open: boolean;
  onClose: () => void;
  totalRows: number;
  sourceType?: DataSourceType;
}

export function Sidebar({ activePage, onChangePage, open, onClose, totalRows, sourceType = "clean_json" }: SidebarProps) {
  const sourceLabel = sourceType === "clean_json" ? "JSON limpio" : sourceType === "uploaded" ? "workbook cargado" : "workbook oficial";

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/70 bg-white/90 px-4 py-5 shadow-soft backdrop-blur-xl transition dark:border-slate-700 dark:bg-ink-900/95 lg:sticky lg:top-0 lg:block lg:h-screen lg:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex items-center gap-3 px-2">
        <div className="grid h-11 w-11 place-items-center rounded-2xl accent-bg shadow-soft">
          <BarChart3 className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-950 dark:text-white">StackDev Stats</p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Dashboard TIC</p>
        </div>
      </div>

      <nav className="mt-8 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const selected = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onChangePage(item.id);
                onClose();
              }}
              className={`flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-left text-sm font-semibold transition ${
                selected
                  ? "accent-bg shadow-soft"
                  : "text-slate-600 hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="absolute bottom-5 left-4 right-4 rounded-2xl border accent-border accent-soft p-4 text-sm dark:border-slate-700 dark:bg-slate-800">
        <p className="font-semibold accent-text">Datos activos</p>
        <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
          {totalRows.toLocaleString("es-PA")} filas limpias · {sourceLabel}.
        </p>
      </div>
    </aside>
  );
}
