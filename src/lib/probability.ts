import type { DataScope, ReferenceProbabilityRow } from "../types/developer";

export interface RawProbabilityInput {
  event: string;
  numerator: number;
  denominator: number;
  workbookProbability?: number | null;
  workbookPercentage?: number | null;
  formula?: string;
  definition?: string;
  excelProbability?: number | null;
}

export function probabilityType(event: string): "simple" | "joint" | "conditional" {
  if (event.includes("|")) return "conditional";
  if (event.includes("∩") || event.includes("&")) return "joint";
  return "simple";
}

export function calculateProbability(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    throw new Error("La probabilidad requiere numerador finito y denominador positivo.");
  }
  return numerator / denominator;
}

export function buildProbabilityRow(input: RawProbabilityInput, scope: DataScope = "validated_reference"): ReferenceProbabilityRow {
  const recalculatedProbability = calculateProbability(input.numerator, input.denominator);
  const recalculatedPercentage = recalculatedProbability * 100;
  const stored = input.workbookProbability ?? null;
  const storedMismatch = stored !== null && Math.abs(stored - recalculatedProbability) > 0.000001;
  const validRange = recalculatedProbability >= 0 && recalculatedProbability <= 1;
  const excelProbability = input.excelProbability ?? null;
  const excelInvalid = excelProbability !== null && (excelProbability < 0 || excelProbability > 1);

  return {
    event: input.event,
    numerator: input.numerator,
    denominator: input.denominator,
    probability: input.workbookProbability ?? recalculatedProbability,
    percentage: input.workbookPercentage ?? recalculatedPercentage,
    formula: input.formula || "Probabilidad = Numerador / Denominador",
    definition: input.definition || "",
    excelProbability,
    recalculatedProbability,
    recalculatedPercentage,
    isValid: validRange,
    warning: !validRange
      ? "Probabilidad fuera del rango [0,1]."
      : excelInvalid
        ? "La columna Probabilidad Excel está fuera del rango [0,1] y fue ignorada."
        : storedMismatch
          ? "La probabilidad almacenada no coincide con numerador / denominador."
          : null,
    scope,
  };
}

export function probabilityExplanation(row: ReferenceProbabilityRow): string {
  const type = probabilityType(row.event);
  const label =
    type === "conditional"
      ? "probabilidad condicional"
      : type === "joint"
        ? "probabilidad conjunta"
        : "probabilidad simple";
  return `${row.event} es una ${label}: ${row.numerator} / ${row.denominator} = ${(row.recalculatedProbability * 100).toFixed(2)}%.`;
}
