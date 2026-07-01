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
