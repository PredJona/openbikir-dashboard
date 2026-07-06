import { Bar, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis } from "recharts";
import type { FrequencyRow } from "../../types/survey";
import { formatAxisLabel, groupTopNWithOther, wrapLabel } from "../../lib/chartHelpers";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";

interface ParetoChartCardProps {
  title: string;
  rows: FrequencyRow[];
  warning?: string | null;
  topN?: number | "all";
}

function WrappedParetoTick({ x = 0, y = 0, payload }: { x?: number | string; y?: number | string; payload?: { value?: string } }) {
  const lines = wrapLabel(String(payload?.value ?? ""), 12, 2);
  return (
    <g transform={`translate(${Number(x)},${Number(y)})`}>
      <text textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">
        {lines.map((line, index) => (
          <tspan key={`${line}-${index}`} x={0} dy={index === 0 ? 12 : 12}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

export function ParetoChartCard({ title, rows, warning, topN = 10 }: ParetoChartCardProps) {
  const sortedRows = [...rows].sort((a, b) => b.absolute - a.absolute);
  const displayRows = groupTopNWithOther(
    sortedRows.map((row) => ({ ...row, name: row.category, fullName: row.category, value: row.absolute })),
    topN,
  );
  const total = displayRows.reduce((sum, row) => sum + row.value, 0);
  const data = displayRows
    .sort((a, b) => b.value - a.value)
    .reduce<Array<FrequencyRow & { name: string; fullName: string; cumulative: number }>>((acc, row) => {
      const percentage = total ? (row.value / total) * 100 : 0;
      const cumulative = (acc.at(-1)?.cumulative ?? 0) + percentage;
      acc.push({
        category: row.name,
        absolute: row.value,
        relative: total ? row.value / total : 0,
        percentage,
        cumulativeAbsolute: (acc.at(-1)?.cumulativeAbsolute ?? 0) + row.value,
        cumulativeRelative: cumulative / 100,
        cumulativePercentage: cumulative,
        name: formatAxisLabel(row.name),
        fullName: row.fullName ?? row.name,
        cumulative,
      });
      return acc;
    }, []);

  return (
    <ChartCard title={title} description="Frecuencia ordenada con porcentaje acumulado." warning={warning} minHeight={340}>
      <ResponsiveChart>
        <ComposedChart data={data} margin={{ top: 8, right: 18, left: -10, bottom: 52 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis dataKey="name" interval={0} height={66} tick={(props) => <WrappedParetoTick {...props} />} />
          <YAxis yAxisId="left" allowDecimals={false} tick={{ fontSize: 12 }} />
          <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 12 }} />
          <Tooltip
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName ?? ""}
            formatter={(value, name) => [`${Number(value).toFixed(name === "cumulative" ? 1 : 0)}${name === "cumulative" ? "%" : ""}`, name === "cumulative" ? "Acumulado" : "Frecuencia"]}
          />
          <Bar yAxisId="left" dataKey="absolute" fill="var(--chart-2)" radius={[10, 10, 0, 0]} />
          <Line yAxisId="right" type="monotone" dataKey="cumulative" stroke="var(--accent)" strokeWidth={3} dot={{ r: 3, fill: "var(--accent)" }} />
        </ComposedChart>
      </ResponsiveChart>
    </ChartCard>
  );
}
