import { useMemo, useState } from "react";
import type { DeveloperResponse, DeveloperVariableId, OfficialWorkbookData } from "../types/developer";
import { DescriptiveTable } from "../components/tables/DescriptiveTable";
import { VARIABLES, VARIABLE_BY_ID, getVariableValue } from "../lib/developerVariables";
import { buildDescriptiveMeasures } from "../lib/stats";
import { formatNumber } from "../lib/stats";

export function DescriptiveStats({ rows, official }: { rows: DeveloperResponse[]; official: OfficialWorkbookData }) {
  const [variableId, setVariableId] = useState<DeveloperVariableId>("convertedCompYearly");
  const variable = VARIABLE_BY_ID[variableId];
  const labels = useMemo(() => rows.map((row) => getVariableValue(row, variableId)).filter(Boolean), [rows, variableId]);
  const numeric = useMemo(() => {
    if (!variable.valueField) return [];
    return rows.map((row) => row[variable.valueField!]).filter((value): value is number => Number.isFinite(value));
  }, [rows, variable.valueField]);
  const measures = useMemo(() => buildDescriptiveMeasures(variable, labels, numeric), [labels, numeric, variable]);
  const officialRow = official.descriptives.find((item) => item.variable === variable.sourceColumn);

  return (
    <>
      <section className="app-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Medidas descriptivas</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Las medidas se activan según el tipo de variable y alcance disponible.</p>
          </div>
          <select className="control" value={variableId} onChange={(event) => setVariableId(event.target.value as DeveloperVariableId)}>
            {VARIABLES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div className="mt-4 rounded-2xl tinted-panel p-4 text-sm leading-6 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
          Scope principal: <strong>full_clean_dataset</strong>. Tipo de variable: <strong className="capitalize">{variable.kind}</strong>.{" "}
          {variable.kind === "nominal" ? "Solo se calculan frecuencias y moda." : "Los descriptivos se calculan con los valores válidos disponibles."}
        </div>
      </section>
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="app-card p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="font-bold text-slate-950 dark:text-white">Descriptivos recalculados</h3>
            <span className="accent-pill">full_clean_dataset · n válido {(numeric.length || labels.length).toLocaleString("es-PA")}</span>
          </div>
          <DescriptiveTable rows={measures} />
        </section>
        <section className="app-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-bold text-slate-950 dark:text-white">Referencia histórica</h3>
            <span className="accent-pill">historical_reference</span>
          </div>
          {officialRow ? (
            <div className="mt-4 grid gap-3">
              {[
                ["n", officialRow.n.toLocaleString("es-PA")],
                ["Media", formatNumber(officialRow.mean)],
                ["Mediana", formatNumber(officialRow.median)],
                ["Q1", formatNumber(officialRow.q1)],
                ["Q3", formatNumber(officialRow.q3)],
                ["Desv. est.", formatNumber(officialRow.standardDeviation)],
                ["Sesgo", formatNumber(officialRow.skewness)],
                ["Curtosis", formatNumber(officialRow.kurtosis)],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-2xl tinted-panel px-4 py-3 dark:bg-slate-900">
                  <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
              <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">{officialRow.source}</p>
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
              No hay descriptivo oficial para esta variable. Para variables nominales u ordinales sin codificación se recomienda usar frecuencias.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
