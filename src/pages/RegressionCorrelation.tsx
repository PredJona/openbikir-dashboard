import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, FunctionSquare, Percent, TrendingUp } from "lucide-react";
import type { DeveloperResponse, OfficialWorkbookData } from "../types/developer";
import { StatCard } from "../components/cards/StatCard";
import { ScatterRegressionCard } from "../components/charts/ScatterRegressionCard";
import { ChartCard } from "../components/charts/ChartCard";
import { ResponsiveChart } from "../components/charts/ResponsiveChart";
import { histogramBins, regressionPoints } from "../lib/chartHelpers";
import { tryLinearRegression } from "../lib/regression";
import { formatNumber } from "../lib/stats";

const PAIRS = [
  {
    label: "Salario anual P99 vs experiencia profesional",
    x: "yearsCodeProNum",
    y: "convertedCompYearlyP99",
    xLabel: "Experiencia profesional",
    yLabel: "Salario anual P99",
    interpretation: "La pendiente indica el cambio promedio estimado en salario por cada año adicional de experiencia profesional dentro de la muestra.",
  },
  {
    label: "Satisfacción laboral vs salario anual P99",
    x: "convertedCompYearlyP99",
    y: "jobSat",
    xLabel: "Salario anual P99",
    yLabel: "Satisfacción laboral",
    interpretation: "Este modelo revisa si ganar más se asocia con mayor satisfacción laboral dentro de la muestra.",
  },
  {
    label: "Satisfacción laboral vs experiencia profesional",
    x: "yearsCodeProNum",
    y: "jobSat",
    xLabel: "Experiencia profesional",
    yLabel: "Satisfacción laboral",
    interpretation: "Este modelo secundario revisa si la experiencia se asocia con la satisfacción laboral reportada.",
  },
] as const;

function yHatEquation(result: { intercept: number; slope: number }) {
  return `ŷ = ${result.intercept.toFixed(3)} ${result.slope >= 0 ? "+" : "-"} ${Math.abs(result.slope).toFixed(3)}x`;
}

