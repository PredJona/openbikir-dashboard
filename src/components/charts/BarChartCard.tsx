import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";

interface BarChartCardProps {
  title: string;
  data: Array<{ name: string; value: number; percentage?: number }>;
  description?: string;
  warning?: string | null;
}

export function BarChartCard({ title, data, description, warning }: BarChartCardProps) {
  return (
    <ChartCard title={title} description={description} warning={warning}>
      <ResponsiveChart>
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 32 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis dataKey="name" angle={-18} textAnchor="end" interval={0} height={56} tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="value" fill="var(--accent)" radius={[10, 10, 0, 0]} />
        </BarChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
