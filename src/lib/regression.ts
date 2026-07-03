import type { RegressionPoint, RegressionResult } from "../types/developer";
import { kurtosis, mean, skewness, variance } from "./stats";

export function pearsonCorrelation(points: RegressionPoint[]): number {
  if (points.length < 2) return 0;
  const avgX = mean(points.map((point) => point.x)) ?? 0;
  const avgY = mean(points.map((point) => point.y)) ?? 0;
  const numerator = points.reduce((total, point) => total + (point.x - avgX) * (point.y - avgY), 0);
  const denominatorX = points.reduce((total, point) => total + (point.x - avgX) ** 2, 0);
  const denominatorY = points.reduce((total, point) => total + (point.y - avgY) ** 2, 0);
  const denominator = Math.sqrt(denominatorX * denominatorY);
  return denominator === 0 ? 0 : numerator / denominator;
}

export function linearRegression(points: RegressionPoint[]): RegressionResult {
  if (points.length < 2) {
    throw new Error("Se necesitan al menos dos puntos para calcular regresión.");
  }

  const avgX = mean(points.map((point) => point.x)) ?? 0;
  const avgY = mean(points.map((point) => point.y)) ?? 0;
  const numerator = points.reduce((total, point) => total + (point.x - avgX) * (point.y - avgY), 0);
  const denominator = points.reduce((total, point) => total + (point.x - avgX) ** 2, 0);
  const slope = denominator === 0 ? 0 : numerator / denominator;
  const intercept = avgY - slope * avgX;
  const pearson = pearsonCorrelation(points);
  const rSquared = pearson ** 2;

  const xs = points.map((point) => point.x);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const predict = (x: number) => slope * x + intercept;
  const residuals = points.map((point, index) => ({
    index: index + 1,
    fitted: predict(point.x),
    residual: point.y - predict(point.x),
  }));
  const residualValues = residuals.map((item) => item.residual);
  const residualVariance = variance(residualValues);
  const fittedVariance = variance(residuals.map((item) => item.fitted));

  return {
    slope,
    intercept,
    pearson,
    rSquared,
    equation: `y = ${slope.toFixed(3)}x ${intercept >= 0 ? "+" : "-"} ${Math.abs(intercept).toFixed(3)}`,
    strength: correlationStrength(pearson),
    conclusion: buildConclusion(slope, pearson, rSquared, points.length),
    points,
    line: [
      { x: minX, y: predict(minX), label: "Inicio" },
      { x: maxX, y: predict(maxX), label: "Fin" },
    ],
    diagnostics: {
      residuals,
      residualSkewness: skewness(residualValues),
      residualKurtosis: kurtosis(residualValues),
      durbinWatson: durbinWatson(residualValues),
      normalityNote: normalityNote(skewness(residualValues), kurtosis(residualValues)),
      homoscedasticityNote:
        residualVariance !== null && fittedVariance !== null
          ? "La dispersión debe revisarse visualmente en residuos vs ajustados; la muestra es reducida."
          : "No hay suficientes residuos para evaluar homocedasticidad.",
    },
    sampleSize: points.length,
  };
}

export function tryLinearRegression(points: RegressionPoint[]): RegressionResult | null {
  return points.length >= 2 ? linearRegression(points) : null;
}

export function correlationStrength(value: number): string {
  const abs = Math.abs(value);
  if (abs < 0.2) return "muy débil";
  if (abs < 0.4) return "débil";
  if (abs < 0.6) return "moderada";
  if (abs < 0.8) return "fuerte";
  return "muy fuerte";
}

export function durbinWatson(residuals: number[]): number | null {
  if (residuals.length < 2) return null;
  const numerator = residuals.slice(1).reduce((total, residual, index) => total + (residual - residuals[index]) ** 2, 0);
  const denominator = residuals.reduce((total, residual) => total + residual ** 2, 0);
  return denominator === 0 ? null : numerator / denominator;
}

function normalityNote(skew: number | null, kurt: number | null): string {
  if (skew === null || kurt === null) return "No hay suficientes residuos para una lectura estable.";
  if (Math.abs(skew) < 1 && Math.abs(kurt) < 2) return "Los residuos parecen razonables de forma exploratoria.";
  return "Los residuos muestran asimetría o colas marcadas; interpretar con cautela.";
}

function buildConclusion(slope: number, pearson: number, rSquared: number, sampleSize: number): string {
  const direction = slope > 0 ? "positiva" : slope < 0 ? "negativa" : "plana";
  const caution = sampleSize < 50 ? " La muestra es reducida, por lo que la interpretación debe tomarse como exploratoria." : "";
  return `La relación estimada es ${direction} y ${correlationStrength(pearson)}. El modelo explica aproximadamente ${(rSquared * 100).toFixed(1)}% de la variación observada.${caution}`;
}
