import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, FunctionSquare, Percent, TrendingUp } from "lucide-react";
import type { DeveloperResponse, OfficialWorkbookData } from "../types/developer";
import { StatCard } from "../components/cards/StatCard";
import { ScatterRegressionCard } from "../components/charts/ScatterRegressionCard";
import { ChartCard } from "../components/charts/ChartCard";
import { ResponsiveChart } from "../components/charts/ResponsiveChart";
import { histogramBins, regressionPoints } from "../lib/chartHelpers";
import { linearRegression } from "../lib/regression";

const PAIRS = [
  { label: "Salario anual P99 vs experiencia profesional", x: "yearsCodeProNum", y: "convertedCompYearlyP99" },
  { label: "Satisfacción laboral vs experiencia profesional", x: "yearsCodeProNum", y: "jobSat" },
] as const;

export function RegressionCorrelation({ rows, official }: { rows: DeveloperResponse[]; official: OfficialWorkbookData }) {
  const [pairIndex, setPairIndex] = useState(0);
  const pair = PAIRS[pairIndex];
  const result = useMemo(() => {
    const points = regressionPoints(rows, pair.x, pair.y);
    return points.length >= 2 ? { ...linearRegression(points), scope: "sample_500" as const } : null;
  }, [pair, rows]);
  const residualBins = result ? histogramBins(result.diagnostics.residuals.map((item) => item.residual), 6) : [];
  const officialRegression = official.regressionSummary;

  return (
    <>
      <section className="app-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Regresión y correlación</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Modelo lineal simple; lectura exploratoria y no causal.</p>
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
          <StatCard title="Ecuación muestra" value={result.equation} detail={`n = ${result.sampleSize.toLocaleString("es-PA")}; sample_500.`} icon={FunctionSquare} />
          <StatCard title="Pendiente muestra" value={result.slope.toFixed(3)} detail="Cambio estimado en Y por unidad de X." icon={TrendingUp} />
          <StatCard title="Pearson muestra" value={result.pearson.toFixed(3)} detail={`Relación ${result.strength}.`} icon={Activity} />
          <StatCard title="R² muestra" value={`${(result.rSquared * 100).toFixed(1)}%`} detail="Variación explicada por el modelo." icon={Percent} />
        </section>
      ) : (
        <section className="app-card p-5 text-sm text-slate-600 dark:text-slate-300">
          No hay suficientes pares válidos en la muestra activa para recalcular este modelo.
        </section>
      )}

      <ScatterRegressionCard title={pair.label} result={result} />

      {result ? (
        <div className="grid gap-5 xl:grid-cols-2">
          <ChartCard title="Histograma de residuos" description={result.diagnostics.normalityNote}>
            <ResponsiveChart>
              <BarChart data={residualBins} margin={{ top: 8, right: 12, left: -16, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="var(--accent)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveChart>
          </ChartCard>
          <ChartCard title="Residuos vs valores ajustados" description={result.diagnostics.homoscedasticityNote}>
            <ResponsiveChart>
              <ScatterChart margin={{ top: 8, right: 12, left: -16, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
                <XAxis dataKey="fitted" type="number" tick={{ fontSize: 12 }} />
                <YAxis dataKey="residual" type="number" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Scatter data={result.diagnostics.residuals} fill="var(--chart-2)" />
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
        </div>
      ) : null}
    </>
  );
}
