import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import type { FrequencyRow } from "../../types/survey";
import { formatAxisLabel, wrapLabel } from "../../lib/chartHelpers";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";

interface OgiveChartCardProps {
  title: string;
  rows: FrequencyRow[];
  warning?: string | null;
}

export function OgiveChartCard({ title, rows, warning }: OgiveChartCardProps) {
  const data = rows.map((row) => ({ name: formatAxisLabel(row.category), fullName: row.category, acumulada: row.cumulativePercentage }));
  return (
    <ChartCard title={title} description="Porcentaje acumulado por categoría ordenada." warning={warning} minHeight={340}>
      <ResponsiveChart>
        <LineChart data={data} margin={{ top: 8, right: 16, left: -8, bottom: 52 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis
            dataKey="name"
            interval={0}
            height={66}
            tick={({ x = 0, y = 0, payload }) => {
              const lines = wrapLabel(String(payload?.value ?? ""), 12, 2);
              return (
                <g transform={`translate(${x},${y})`}>
                  <text textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">
                    {lines.map((line, index) => (
                      <tspan key={`${line}-${index}`} x={0} dy={index === 0 ? 12 : 12}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            }}
          />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
          <Tooltip
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName ?? ""}
            formatter={(value) => [`${Number(value).toFixed(1)}%`, "Acumulada"]}
          />
          <Line type="monotone" dataKey="acumulada" stroke="var(--accent)" strokeWidth={3} dot={{ fill: "var(--accent)" }} />
        </LineChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
