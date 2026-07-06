import { CartesianGrid, ComposedChart, Line, Scatter, Tooltip, XAxis, YAxis } from "recharts";
import type { RegressionResult } from "../../types/survey";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";

interface ScatterRegressionCardProps {
  title: string;
  result: RegressionResult | null;
  xLabel?: string;
  yLabel?: string;
}

function regressionEquation(result: RegressionResult): string {
  return `ŷ = ${result.intercept.toFixed(3)} ${result.slope >= 0 ? "+" : "-"} ${Math.abs(result.slope).toFixed(3)}x`;
}

export function ScatterRegressionCard({ title, result, xLabel = "X", yLabel = "Y" }: ScatterRegressionCardProps) {
  if (!result) {
    return (
      <ChartCard title={title} description="Selecciona dos variables numéricas para ver el modelo." minHeight={380} className="xl:col-span-2">
        <div className="grid h-full place-items-center text-sm text-slate-500">No hay puntos suficientes.</div>
      </ChartCard>
    );
  }

  return (
    <ChartCard
      title={title}
      description={regressionEquation(result)}
      badge={`n = ${result.sampleSize.toLocaleString("es-PA")}`}
      minHeight={420}
      className="xl:col-span-2"
      footer={`Por cada unidad adicional de ${xLabel}, ${yLabel} cambia aproximadamente en ${result.slope.toFixed(3)}. Lectura exploratoria, no causal.`}
    >
      <ResponsiveChart>
        <ComposedChart margin={{ top: 12, right: 22, left: 10, bottom: 30 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis dataKey="x" type="number" name={xLabel} tick={{ fontSize: 12 }} label={{ value: xLabel, position: "insideBottom", offset: -12 }} />
          <YAxis dataKey="y" type="number" name={yLabel} tick={{ fontSize: 12 }} label={{ value: yLabel, angle: -90, position: "insideLeft" }} />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            formatter={(value, name) => [Number(value).toLocaleString("es-PA", { maximumFractionDigits: 2 }), name]}
            labelFormatter={() => "Observación"}
          />
          <Scatter data={result.points} dataKey="y" fill="var(--accent)" fillOpacity={0.68} name={yLabel} />
          <Line data={result.line} dataKey="y" stroke="var(--chart-6)" strokeWidth={3} dot={false} name="Recta de regresión" />
        </ComposedChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
