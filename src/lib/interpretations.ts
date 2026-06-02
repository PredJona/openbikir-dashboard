import type { FrequencyRow, RegressionResult, SurveyResponse } from "../types/survey";
import { mean } from "./stats";

export function dashboardInsight(rows: SurveyResponse[]): string {
  const sleepAvg = mean(rows.map((row) => row.sleepHoursValue).filter((value): value is number => Number.isFinite(value)));
  const studyAvg = mean(rows.map((row) => row.studyHoursValue).filter((value): value is number => Number.isFinite(value)));
  if (sleepAvg === null || studyAvg === null) return "Carga los datos para generar una lectura ejecutiva.";
  return `La muestra combina hábitos de descanso cercanos a ${sleepAvg.toFixed(1)} horas y estudio semanal estimado en ${studyAvg.toFixed(1)} horas. Las lecturas deben tomarse como exploratorias por el tamaño de la muestra.`;
}

export function frequencySummary(rows: FrequencyRow[]): string {
  const top = [...rows].sort((a, b) => b.absolute - a.absolute)[0];
  if (!top) return "No hay respuestas disponibles para esta variable.";
  return `${top.category} es la respuesta dominante con ${top.absolute} registros (${top.percentage.toFixed(1)}%).`;
}

export function regressionSummary(result: RegressionResult | null): string {
  if (!result) return "Selecciona un par de variables para generar el modelo.";
  return `${result.equation}. Correlación ${result.strength} (r = ${result.pearson.toFixed(3)}, R² = ${result.rSquared.toFixed(3)}).`;
}
