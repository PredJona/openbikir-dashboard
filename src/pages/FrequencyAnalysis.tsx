import { useMemo, useState } from "react";
import type { SurveyResponse, SurveyVariableId } from "../types/survey";
import { FrequencyTable } from "../components/tables/FrequencyTable";
import { BarChartCard } from "../components/charts/BarChartCard";
import { VARIABLES, VARIABLE_BY_ID, getVariableValue } from "../lib/encodings";
import { buildFrequencyTable, dominantCategory, frequencyInterpretation } from "../lib/frequencies";

export function FrequencyAnalysis({ rows }: { rows: SurveyResponse[] }) {
  const [variableId, setVariableId] = useState<SurveyVariableId>("sleepHours");
  const variable = VARIABLE_BY_ID[variableId];
  const tableRows = useMemo(
    () => buildFrequencyTable(rows.map((row) => getVariableValue(row, variableId)), variable.order),
    [rows, variable.order, variableId],
  );
  const dominant = dominantCategory(tableRows);
  const least = [...tableRows].sort((a, b) => a.absolute - b.absolute)[0];

  return (
    <>
      <section className="app-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Tablas de frecuencia</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Selecciona una variable para recalcular frecuencias desde la base cruda.</p>
          </div>
          <select className="control" value={variableId} onChange={(event) => setVariableId(event.target.value as SurveyVariableId)}>
            {VARIABLES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900"><p className="muted-label">Total</p><p className="mt-1 text-xl font-bold">{rows.length}</p></div>
          <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900"><p className="muted-label">Mayor frecuencia</p><p className="mt-1 text-xl font-bold">{dominant?.category ?? "N/A"}</p></div>
          <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900"><p className="muted-label">Menor frecuencia</p><p className="mt-1 text-xl font-bold">{least?.category ?? "N/A"}</p></div>
          <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900"><p className="muted-label">Tipo</p><p className="mt-1 text-xl font-bold capitalize">{variable.kind}</p></div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{frequencyInterpretation(tableRows)}</p>
      </section>
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="app-card p-5">
          <FrequencyTable rows={tableRows} />
        </section>
        <BarChartCard title={`Frecuencia: ${variable.shortLabel}`} data={tableRows.map((row) => ({ name: row.category, value: row.absolute }))} />
      </div>
    </>
  );
}