export function RegressionCorrelation({ rows, official }: { rows: DeveloperResponse[]; official: OfficialWorkbookData }) {
  const [pairIndex, setPairIndex] = useState(0);
  const pair = PAIRS[pairIndex];
  const result = useMemo(() => {
    const points = regressionPoints(rows, pair.x, pair.y);
    const model = tryLinearRegression(points);
    return model ? { ...model, scope: "sample_500" as const } : null;
  }, [pair, rows]);
  const residualBins = result ? histogramBins(result.diagnostics.residuals.map((item) => item.residual), 6) : [];
  const officialRegression = official.regressionSummary;

  return (
    <>
      <section className="app-card-hero p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Regresión y correlación</h2>
            <p className="mt-1 card-subtitle">Modelo lineal simple; lectura exploratoria y no causal. No se implementa regresion multiple porque requiere explicar variables dummy.</p>
          </div>
          <select className="control" value={pairIndex} onChange={(event) => setPairIndex(Number(event.target.value))}>
            {PAIRS.map((item, index) => <option key={item.label} value={index}>{item.label}</option>)}
          </select>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Modelo referencia" value={officialRegression.equation} detail={`n = ${officialRegression.n.toLocaleString("es-PA")}; historical_reference.`} icon={FunctionSquare} />
        <StatCard title="Pendiente referencia" value={officialRegression.slope.toFixed(2)} detail="USD por año adicional de experiencia." icon={TrendingUp} />
        <StatCard title="Pearson referencia" value={officialRegression.pearson.toFixed(3)} detail="Correlación salario-experiencia del Excel." icon={Activity} />
        <StatCard title="R² referencia" value={`${(officialRegression.rSquared * 100).toFixed(1)}%`} detail="Modelo histórico del workbook." icon={Percent} />
      </section>

      {result ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Ecuación muestra" value={yHatEquation(result)} detail={`n = ${result.sampleSize.toLocaleString("es-PA")}; sample_500.`} icon={FunctionSquare} />
          <StatCard title="Pendiente muestra" value={result.slope.toFixed(3)} detail="Cambio estimado en Y por unidad de X." icon={TrendingUp} />
          <StatCard title="Pearson muestra" value={result.pearson.toFixed(3)} detail={`Relación ${result.strength}.`} icon={Activity} />
          <StatCard title="R² muestra" value={`${(result.rSquared * 100).toFixed(1)}%`} detail="Variación explicada por el modelo." icon={Percent} />
        </section>
      ) : (
        <section className="app-card p-5 text-sm text-slate-600 dark:text-slate-300">
          No hay suficientes pares válidos en la muestra activa para recalcular este modelo.
        </section>
      )}

      <ScatterRegressionCard title={pair.label} result={result} xLabel={pair.xLabel} yLabel={pair.yLabel} />

      {result ? (
        <div className="grid gap-5 xl:grid-cols-2">
          <section className="app-card p-5 xl:col-span-2">
            <h3 className="text-base font-bold text-slate-950 dark:text-white">Interpretación del modelo</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <p className="rounded-2xl tinted-panel p-4 text-sm leading-6 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                {pair.interpretation} El intercepto representa el valor esperado de Y cuando X es 0; puede no tener interpretación práctica si X=0 no es un caso realista.
              </p>
              <p className="rounded-2xl tinted-panel p-4 text-sm leading-6 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                Pearson mide fuerza y dirección de asociación. R² indica qué proporción de la variación observada queda explicada por este modelo lineal simple. Esta relación no debe interpretarse como causalidad.
              </p>
            </div>
          </section>
          <ChartCard title="Histograma de residuos" description={result.diagnostics.normalityNote} minHeight={340}>
            <ResponsiveChart>
              <BarChart data={residualBins} margin={{ top: 8, right: 16, left: -8, bottom: 34 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
                <XAxis dataKey="name" height={42} tick={{ fontSize: 10 }} minTickGap={6} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(value) => [Number(value).toLocaleString("es-PA"), "Frecuencia"]} />
                <Bar dataKey="value" fill="var(--accent)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveChart>
          </ChartCard>
          <ChartCard title="Residuos vs valores ajustados" description={result.diagnostics.homoscedasticityNote} minHeight={340}>
            <ResponsiveChart>
              <ScatterChart margin={{ top: 8, right: 16, left: 4, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
                <XAxis dataKey="fitted" type="number" tick={{ fontSize: 12 }} label={{ value: "Ajustado", position: "insideBottom", offset: -12 }} />
                <YAxis dataKey="residual" type="number" tick={{ fontSize: 12 }} label={{ value: "Residuo", angle: -90, position: "insideLeft" }} />
                <Tooltip formatter={(value) => [Number(value).toLocaleString("es-PA", { maximumFractionDigits: 2 }), "Valor"]} />
                <Scatter data={result.diagnostics.residuals} fill="var(--chart-2)" fillOpacity={0.68} />
              </ScatterChart>
            </ResponsiveChart>
          </ChartCard>
          <section className="app-card p-5 xl:col-span-2">
            <h3 className="text-base font-bold text-slate-950 dark:text-white">Conclusión automática</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{result.conclusion}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Referencia histórica del Excel: {officialRegression.equation}; r = {officialRegression.pearson.toFixed(3)}, R² = {officialRegression.rSquared.toFixed(3)}. El modelo principal se recalcula desde sample_500 y debe leerse como exploratorio, no causal.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900">Durbin-Watson: <strong>{result.diagnostics.durbinWatson?.toFixed(3) ?? "N/A"}</strong></div>
              <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900">Sesgo residuos: <strong>{result.diagnostics.residualSkewness?.toFixed(3) ?? "N/A"}</strong></div>
              <div className="rounded-2xl tinted-panel p-4 dark:bg-slate-900">Curtosis residuos: <strong>{result.diagnostics.residualKurtosis?.toFixed(3) ?? "N/A"}</strong></div>
            </div>
          </section>
          <section className="app-card p-5 xl:col-span-2">
            <div className="mb-3">
              <h3 className="text-base font-bold text-slate-950 dark:text-white">Tabla de residuos</h3>
              <p className="mt-1 card-subtitle">Primeras 30 observaciones validas del modelo seleccionado.</p>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
              <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
                <thead className="table-head">
                  <tr>
                    {["Observacion", "Valor ajustado", "Residuo", "Residuo absoluto"].map((header) => (
                      <th key={header} className="px-4 py-3 font-bold num-cell">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="table-body">
                  {result.diagnostics.residuals.slice(0, 30).map((row) => (
                    <tr key={row.index}>
                      <td className="px-4 py-3 font-semibold num-cell">{row.index}</td>
                      <td className="px-4 py-3 num-cell">{formatNumber(row.fitted)}</td>
                      <td className="px-4 py-3 num-cell">{formatNumber(row.residual)}</td>
                      <td className="px-4 py-3 num-cell">{formatNumber(Math.abs(row.residual))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
