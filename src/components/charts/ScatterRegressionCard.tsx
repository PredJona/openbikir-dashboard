import { CartesianGrid, ComposedChart, Line, Scatter, Tooltip, XAxis, YAxis } from "recharts";
import type { RegressionResult } from "../../types/survey";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";

interface ScatterRegressionCardProps {
  title: string;
  result: RegressionResult | null;
}

export function ScatterRegressionCard({ title, result }: ScatterRegressionCardProps) {
  if (!result) {
    return (
      <ChartCard title={title} description="Selecciona dos variables numéricas para ver el modelo.">
        <div className="grid h-full place-items-center text-sm text-slate-500">No hay puntos suficientes.</div>
      </ChartCard>
    );
  }

  return (
    <ChartCard title={title} description={result.equation}>
      <ResponsiveChart>
        <ComposedChart margin={{ top: 10, right: 16, left: -12, bottom: 12 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis dataKey="x" type="number" name="X" tick={{ fontSize: 12 }} />
          <YAxis dataKey="y" type="number" name="Y" tick={{ fontSize: 12 }} />
          <Tooltip cursor={{ strokeDasharray: "3 3" }} />
          <Scatter data={result.points} dataKey="y" fill="var(--accent)" name="Respuestas" />
          <Line data={result.line} dataKey="y" stroke="#F59E0B" strokeWidth={3} dot={false} name="Regresión" />
        </ComposedChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
