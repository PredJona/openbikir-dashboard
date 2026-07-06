import { useMemo, useState } from "react";
import type { DeveloperResponse, DeveloperVariableId, OfficialWorkbookData } from "../types/developer";
import { DescriptiveTable } from "../components/tables/DescriptiveTable";
import { VARIABLES, VARIABLE_BY_ID, getVariableValue } from "../lib/developerVariables";
import { buildDescriptiveMeasures, descriptiveSummary, formatNumber } from "../lib/stats";
import { HistogramCard } from "../components/charts/HistogramCard";
import { BoxPlotCard } from "../components/charts/BoxPlotCard";
import { BarChartCard } from "../components/charts/BarChartCard";
import { buildFrequencyTable } from "../lib/frequencies";

function interpretationFor(variableId: DeveloperVariableId): string {
  if (variableId === "convertedCompYearly") {
    return "La mediana es más representativa que la media porque los salarios suelen presentar valores extremos altos que distorsionan el promedio.";
  }
  if (variableId === "yearsCodeProNum") {
    return "La experiencia profesional permite estudiar si existe asociación con la compensación anual y la satisfacción laboral.";
  }
  if (variableId === "jobSat") {
    return "La satisfacción laboral se analiza como una escala de 0 a 10, pero debe interpretarse con cuidado porque representa una percepción subjetiva del encuestado.";
  }
  return "La interpretación depende del tipo de variable: las nominales se explican con frecuencias y las cuantitativas con medidas de centro, dispersión y posición.";
}

export function DescriptiveStats({ rows, official }: { rows: DeveloperResponse[]; official: OfficialWorkbookData }) {
  const [variableId, setVariableId] = useState<DeveloperVariableId>("convertedCompYearly");
  const variable = VARIABLE_BY_ID[variableId];
  const labels = useMemo(() => rows.map((row) => getVariableValue(row, variableId)).filter(Boolean), [rows, variableId]);
  const numeric = useMemo(() => {
    if (!variable.valueField) return [];
    return rows.map((row) => row[variable.valueField!]).filter((value): value is number => Number.isFinite(value));
  }, [rows, variable.valueField]);
  const measures = useMemo(() => buildDescriptiveMeasures(variable, labels, numeric), [labels, numeric, variable]);
  const summary = useMemo(() => descriptiveSummary(numeric), [numeric]);
  const satisfactionDistribution = useMemo(
    () =>
      buildFrequencyTable(
        numeric.map((value) => String(value)),
        ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
      ).map((row) => ({ name: row.category, value: row.absolute, percentage: row.percentage })),
    [numeric],
  );
  const officialRow = official.descriptives.find((item) => item.variable === variable.sourceColumn);
  const showNumericDistribution = variableId === "convertedCompYearly" || variableId === "yearsCodeProNum";
  const showSatisfactionDistribution = variableId === "jobSat";

  return (
    <>
      <section className="app-card-hero p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Medidas descriptivas</h2>
            <p className="mt-1 card-subtitle">Las medidas se activan segun el tipo de variable y alcance disponible.</p>
          </div>
          <select className="control" value={variableId} onChange={(event) => setVariableId(event.target.value as DeveloperVariableId)}>
            {VARIABLES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div className="mt-4 rounded-2xl tinted-panel p-4 text-sm leading-6 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
          Scope principal: <strong>sample_500</strong>. Tipo de variable: <strong className="capitalize">{variable.kind}</strong>.{" "}
          {variable.kind === "nominal" ? "Solo se calculan frecuencias y moda." : "Los descriptivos se calculan con los valores válidos disponibles."}
        </div>
      </section>

      <section className="app-card p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="muted-label">Interpretación estadística</p>
            <h3 className="mt-1 text-base font-bold text-slate-950 dark:text-white">{variable.label}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{interpretationFor(variableId)}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              ["n válido", summary.n.toLocaleString("es-PA")],
              ["Media", formatNumber(summary.mean)],
              ["Mediana", formatNumber(summary.median)],
              ["Outliers", String(summary.outlierCount)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl tinted-panel p-4 dark:bg-slate-900">
                <p className="muted-label">{label}</p>
                <p className="mt-1 text-lg font-bold text-slate-950 dark:text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {showNumericDistribution ? (
        <section className="grid gap-5 xl:grid-cols-2">
          <HistogramCard title={`Histograma: ${variable.shortLabel}`} values={numeric} />
          <BoxPlotCard title={`Caja y bigote: ${variable.shortLabel}`} values={numeric} />
        </section>
      ) : null}

      {showSatisfactionDistribution ? (
        <section className="grid gap-5 xl:grid-cols-2">
          <BarChartCard title="Distribucion de satisfaccion laboral" data={satisfactionDistribution} multiColor topN="all" />
          <section className="app-card p-5">
            <p className="muted-label">Lectura de escala</p>
            <h3 className="mt-1 text-base font-bold text-slate-950 dark:text-white">Satisfacción laboral 0-10</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              La barra muestra cuántas respuestas válidas hay en cada puntuación. La media resume una tendencia general, pero la mediana y la moda ayudan a evitar conclusiones excesivas cuando la distribución se concentra en pocos valores.
            </p>
          </section>
        </section>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="app-card p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="font-bold text-slate-950 dark:text-white">Descriptivos recalculados</h3>
            <span className="accent-pill">sample_500 · n válido {(numeric.length || labels.length).toLocaleString("es-PA")}</span>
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
