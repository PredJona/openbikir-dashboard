import type { DescriptiveMeasure, DescriptiveSummary, VariableDefinition } from "../types/developer";
import { buildFrequencyTable } from "./frequencies";

export function finiteNumbers(values: Array<number | null | undefined>): number[] {
  return values.filter((value): value is number => Number.isFinite(value));
}

export function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

export function mean(values: number[]): number | null {
  if (!values.length) return null;
  return sum(values) / values.length;
}

export function weightedMean(values: number[], weights?: number[]): number | null {
  if (!values.length) return null;
  if (!weights?.length) return mean(values);
  const weightSum = sum(weights);
  if (weightSum === 0) return null;
  return values.reduce((total, value, index) => total + value * (weights[index] ?? 0), 0) / weightSum;
}

export function geometricMean(values: number[]): number | null {
  const positives = values.filter((value) => value > 0);
  if (!positives.length || positives.length !== values.length) return null;
  return Math.exp(positives.reduce((total, value) => total + Math.log(value), 0) / positives.length);
}

export function harmonicMean(values: number[]): number | null {
  const positives = values.filter((value) => value > 0);
  if (!positives.length || positives.length !== values.length) return null;
  return positives.length / positives.reduce((total, value) => total + 1 / value, 0);
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

export function mode<T extends string | number>(values: T[]): T[] {
  const counts = new Map<T, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  const max = Math.max(0, ...counts.values());
  return [...counts.entries()].filter(([, count]) => count === max).map(([value]) => value);
}

export function quantile(values: number[], q: number): number | null {
  if (!values.length) return null;
  if (q < 0 || q > 1) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * q;
  const base = Math.floor(position);
  const rest = position - base;
  const next = sorted[base + 1];
  return next === undefined ? sorted[base] : sorted[base] + rest * (next - sorted[base]);
}

export function variance(values: number[], sample = true): number | null {
  if (values.length < (sample ? 2 : 1)) return null;
  const avg = mean(values);
  if (avg === null) return null;
  const divisor = sample ? values.length - 1 : values.length;
  return values.reduce((total, value) => total + (value - avg) ** 2, 0) / divisor;
}

export function standardDeviation(values: number[], sample = true): number | null {
  const value = variance(values, sample);
  return value === null ? null : Math.sqrt(value);
}

export function coefficientOfVariation(values: number[]): number | null {
  const avg = mean(values);
  const sd = standardDeviation(values);
  if (!avg || sd === null) return null;
  return sd / Math.abs(avg);
}

export function skewness(values: number[]): number | null {
  if (values.length < 3) return null;
  const avg = mean(values);
  const sd = standardDeviation(values, false);
  if (avg === null || !sd) return null;
  return values.reduce((total, value) => total + ((value - avg) / sd) ** 3, 0) / values.length;
}

export function kurtosis(values: number[]): number | null {
  if (values.length < 4) return null;
  const avg = mean(values);
  const sd = standardDeviation(values, false);
  if (avg === null || !sd) return null;
  return values.reduce((total, value) => total + ((value - avg) / sd) ** 4, 0) / values.length - 3;
}

export function gini(values: number[]): number | null {
  const sorted = values.filter((value) => value >= 0).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const total = sum(sorted);
  if (total === 0) return null;
  const weighted = sorted.reduce((acc, value, index) => acc + (index + 1) * value, 0);
  return (2 * weighted) / (sorted.length * total) - (sorted.length + 1) / sorted.length;
}

export function formatNumber(value: number | null, digits = 2): string {
  if (value === null || Number.isNaN(value)) return "No aplica";
  return new Intl.NumberFormat("es-PA", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
}

export function descriptiveSummary(values: number[]): DescriptiveSummary {
  const clean = finiteNumbers(values);
  const q1 = quantile(clean, 0.25);
  const q2 = quantile(clean, 0.5);
  const q3 = quantile(clean, 0.75);
  const iqr = q1 === null || q3 === null ? null : q3 - q1;
  const lowerFence = iqr === null || q1 === null ? null : q1 - 1.5 * iqr;
  const upperFence = iqr === null || q3 === null ? null : q3 + 1.5 * iqr;
  const modes = mode(clean);

  return {
    n: clean.length,
    mean: mean(clean),
    median: median(clean),
    mode: modes[0] ?? null,
    min: clean.length ? Math.min(...clean) : null,
    q1,
    q2,
    q3,
    p90: quantile(clean, 0.9),
    p99: quantile(clean, 0.99),
    max: clean.length ? Math.max(...clean) : null,
    range: clean.length ? Math.max(...clean) - Math.min(...clean) : null,
    variance: variance(clean),
    standardDeviation: standardDeviation(clean),
    coefficientOfVariation: coefficientOfVariation(clean),
    skewness: skewness(clean),
    kurtosis: kurtosis(clean),
    iqr,
    lowerFence,
    upperFence,
    outlierCount:
      lowerFence === null || upperFence === null ? 0 : clean.filter((value) => value < lowerFence || value > upperFence).length,
    gini: gini(clean),
  };
}

function makeMeasure(name: string, value: string, formula: string, interpretation: string, applies = true): DescriptiveMeasure {
  return { name, value, formula, interpretation, applies };
}

export function buildDescriptiveMeasures(
  variable: VariableDefinition,
  labels: string[],
  numericValues: number[],
): DescriptiveMeasure[] {
  const frequencies = buildFrequencyTable(labels, variable.order);
  const modal = frequencies[0];
  const summary = descriptiveSummary(numericValues);
  const measures: DescriptiveMeasure[] = [
    makeMeasure(
      "Moda",
      modal ? modal.category : "No aplica",
      "Categoría con mayor frecuencia absoluta.",
      modal ? `${modal.category} concentra ${modal.absolute} respuestas (${formatNumber(modal.percentage, 1)}%).` : "No hay datos suficientes.",
      Boolean(modal),
    ),
  ];

  if (variable.kind === "nominal") {
    measures.push(
      makeMeasure("Media", "No aplica", "La media requiere escala numérica.", "Variable nominal: se reportan frecuencias y moda.", false),
      makeMeasure("Desviación estándar", "No aplica", "Requiere distancia numérica entre valores.", "No se calcula para categorías nominales.", false),
    );
    return measures;
  }

  measures.push(
    makeMeasure(
      "Mediana",
      formatNumber(summary.median),
      "Valor central de los datos ordenados.",
      "Resume el punto medio de la distribución codificada.",
      numericValues.length > 0,
    ),
    makeMeasure(
      "Cuartiles",
      `Q1 ${formatNumber(summary.q1)} | Q2 ${formatNumber(summary.q2)} | Q3 ${formatNumber(summary.q3)}`,
      "Posiciones 25%, 50% y 75%.",
      "Ayudan a ver concentración y dispersión central.",
      numericValues.length > 0,
    ),
    makeMeasure(
      "Percentil 90",
      formatNumber(summary.p90),
      "Valor bajo el cual cae el 90% de observaciones.",
      "Referencia de la cola alta de la variable.",
      numericValues.length > 0,
    ),
    makeMeasure(
      "Percentil 99",
      formatNumber(summary.p99),
      "Valor bajo el cual cae el 99% de observaciones.",
      "Referencia extrema superior; sensible al tamaño muestral.",
      numericValues.length > 0,
    ),
  );

  if (variable.kind === "ordinal") {
    measures.push(
      makeMeasure(
        "Media ordinal",
        formatNumber(summary.mean),
        "Promedio de marcas de clase o codificación ordinal.",
        "Se interpreta como aproximación, no como medición exacta.",
        numericValues.length > 0,
      ),
      makeMeasure(
        "Advertencia ordinal",
        "Codificación aproximada",
        "Las categorías ordenadas se representan con marcas numéricas.",
        "Las conclusiones deben explicar que la escala original es categórica ordenada.",
      ),
    );
  } else {
    measures.push(
      makeMeasure("Media aritmética", formatNumber(summary.mean), "Σx / n.", "Promedio estimado de la variable.", numericValues.length > 0),
      makeMeasure("Media ponderada", formatNumber(weightedMean(numericValues)), "Σ(xw) / Σw.", "Sin pesos externos, coincide con la media simple.", numericValues.length > 0),
      makeMeasure("Media geométrica", formatNumber(geometricMean(numericValues)), "Raíz n-ésima del producto.", "Adecuada para valores positivos.", numericValues.every((value) => value > 0)),
      makeMeasure("Media armónica", formatNumber(harmonicMean(numericValues)), "n / Σ(1/x).", "Útil para razones cuando todos los valores son positivos.", numericValues.every((value) => value > 0)),
    );
  }

  measures.push(
    makeMeasure("Rango", formatNumber(summary.range), "Máximo - mínimo.", "Amplitud total observada.", numericValues.length > 0),
    makeMeasure("IQR", formatNumber(summary.iqr), "Q3 - Q1.", "Amplitud del 50% central de observaciones.", numericValues.length > 0),
    makeMeasure("Outliers 1.5 IQR", String(summary.outlierCount), "Valores fuera de [Q1 - 1.5*IQR, Q3 + 1.5*IQR].", "Conteo exploratorio de valores atípicos.", numericValues.length > 0),
    makeMeasure("Varianza", formatNumber(summary.variance), "Σ(x - media)² / (n - 1).", "Mide dispersión muestral.", numericValues.length > 1),
    makeMeasure("Desviación estándar", formatNumber(summary.standardDeviation), "Raíz cuadrada de la varianza.", "Dispersión típica alrededor de la media.", numericValues.length > 1),
    makeMeasure("Coeficiente de variación", `${formatNumber((summary.coefficientOfVariation ?? 0) * 100, 1)}%`, "s / media.", "Compara dispersión relativa.", numericValues.length > 1),
    makeMeasure("Sesgo", formatNumber(summary.skewness), "Momento estandarizado de orden 3.", "Indica asimetría aproximada.", numericValues.length > 2),
    makeMeasure("Curtosis", formatNumber(summary.kurtosis), "Momento estandarizado de orden 4 menos 3.", "Indica concentración de colas de forma exploratoria.", numericValues.length > 3),
    makeMeasure("Coeficiente de Gini", formatNumber(summary.gini), "Diferencia relativa acumulada.", "Se usa aquí solo como indicador exploratorio de desigualdad.", numericValues.length > 1),
  );

  return measures;
}
