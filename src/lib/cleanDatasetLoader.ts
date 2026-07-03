import type { DataScope, DeveloperResponse, ReferenceProbabilityRow } from "../types/developer";
import { CLEAN_JSON_FILE, RAW_COLUMNS, normalizeText } from "./developerVariables";
import { parseNumber, parseYearsCodePro } from "./developerNormalization";
import { buildProbabilityRow, type RawProbabilityInput } from "./probability";
import { finiteNumbers, quantile } from "./stats";

type CleanJsonRow = Record<string, unknown>;

export interface CleanDatasetLoadResult {
  rows: DeveloperResponse[];
  warnings: string[];
  sourceName: string;
  loadedAt: string;
}

const REQUIRED_CLEAN_COLUMNS = [
  RAW_COLUMNS.responseId,
  RAW_COLUMNS.country,
  RAW_COLUMNS.remoteWork,
  RAW_COLUMNS.devType,
  RAW_COLUMNS.industry,
  RAW_COLUMNS.aiSelect,
  RAW_COLUMNS.yearsCodePro,
  RAW_COLUMNS.yearsCodeProNum,
  RAW_COLUMNS.convertedCompYearly,
  RAW_COLUMNS.convertedCompYearlyP99,
  RAW_COLUMNS.jobSat,
  RAW_COLUMNS.age,
];

function fileNameFromUrl(fileUrl: string): string {
  try {
    const url = new URL(fileUrl, window.location.origin);
    return decodeURIComponent(url.pathname.split("/").pop() ?? "stackoverflow_clean.json");
  } catch {
    return fileUrl.split("/").pop() ?? "stackoverflow_clean.json";
  }
}

function cleanCategory(value: unknown): string {
  return normalizeText(value) || "Sin dato";
}

function validPositiveNumber(value: unknown): number | null {
  const parsed = parseNumber(value);
  return parsed !== null && parsed > 0 ? parsed : null;
}

function validJobSat(value: unknown): number | null {
  const parsed = parseNumber(value);
  return parsed !== null && parsed >= 0 && parsed <= 10 ? parsed : null;
}

function validExperience(value: unknown, fallback: unknown): number | null {
  const parsed = parseNumber(value) ?? parseYearsCodePro(fallback);
  return parsed !== null && parsed >= 0 && parsed <= 60 ? parsed : null;
}

function validateColumns(row: CleanJsonRow) {
  const available = new Set(Object.keys(row));
  const missing = REQUIRED_CLEAN_COLUMNS.filter((column) => !available.has(column));
  if (missing.length) {
    throw new Error(`El dataset limpio no contiene las columnas requeridas: ${missing.join(", ")}.`);
  }
}

export function normalizeCleanDatasetRow(row: CleanJsonRow, index: number): DeveloperResponse {
  const warnings: string[] = [];
  const rowNumber = index + 2;
  const yearsCodePro = normalizeText(row[RAW_COLUMNS.yearsCodePro]);
  const salary = validPositiveNumber(row[RAW_COLUMNS.convertedCompYearly]);
  const salaryP99 = validPositiveNumber(row[RAW_COLUMNS.convertedCompYearlyP99]);
  const jobSat = validJobSat(row[RAW_COLUMNS.jobSat]);
  const yearsCodeProNum = validExperience(row[RAW_COLUMNS.yearsCodeProNum], yearsCodePro);

  if (row[RAW_COLUMNS.convertedCompYearly] !== null && row[RAW_COLUMNS.convertedCompYearly] !== undefined && salary === null) {
    warnings.push(`Fila ${rowNumber}: salario inválido excluido de cálculos salariales.`);
  }
  if (row[RAW_COLUMNS.convertedCompYearlyP99] !== null && row[RAW_COLUMNS.convertedCompYearlyP99] !== undefined && salaryP99 === null) {
    warnings.push(`Fila ${rowNumber}: salario P99 inválido excluido de cálculos principales.`);
  }
  if (salary !== null && salaryP99 !== null && salaryP99 > salary) {
    warnings.push(`Fila ${rowNumber}: ConvertedCompYearlyP99 es mayor que ConvertedCompYearly.`);
  }
  if (row[RAW_COLUMNS.jobSat] !== null && row[RAW_COLUMNS.jobSat] !== undefined && jobSat === null) {
    warnings.push(`Fila ${rowNumber}: JobSat fuera de rango excluido de cálculos.`);
  }
  if (row[RAW_COLUMNS.yearsCodeProNum] !== null && row[RAW_COLUMNS.yearsCodeProNum] !== undefined && yearsCodeProNum === null) {
    warnings.push(`Fila ${rowNumber}: YearsCodeProNum inválido excluido de cálculos.`);
  }

  return {
    responseId: normalizeText(row[RAW_COLUMNS.responseId]) || String(index + 1),
    country: cleanCategory(row[RAW_COLUMNS.country]),
    remoteWork: cleanCategory(row[RAW_COLUMNS.remoteWork]),
    devType: cleanCategory(row[RAW_COLUMNS.devType]),
    industry: cleanCategory(row[RAW_COLUMNS.industry]),
    aiSelect: cleanCategory(row[RAW_COLUMNS.aiSelect]),
    yearsCodePro,
    yearsCodeProNum,
    convertedCompYearly: salary,
    convertedCompYearlyP99: salaryP99,
    jobSat,
    age: cleanCategory(row[RAW_COLUMNS.age]),
    warnings,
  };
}

