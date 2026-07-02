import { useMemo, useState } from "react";
import type { DeveloperResponse, DeveloperVariableId, OfficialWorkbookData } from "../types/developer";
import { FrequencyTable } from "../components/tables/FrequencyTable";
import { BarChartCard } from "../components/charts/BarChartCard";
import { VARIABLES, VARIABLE_BY_ID, getVariableValue } from "../lib/developerVariables";
import { buildFrequencyTable, dominantCategory, frequencyInterpretation } from "../lib/frequencies";
import { frequencySummary } from "../lib/insights";

export function FrequencyAnalysis({ rows, official }: { rows: DeveloperResponse[]; official: OfficialWorkbookData }) {
  const [variableId, setVariableId] = useState<DeveloperVariableId>("remoteWork");
  const variable = VARIABLE_BY_ID[variableId];
  const tableRows = useMemo(
    () => buildFrequencyTable(rows.map((row) => getVariableValue(row, variableId)), variable.order),
    [rows, variable.order, variableId],
  );
  const officialRows = official.frequencies.find((section) => section.variable === variable.sourceColumn)?.rows ?? [];
  const dominant = dominantCategory(tableRows);
  const least = [...tableRows].sort((a, b) => a.absolute - b.absolute)[0];

  return (
    <>
      <section className="app-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Tablas de frecuencia</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Frecuencias recalculadas desde el dataset limpio completo; el Excel queda como referencia histórica cuando aplica.</p>
          </div>
          <select className="control" value={variableId} onChange={(event) => setVariableId(event.target.value as DeveloperVariableId)}>
            {VARIABLES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900"><p className="muted-label">Scope</p><p className="mt-1 text-xl font-bold">full_clean_dataset</p></div>
          <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900"><p className="muted-label">Mayor frecuencia</p><p className="mt-1 text-xl font-bold">{dominant?.category ?? "N/A"}</p></div>
          <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900"><p className="muted-label">Menor frecuencia</p><p className="mt-1 text-xl font-bold">{least?.category ?? "N/A"}</p></div>
          <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900"><p className="muted-label">Tipo</p><p className="mt-1 text-xl font-bold capitalize">{variable.kind}</p></div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{frequencyInterpretation(tableRows)}</p>
      </section>
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="app-card p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="font-bold text-slate-950 dark:text-white">Frecuencia recalculada</h3>
            <span className="accent-pill">full_clean_dataset</span>
          </div>
          <FrequencyTable rows={tableRows} />
        </section>
        <BarChartCard title={`Frecuencia: ${variable.shortLabel}`} data={tableRows.map((row) => ({ name: row.category, value: row.absolute }))} />
      </div>
      {officialRows.length ? (
        <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="app-card p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-950 dark:text-white">Referencia histórica del Excel</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{frequencySummary(officialRows)}</p>
              </div>
              <span className="accent-pill">historical_reference</span>
            </div>
            <FrequencyTable rows={officialRows} />
          </section>
          <BarChartCard title={`Referencia Excel: ${variable.shortLabel}`} data={officialRows.map((row) => ({ name: row.category, value: row.absolute }))} />
        </div>
      ) : (
        <section className="app-card p-5 text-sm text-slate-600 dark:text-slate-300">
          No existe tabla de referencia para esta variable en la hoja Frecuencias. Se muestra solo el cálculo reproducible desde el dataset limpio.
        </section>
      )}
    </>
  );
}
