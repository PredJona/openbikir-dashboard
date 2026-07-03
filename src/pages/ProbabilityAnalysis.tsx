import { useMemo } from "react";
import { BarChartCard } from "../components/charts/BarChartCard";
import type { DeveloperResponse, OfficialWorkbookData } from "../types/developer";
import { probabilityExplanation, probabilityType } from "../lib/probability";
import { probabilityInsight } from "../lib/insights";
import { buildDatasetProbabilities } from "../lib/cleanDatasetLoader";

export function ProbabilityAnalysis({ rows: dataRows, official }: { rows: DeveloperResponse[]; official: OfficialWorkbookData }) {
  const rows = useMemo(() => buildDatasetProbabilities(dataRows), [dataRows]);
  const referenceRows = official.probabilities;
  const invalidExcel = referenceRows.filter((row) => row.warning?.includes("Probabilidad Excel")).length;
  const salaryHigh = rows.find((row) => row.event === "P(D)");
  const salaryHighExperienced = rows.find((row) => row.event === "P(D | E)");
  const salaryComparison =
    salaryHigh && salaryHighExperienced
      ? salaryHighExperienced.recalculatedPercentage - salaryHigh.recalculatedPercentage
      : null;
  const events = [
    ["A", "usa herramientas de IA"],
    ["B", "trabaja remoto"],
    ["C", "satisfacción laboral alta"],
    ["D", "salario alto"],
    ["E", "más de 10 años de experiencia"],
  ];

  return (
    <>
      <section className="app-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Probabilidades</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Scope principal: <strong>sample_500</strong>. Las probabilidades se recalculan desde las {dataRows.length.toLocaleString("es-PA")} filas de Muestra_limpia_500; el Excel queda como referencia histórica. {probabilityInsight(referenceRows)}
            </p>
          </div>
          <span className="accent-pill">{invalidExcel} columnas Excel ref. ignoradas</span>
        </div>
      </section>

      <section className="app-card p-5">
        <h3 className="text-base font-bold text-slate-950 dark:text-white">Eventos estadísticos</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {events.map(([symbol, description]) => (
            <article key={symbol} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-ink-700/70">
              <p className="text-xl font-black text-teal-700 dark:text-teal-300">{symbol}</p>
              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="app-card p-5">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table className="min-w-[1280px] divide-y divide-slate-200 text-sm dark:divide-slate-700">
              <thead className="table-head">
                <tr>
                  {["Evento", "Tipo", "Fórmula", "Numerador", "Denominador", "Decimal", "%", "Interpretación", "Validación"].map((header) => (
                    <th key={header} className="px-4 py-3 font-bold">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-ink-800">
                {rows.map((row) => (
                  <tr key={row.event} className={row.warning ? "bg-amber-50/70 dark:bg-amber-500/10" : ""}>
                    <td className="px-4 py-3 font-semibold">{row.event}</td>
                    <td className="px-4 py-3 capitalize">{probabilityType(row.event)}</td>
                    <td className="px-4 py-3 font-mono text-xs">{row.formula}</td>
                    <td className="px-4 py-3">{row.numerator.toLocaleString("es-PA")}</td>
                    <td className="px-4 py-3">{row.denominator.toLocaleString("es-PA")}</td>
                    <td className="px-4 py-3">{row.recalculatedProbability.toFixed(4)}</td>
                    <td className="px-4 py-3">{row.recalculatedPercentage.toFixed(2)}%</td>
                    <td className="px-4 py-3">{probabilityExplanation(row)}</td>
                    <td className="px-4 py-3">{row.warning ?? "OK"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <BarChartCard title="Probabilidades recalculadas" data={rows.map((row) => ({ name: row.event, value: row.recalculatedPercentage }))} />
      </div>

      {salaryHigh && salaryHighExperienced && salaryComparison !== null ? (
        <section className="app-card p-5">
          <h3 className="font-bold text-slate-950 dark:text-white">Lectura comparativa: P(D | E) vs P(D)</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            En la muestra, P(D) es {salaryHigh.recalculatedPercentage.toFixed(2)}% y P(D | E) es {salaryHighExperienced.recalculatedPercentage.toFixed(2)}%.
            La diferencia descriptiva es de {salaryComparison.toFixed(2)} puntos porcentuales. Esta comparación sugiere asociación dentro de sample_500,
            pero no prueba causalidad ni representa por sí sola a toda la población de desarrolladores.
          </p>
        </section>
      ) : null}

      <section className="grid gap-3 md:grid-cols-2">
        {rows.map((row) => (
          <article key={row.event} className="app-card p-4">
            <p className="font-bold text-slate-950 dark:text-white">{row.event}</p>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{probabilityExplanation(row)}</p>
          </article>
        ))}
      </section>

      <section className="app-card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-950 dark:text-white">Referencia histórica del Excel</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Se conserva para validación; no controla el cálculo principal.</p>
          </div>
          <span className="accent-pill">historical_reference</span>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="min-w-[860px] divide-y divide-slate-200 text-sm dark:divide-slate-700">
            <thead className="table-head">
              <tr>{["Evento", "Numerador", "Denominador", "B/C", "%", "Validación"].map((header) => <th key={header} className="px-4 py-3 font-bold">{header}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-ink-800">
              {referenceRows.map((row) => (
                <tr key={row.event} className={row.warning ? "bg-amber-50/70 dark:bg-amber-500/10" : ""}>
                  <td className="px-4 py-3 font-semibold">{row.event}</td>
                  <td className="px-4 py-3">{row.numerator.toLocaleString("es-PA")}</td>
                  <td className="px-4 py-3">{row.denominator.toLocaleString("es-PA")}</td>
                  <td className="px-4 py-3">{row.recalculatedProbability.toFixed(4)}</td>
                  <td className="px-4 py-3">{row.recalculatedPercentage.toFixed(2)}%</td>
                  <td className="px-4 py-3">{row.warning ?? "OK"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