export function parseCleanDataset(rawRows: unknown, sourceName = "stackoverflow_clean.json"): CleanDatasetLoadResult {
  if (!Array.isArray(rawRows)) {
    throw new Error("El dataset limpio debe ser un arreglo JSON de filas.");
  }
  if (!rawRows.length) {
    throw new Error("El dataset limpio no contiene filas.");
  }

  validateColumns(rawRows[0] as CleanJsonRow);
  const rows = rawRows.map((row, index) => normalizeCleanDatasetRow(row as CleanJsonRow, index));
  return {
    rows,
    warnings: rows.flatMap((row) => row.warnings),
    sourceName,
    loadedAt: new Date().toISOString(),
  };
}

export async function loadCleanDatasetFromUrl(fileUrl = CLEAN_JSON_FILE): Promise<CleanDatasetLoadResult> {
  const response = await fetch(encodeURI(fileUrl));
  if (!response.ok) throw new Error(`No se pudo cargar el dataset limpio desde ${fileUrl}.`);
  const rawRows = await response.json();
  return parseCleanDataset(rawRows, fileNameFromUrl(fileUrl));
}

function responseSet(rows: DeveloperResponse[], predicate: (row: DeveloperResponse) => boolean): Set<string> {
  return new Set(rows.filter(predicate).map((row) => row.responseId));
}

function intersectionSize(left: Set<string>, right: Set<string>): number {
  let count = 0;
  left.forEach((value) => {
    if (right.has(value)) count += 1;
  });
  return count;
}

export function buildDatasetProbabilities(rows: DeveloperResponse[], scope: DataScope = "sample_500"): ReferenceProbabilityRow[] {
  const total = rows.length;
  const salaryQ3 = quantile(finiteNumbers(rows.map((row) => row.convertedCompYearlyP99)), 0.75);
  const setA = responseSet(rows, (row) => row.aiSelect === "Yes");
  const setB = responseSet(rows, (row) => row.remoteWork === "Remote");
  const setC = responseSet(rows, (row) => row.jobSat !== null && row.jobSat >= 8);
  const setD = responseSet(rows, (row) => salaryQ3 !== null && row.convertedCompYearlyP99 !== null && row.convertedCompYearlyP99 > salaryQ3);
  const setE = responseSet(rows, (row) => row.yearsCodeProNum !== null && row.yearsCodeProNum > 10);

  const definitions: Record<string, string> = {
    "P(A)": "A = usa herramientas de IA: AISelect = Yes.",
    "P(B)": "B = trabaja remoto: RemoteWork = Remote.",
    "P(C)": "C = satisfacción laboral alta: JobSat >= 8.",
    "P(D)": "D = salario limpio sobre Q3 de ConvertedCompYearlyP99.",
    "P(E)": "E = experiencia profesional mayor a 10 años.",
    "P(A ∩ B)": "Usa IA y trabaja remoto.",
    "P(C | A)": "Entre quienes usan IA, proporción con satisfacción laboral alta.",
    "P(C | B)": "Entre quienes trabajan remoto, proporción con satisfacción laboral alta.",
    "P(D | E)": "Entre quienes tienen más de 10 años de experiencia, proporción con salario limpio sobre Q3.",
    "P(A | B)": "Entre quienes trabajan remoto, proporción que usa IA.",
  };

  const formulas: Record<string, string> = {
    "P(A)": "n(A) / n",
    "P(B)": "n(B) / n",
    "P(C)": "n(C) / n",
    "P(D)": "n(D) / n",
    "P(A ∩ B)": "n(A ∩ B) / n",
    "P(A | B)": "n(A ∩ B) / n(B)",
    "P(D | E)": "n(D ∩ E) / n(E)",
    "P(C | A)": "n(C ∩ A) / n(A)",
    "P(C | B)": "n(C ∩ B) / n(B)",
  };

  const safeProbabilityRow = (input: RawProbabilityInput): ReferenceProbabilityRow => {
    if (!Number.isFinite(input.numerator) || !Number.isFinite(input.denominator) || input.denominator <= 0) {
      return {
        event: input.event,
        numerator: Number.isFinite(input.numerator) ? input.numerator : 0,
        denominator: Number.isFinite(input.denominator) ? input.denominator : 0,
        probability: 0,
        percentage: 0,
        formula: input.formula || "Probabilidad = Numerador / Denominador",
        definition: input.definition || "",
        excelProbability: input.excelProbability ?? null,
        recalculatedProbability: 0,
        recalculatedPercentage: 0,
        isValid: false,
        warning: "Denominador cero; no se puede calcular esta probabilidad condicional.",
        scope,
      };
    }

    return buildProbabilityRow(input, scope);
  };

  const row = (event: string, numerator: number, denominator: number) =>
    safeProbabilityRow({
      event,
      numerator,
      denominator,
      formula: formulas[event] || "Numerador / Denominador",
      definition: definitions[event],
    });

  return [
    row("P(A)", setA.size, total),
    row("P(B)", setB.size, total),
    row("P(C)", setC.size, total),
    row("P(D)", setD.size, total),
    row("P(A ∩ B)", intersectionSize(setA, setB), total),
    row("P(A | B)", intersectionSize(setA, setB), setB.size),
    row("P(D | E)", intersectionSize(setD, setE), setE.size),
    row("P(C | A)", intersectionSize(setC, setA), setA.size),
    row("P(C | B)", intersectionSize(setC, setB), setB.size),
  ];
}
