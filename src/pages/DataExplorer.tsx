import { AlertTriangle } from "lucide-react";
import type { SurveyResponse } from "../types/survey";
import { DataTable } from "../components/tables/DataTable";

export function DataExplorer({ rows, warnings }: { rows: SurveyResponse[]; warnings: string[] }) {
  return (
    <>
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
