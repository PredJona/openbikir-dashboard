import { Bar, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis } from "recharts";
import type { FrequencyRow } from "../../types/survey";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";

interface ParetoChartCardProps {
  title: string;
  rows: FrequencyRow[];
  warning?: string | null;
}

export function ParetoChartCard({ title, rows, warning }: ParetoChartCardProps) {
  const data = [...rows]
    .sort((a, b) => b.absolute - a.absolute)
    .reduce<Array<FrequencyRow & { name: string; cumulative: number }>>((acc, row) => {
      const cumulative = (acc.at(-1)?.cumulative ?? 0) + row.percentage;
      acc.push({ ...row, name: row.category, cumulative });
      return acc;
    }, []);

  return (
    <ChartCard title={title} description="Frecuencia ordenada con porcentaje acumulado." warning={warning}>
      <ResponsiveChart>
        <ComposedChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 32 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis dataKey="name" angle={-18} textAnchor="end" interval={0} height={56} tick={{ fontSize: 11 }} />
          <YAxis yAxisId="left" allowDecimals={false} tick={{ fontSize: 12 }} />
          <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar yAxisId="left" dataKey="absolute" fill="var(--chart-2)" radius={[10, 10, 0, 0]} />
          <Line yAxisId="right" type="monotone" dataKey="cumulative" stroke="var(--accent)" strokeWidth={3} dot={{ r: 3, fill: "var(--accent)" }} />
        </ComposedChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
