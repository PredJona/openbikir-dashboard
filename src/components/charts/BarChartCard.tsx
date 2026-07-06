import { Bar, BarChart, CartesianGrid, Cell, Tooltip, XAxis, YAxis } from "recharts";
import type { ReactNode } from "react";
import { ChartCard } from "./ChartCard";
import { ResponsiveChart } from "./ResponsiveChart";
import {
  CHART_COLORS,
  formatAxisLabel,
  getChartLayoutByCardinality,
  groupTopNWithOther,
  truncateLabel,
  wrapLabel,
  type ChartDisplayRow,
} from "../../lib/chartHelpers";

interface BarChartCardProps {
  title: string;
  data: Array<ChartDisplayRow>;
  description?: string;
  badge?: string;
  footer?: ReactNode;
  warning?: string | null;
  multiColor?: boolean;
  orientation?: "auto" | "vertical" | "horizontal";
  topN?: number | "all";
  showPercent?: boolean;
  valueFormatter?: (value: number) => string;
  minHeight?: number;
}

interface WrappedAxisTickProps {
  x?: number | string;
  y?: number | string;
  payload?: { value?: string };
  maxCharsPerLine: number;
  maxLines: number;
}

function WrappedAxisTick({ x = 0, y = 0, payload, maxCharsPerLine, maxLines }: WrappedAxisTickProps) {
  const lines = wrapLabel(String(payload?.value ?? ""), maxCharsPerLine, maxLines);
  return (
    <g transform={`translate(${Number(x)},${Number(y)})`}>
      <text textAnchor="middle" fill="currentColor" className="fill-slate-500 text-[10px] dark:fill-slate-400">
        {lines.map((line, index) => (
          <tspan key={`${line}-${index}`} x={0} dy={index === 0 ? 12 : 12}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

function defaultValueFormatter(value: number): string {
  return new Intl.NumberFormat("es-PA", { maximumFractionDigits: 1 }).format(value);
}

export function BarChartCard({
  title,
  data,
  description,
  badge,
  footer,
  warning,
  multiColor = false,
  orientation = "auto",
  topN,
  showPercent = true,
  valueFormatter = defaultValueFormatter,
  minHeight,
}: BarChartCardProps) {
  const layout = getChartLayoutByCardinality(data.map((row) => row.name));
  const resolvedOrientation = orientation === "auto" ? layout.orientation : orientation;
  const grouped = groupTopNWithOther(
    data.map((row, index) => ({
      ...row,
      fullName: row.fullName ?? row.name,
      color: row.color ?? CHART_COLORS[index % CHART_COLORS.length],
    })),
    topN ?? layout.topN,
  );
  const displayData = grouped.map((row, index) => ({
    ...row,
    axisName: resolvedOrientation === "horizontal" ? truncateLabel(row.name, 28) : formatAxisLabel(row.name),
    color: row.color ?? CHART_COLORS[index % CHART_COLORS.length],
  }));
  const chartHeight = minHeight ?? (resolvedOrientation === "horizontal" ? Math.max(320, displayData.length * 42 + 92) : layout.minHeight);

  return (
    <ChartCard title={title} description={description} badge={badge} footer={footer} warning={warning} minHeight={chartHeight}>
      <ResponsiveChart>
        {resolvedOrientation === "horizontal" ? (
          <BarChart data={displayData} layout="vertical" margin={{ top: 8, right: 18, left: 12, bottom: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
            <YAxis dataKey="axisName" type="category" width={layout.yAxisWidth} tick={{ fontSize: 11 }} />
            <Tooltip
              labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName ?? ""}
              formatter={(value, _name, item) => {
                const row = item.payload as ChartDisplayRow;
                const pct = showPercent && row.percentage !== undefined ? ` (${row.percentage.toFixed(1)}%)` : "";
                return [`${valueFormatter(Number(value))}${pct}`, "Valor"];
              }}
            />
            <Bar dataKey="value" fill="var(--accent)" radius={[0, 10, 10, 0]}>
              {multiColor
                ? displayData.map((entry, index) => <Cell key={`${entry.name}-${index}`} fill={entry.color ?? CHART_COLORS[index % CHART_COLORS.length]} />)
                : null}
            </Bar>
          </BarChart>
        ) : (
          <BarChart data={displayData} margin={{ top: 8, right: 16, left: -8, bottom: 46 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
            <XAxis
              dataKey="axisName"
              interval={0}
              height={62}
              tick={(props) => (
                <WrappedAxisTick {...props} maxCharsPerLine={layout.tickMaxChars} maxLines={layout.tickMaxLines} />
              )}
            />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip
              labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName ?? ""}
              formatter={(value, _name, item) => {
                const row = item.payload as ChartDisplayRow;
                const pct = showPercent && row.percentage !== undefined ? ` (${row.percentage.toFixed(1)}%)` : "";
                return [`${valueFormatter(Number(value))}${pct}`, "Valor"];
              }}
            />
            <Bar dataKey="value" fill="var(--accent)" radius={[10, 10, 0, 0]}>
              {multiColor
                ? displayData.map((entry, index) => <Cell key={`${entry.name}-${index}`} fill={entry.color ?? CHART_COLORS[index % CHART_COLORS.length]} />)
                : null}
            </Bar>
          </BarChart>
        )}
      </ResponsiveChart>
    </ChartCard>
  );
}
