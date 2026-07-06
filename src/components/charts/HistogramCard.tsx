import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { histogramBins } from "../../lib/chartHelpers";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";

interface HistogramCardProps {
  title: string;
  values: number[];
  warning?: string | null;
}

export function HistogramCard({ title, values, warning }: HistogramCardProps) {
  const data = histogramBins(values);
  return (
    <ChartCard
      title={title}
      description="Distribución por intervalos numéricos aproximados."
      warning={warning}
      minHeight={340}
      footer="Eje X: intervalo de valores. Eje Y: frecuencia absoluta."
    >
      <ResponsiveChart>
        <BarChart data={data} margin={{ top: 10, right: 16, left: -8, bottom: 34 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} minTickGap={8} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip
            labelFormatter={(label) => `Intervalo: ${label}`}
            formatter={(value) => [Number(value).toLocaleString("es-PA"), "Frecuencia"]}
          />
          <Bar dataKey="value" fill="var(--accent)" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
