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
    <ChartCard title={title} description="Distribución por intervalos numéricos aproximados." warning={warning}>
      <ResponsiveChart>
        <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 26 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="value" fill="var(--accent)" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
