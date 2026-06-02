import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import type { FrequencyRow } from "../../types/survey";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";

interface OgiveChartCardProps {
  title: string;
  rows: FrequencyRow[];
  warning?: string | null;
}

export function OgiveChartCard({ title, rows, warning }: OgiveChartCardProps) {
  const data = rows.map((row) => ({ name: row.category, acumulada: row.cumulativePercentage }));
  return (
    <ChartCard title={title} description="Porcentaje acumulado por categoría ordenada." warning={warning}>
      <ResponsiveChart>
        <LineChart data={data} margin={{ top: 8, right: 12, left: -14, bottom: 32 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis dataKey="name" angle={-18} textAnchor="end" interval={0} height={56} tick={{ fontSize: 11 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Line type="monotone" dataKey="acumulada" stroke="var(--accent)" strokeWidth={3} dot={{ fill: "var(--accent)" }} />
        </LineChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
