import { Cell, Pie, PieChart, Tooltip } from "recharts";
import { CHART_COLORS } from "../../lib/chartHelpers";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";

interface PieChartCardProps {
  title: string;
  data: Array<{ name: string; value: number }>;
  description?: string;
  warning?: string | null;
}

export function PieChartCard({ title, data, description, warning }: PieChartCardProps) {
  return (
    <ChartCard title={title} description={description} warning={warning}>
      <ResponsiveChart>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
