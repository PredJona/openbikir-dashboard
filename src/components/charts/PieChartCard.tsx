import { Cell, Legend, Pie, PieChart, Tooltip } from "recharts";
import { CHART_COLORS, groupTopNWithOther, truncateLabel, type ChartDisplayRow } from "../../lib/chartHelpers";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";

interface PieChartCardProps {
  title: string;
  data: Array<ChartDisplayRow>;
  description?: string;
  warning?: string | null;
  topN?: number | "all";
}

export function PieChartCard({ title, data, description, warning, topN = 6 }: PieChartCardProps) {
  const displayData = groupTopNWithOther(
    data.map((row, index) => ({
      ...row,
      fullName: row.fullName ?? row.name,
      name: truncateLabel(row.name, 20),
      color: row.color ?? CHART_COLORS[index % CHART_COLORS.length],
    })),
    topN,
  );

  return (
    <ChartCard title={title} description={description} warning={warning} minHeight={340}>
      <ResponsiveChart>
        <PieChart>
          <Pie data={displayData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
            {displayData.map((entry, index) => (
              <Cell key={entry.name} fill={entry.color ?? CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName ?? ""}
            formatter={(value, _name, item) => {
              const row = item.payload as ChartDisplayRow;
              const pct = row.percentage !== undefined ? ` (${row.percentage.toFixed(1)}%)` : "";
              return [`${value}${pct}`, "Valor"];
            }}
          />
          <Legend formatter={(value) => <span className="text-xs text-slate-600 dark:text-slate-300">{value}</span>} />
        </PieChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
