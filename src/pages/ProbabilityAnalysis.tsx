import { BarChartCard } from "../components/charts/BarChartCard";
import type { OfficialWorkbookData } from "../types/developer";
import { probabilityExplanation, probabilityType } from "../lib/probability";
import { probabilityInsight } from "../lib/insights";

export function ProbabilityAnalysis({ official }: { official: OfficialWorkbookData }) {
  const rows = official.probabilities;
  const invalidExcel = rows.filter((row) => row.warning?.includes("Probabilidad Excel")).length;

  return (
    <>
      <section className="app-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Probabilidades</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Scope: <strong>validated_reference</strong>. {probabilityInsight(rows)}
            </p>
          </div>
          <span className="accent-pill">{invalidExcel} columnas Excel ignoradas</span>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="app-card p-5">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table className="min-w-[980px] divide-y divide-slate-200 text-sm dark:divide-slate-700">
              <thead className="table-head">
                <tr>
                  {["Evento", "Tipo", "Numerador", "Denominador", "B/C", "%", "Probabilidad Excel", "Validación"].map((header) => (
                    <th key={header} className="px-4 py-3 font-bold">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-ink-800">
                {rows.map((row) => (
                  <tr key={row.event} className={row.warning ? "bg-amber-50/70 dark:bg-amber-500/10" : ""}>
                    <td className="px-4 py-3 font-semibold">{row.event}</td>
                    <td className="px-4 py-3 capitalize">{probabilityType(row.event)}</td>
                    <td className="px-4 py-3">{row.numerator.toLocaleString("es-PA")}</td>
                    <td className="px-4 py-3">{row.denominator.toLocaleString("es-PA")}</td>
                    <td className="px-4 py-3">{row.recalculatedProbability.toFixed(4)}</td>
                    <td className="px-4 py-3">{row.recalculatedPercentage.toFixed(2)}%</td>
                    <td className="px-4 py-3">{row.excelProbability === null ? "N/A" : row.excelProbability.toFixed(4)}</td>
                    <td className="px-4 py-3">{row.warning ?? "OK"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <BarChartCard title="Probabilidades recalculadas" data={rows.map((row) => ({ name: row.event, value: row.recalculatedPercentage }))} />
      </div>

      <section className="grid gap-3 md:grid-cols-2">
        {rows.slice(0, 6).map((row) => (
          <article key={row.event} className="app-card p-4">
            <p className="font-bold text-slate-950 dark:text-white">{row.event}</p>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{probabilityExplanation(row)}</p>
          </article>
        ))}
      </section>
    </>
  );
}
