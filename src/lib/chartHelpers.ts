import type { ChartType, DeveloperResponse, DeveloperVariableId, RegressionPoint, VariableDefinition } from "../types/developer";
import { buildFrequencyTable } from "./frequencies";

export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
];

export interface ChartLayoutDecision {
  orientation: "vertical" | "horizontal";
  topN: number | "all";
  tickMaxChars: number;
  tickMaxLines: number;
  minHeight: number;
  yAxisWidth: number;
}

export interface ChartDisplayRow {
  name: string;
  value: number;
  percentage?: number;
  color?: string;
  fullName?: string;
}

export function truncateLabel(label: string, maxLength = 18): string {
  const normalized = String(label ?? "").replace(/\s+/g, " ").trim();
  if (maxLength <= 3 || normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 3).trimEnd()}...`;
}

export function wrapLabel(label: string, maxCharsPerLine = 12, maxLines = 2): string[] {
  const words = String(label ?? "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  if (!words.length) return [""];

  const lines: string[] = [];
  let current = "";

  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxCharsPerLine) {
      current = next;
      return;
    }
    if (current) lines.push(current);
    current = word.length > maxCharsPerLine ? truncateLabel(word, maxCharsPerLine) : word;
  });

  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;

  const visible = lines.slice(0, maxLines);
  visible[maxLines - 1] = truncateLabel(`${visible[maxLines - 1]} ${lines[maxLines] ?? ""}`, maxCharsPerLine);
  return visible;
}

export function formatAxisLabel(label: string): string {
  return truncateLabel(String(label ?? "").replace(/\s+/g, " ").trim(), 18);
}

export function getChartLayoutByCardinality(categories: string[]): ChartLayoutDecision {
  const clean = categories.map((item) => String(item ?? "").trim()).filter(Boolean);
  const longest = clean.reduce((max, item) => Math.max(max, item.length), 0);
  const hasLongLabels = longest > 18;
  const hasManyCategories = clean.length > 8;
  const orientation = hasLongLabels || hasManyCategories ? "horizontal" : "vertical";
  const topN = clean.length > 10 ? 8 : "all";

  return {
    orientation,
    topN,
    tickMaxChars: orientation === "horizontal" ? 24 : 12,
    tickMaxLines: orientation === "horizontal" ? 2 : 2,
    minHeight: orientation === "horizontal" ? Math.max(320, Math.min(620, clean.length * 36 + 96)) : 320,
    yAxisWidth: orientation === "horizontal" ? Math.min(220, Math.max(116, longest * 6 + 28)) : 48,
  };
}

export function groupTopNWithOther<T extends ChartDisplayRow>(
  rows: T[],
  topN: number | "all" = "all",
  otherLabel = "Otros",
): Array<T | ChartDisplayRow> {
  if (topN === "all" || rows.length <= topN) return rows;
  const head = rows.slice(0, topN);
  const tail = rows.slice(topN);
  const otherValue = tail.reduce((total, row) => total + row.value, 0);
  const otherPercentage = tail.some((row) => row.percentage !== undefined)
    ? tail.reduce((total, row) => total + (row.percentage ?? 0), 0)
    : undefined;

  return [
    ...head,
    {
      name: otherLabel,
      fullName: tail.map((row) => row.fullName ?? row.name).join(", "),
      value: otherValue,
      percentage: otherPercentage,
      color: "var(--chart-7)",
    },
  ];
}

export function chartSuitability(variable: VariableDefinition, chartType: ChartType): string | null {
  if (variable.recommendedCharts.includes(chartType)) return null;
  if (variable.kind === "nominal") {
    return "Esta gráfica no es la más adecuada para una variable nominal. Se recomienda usar barras o circular.";
  }
  if (chartType === "scatter") return "El diagrama de dispersión requiere seleccionar dos variables numéricas.";
  return "Esta gráfica puede interpretarse solo como aproximación para categorías codificadas.";
}

export function categorySeries(rows: DeveloperResponse[], variable: VariableDefinition) {
  const values = rows.map((row) => String(row[variable.id] ?? ""));
  return buildFrequencyTable(values, variable.order).map((row, index) => ({
    ...row,
    name: row.category,
    value: row.absolute,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));
}

export function numericSeries(rows: DeveloperResponse[], variable: VariableDefinition) {
  const field = variable.valueField;
  if (!field) return [];
  return rows
    .map((row, index) => ({ value: row[field], label: `${variable.shortLabel} ${index + 1}` }))
    .filter((item): item is { value: number; label: string } => Number.isFinite(item.value));
}

export function histogramBins(values: number[], binCount = 5) {
  if (!values.length) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const size = max === min ? 1 : (max - min) / binCount;
  return Array.from({ length: binCount }, (_, index) => {
    const start = min + index * size;
    const end = index === binCount - 1 ? max : start + size;
    const count = values.filter((value) => (index === binCount - 1 ? value >= start && value <= end : value >= start && value < end)).length;
    return {
      name: `${start.toFixed(1)}-${end.toFixed(1)}`,
      value: count,
      start,
      end,
    };
  });
}

export function boxPlotSummary(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const pick = (q: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * q)))];
  return {
    min: sorted[0],
    q1: pick(0.25),
    median: pick(0.5),
    q3: pick(0.75),
    max: sorted[sorted.length - 1],
  };
}

export function regressionPoints(rows: DeveloperResponse[], xField: keyof DeveloperResponse, yField: keyof DeveloperResponse): RegressionPoint[] {
  return rows
    .map((row, index) => ({
      x: row[xField],
      y: row[yField],
      label: `R${index + 1}`,
    }))
    .filter((point): point is RegressionPoint => Number.isFinite(point.x) && Number.isFinite(point.y));
}
