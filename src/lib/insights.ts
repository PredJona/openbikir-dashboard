import type {
  DeveloperResponse,
  FrequencyRow,
  OfficialWorkbookData,
  ReferenceProbabilityRow,
  RegressionResult,
  WorkbookSummary,
} from "../types/developer";
import { mean } from "./stats";

export function dashboardInsight(summary: WorkbookSummary): string {
  return `La app usa ${summary.officialTotalResponses.toLocaleString("es-PA")} respuestas limpias como fuente principal. La muestra de ${summary.sampleResponses} registros queda como referencia histórica para validar contra el Excel anterior.`;
}

export function dataQualityInsight(rows: DeveloperResponse[]): string {
  const salaryN = rows.filter((row) => row.convertedCompYearlyP99 !== null).length;
  const jobSatN = rows.filter((row) => row.jobSat !== null).length;
  const expN = rows.filter((row) => row.yearsCodeProNum !== null).length;
  return `En el dataset limpio hay ${expN.toLocaleString("es-PA")} experiencias válidas, ${salaryN.toLocaleString("es-PA")} salarios <= P99 y ${jobSatN.toLocaleString("es-PA")} valores de satisfacción. Los faltantes se conservan en la tabla, pero se excluyen del cálculo específico donde falten.`;
}

export function frequencySummary(rows: FrequencyRow[]): string {
  const total = rows.reduce((count, row) => count + row.absolute, 0);
  const top = [...rows].sort((a, b) => b.absolute - a.absolute)[0];
  if (!top || total === 0) return "No hay registros válidos para esta variable.";
  return `${top.category} concentra ${top.absolute} de ${total} registros (${top.percentage.toFixed(1)}%). Esta lectura es descriptiva, no causal.`;
}

export function salaryInsight(official: OfficialWorkbookData): string {
  const remote = official.salaryGroups.find((section) => section.variable === "RemoteWork");
  const top = remote?.rows[0];
  if (!top) return "No hay referencia salarial histórica disponible.";
  return `En la referencia histórica del Excel, ${top.category} muestra la mediana salarial más alta dentro de modalidad laboral (${(top.median ?? 0).toLocaleString("es-PA", { maximumFractionDigits: 0 })} USD). Esto describe asociación observada, no efecto causal.`;
}

export function probabilityInsight(rows: ReferenceProbabilityRow[]): string {
  const invalidExcel = rows.filter((row) => row.warning?.includes("Probabilidad Excel")).length;
  return `Las probabilidades se recalculan como numerador / denominador. ${invalidExcel} filas ignoran la columna Probabilidad Excel porque está fuera del rango válido [0,1].`;
}

export function regressionSummary(result: RegressionResult | null): string {
  if (!result) return "No hay suficientes pares salario-experiencia en el dataset limpio para recalcular un modelo lineal.";
  return `${result.equation}. Correlación ${result.strength} (r = ${result.pearson.toFixed(3)}, R² = ${result.rSquared.toFixed(3)}, n = ${result.sampleSize}).`;
}

export function sampleSalaryMean(rows: DeveloperResponse[]): number | null {
  return mean(rows.map((row) => row.convertedCompYearlyP99).filter((value): value is number => Number.isFinite(value)));
}
