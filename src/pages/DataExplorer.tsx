import { AlertTriangle } from "lucide-react";
import type { DeveloperResponse } from "../types/developer";
import { DataTable } from "../components/tables/DataTable";

export function DataExplorer({ rows, warnings }: { rows: DeveloperResponse[]; warnings: string[] }) {
  return (
    <>
      <section className="app-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Base de datos normalizada</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Scope: <strong>full_clean_dataset</strong>. Esta vista usa stackoverflow_clean.json; los faltantes se mantienen y cada cálculo excluye solo los valores no aplicables.
            </p>
          </div>
          <span className="accent-pill">{rows.length} filas</span>
        </div>
      </section>
      {warnings.length ? (
        <section className="app-card border-amber-200 bg-amber-50 p-5 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
          <div className="flex gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <div>
              <h2 className="font-bold">Advertencias de calidad de datos</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {warnings.slice(0, 6).map((warning) => <li key={warning}>{warning}</li>)}
              </ul>
            </div>
          </div>
        </section>
      ) : null}
      <DataTable rows={rows} />
    </>
  );
}
