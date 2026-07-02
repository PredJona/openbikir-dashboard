import type { DeveloperResponse } from "../types/developer";
import { RAW_COLUMNS, normalizeKey, normalizeText } from "./developerVariables";

type RawRow = Record<string, unknown>;
type RawField = keyof typeof RAW_COLUMNS;

const REQUIRED_FIELDS = (Object.keys(RAW_COLUMNS) as RawField[]).filter((field) => field !== "convertedCompYearlyP99");

const FIELD_ALIASES: Partial<Record<RawField, string[]>> = {
  responseId: ["Response ID", "Id", "ID"],
  remoteWork: ["Remote Work", "Modalidad laboral"],
  devType: ["DeveloperType", "Developer Type"],
  aiSelect: ["AI Select", "Uso IA", "Adopción IA"],
  yearsCodePro: ["Years Code Pro", "Años experiencia"],
  yearsCodeProNum: ["Years Code Pro Num", "Experiencia"],
  convertedCompYearly: ["Converted Comp Yearly", "Salary", "Salario"],
  convertedCompYearlyP99: ["Converted Comp Yearly P99", "Salary P99", "Salario P99"],
  jobSat: ["Job Sat", "Job Satisfaction", "Satisfacción"],
};

export function resolveSampleColumns(headers: string[]): Record<RawField, string> {
  const byKey = new Map(headers.map((header) => [normalizeKey(header), header]));
  const resolved = {} as Record<RawField, string>;

  REQUIRED_FIELDS.forEach((field) => {
    const aliases = [RAW_COLUMNS[field], ...(FIELD_ALIASES[field] ?? [])];
    const match = aliases.map((alias) => byKey.get(normalizeKey(alias))).find(Boolean);
    if (match) resolved[field] = match;
  });

  return resolved;
}

export function missingSampleColumns(columns: Partial<Record<RawField, string>>): string[] {
  return REQUIRED_FIELDS.filter((field) => !columns[field]).map((field) => RAW_COLUMNS[field]);
}

export function parseNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const text = normalizeText(value).replace(/,/g, "");
  if (!text) return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseYearsCodePro(value: unknown): number | null {
  const text = normalizeText(value);
  if (!text) return null;
  const key = normalizeKey(text);
  if (key === "less than 1 year") return 0.5;
  if (key === "more than 50 years") return 51;
  return parseNumber(text);
}

function get(row: RawRow, columns: Record<RawField, string>, field: RawField): string {
  return normalizeText(row[columns[field]]);
}

function validSalary(value: unknown, warnings: string[], rowNumber: number): number | null {
  const parsed = parseNumber(value);
  if (parsed === null) return null;
  if (parsed > 0) return parsed;
  warnings.push(`Fila ${rowNumber}: salario inválido "${normalizeText(value)}"; se excluye de cálculos salariales.`);
  return null;
}

function validJobSat(value: unknown, warnings: string[], rowNumber: number): number | null {
  const parsed = parseNumber(value);
  if (parsed === null) return null;
  if (parsed >= 0 && parsed <= 10) return parsed;
  warnings.push(`Fila ${rowNumber}: JobSat fuera de rango "${normalizeText(value)}"; se excluye de cálculos numéricos.`);
  return null;
}

function validExperience(value: unknown, fallback: unknown, warnings: string[], rowNumber: number): number | null {
  const parsed = parseNumber(value) ?? parseYearsCodePro(fallback);
  if (parsed === null) return null;
  if (parsed >= 0 && parsed <= 60) return parsed;
  warnings.push(`Fila ${rowNumber}: YearsCodePro inválido "${normalizeText(value || fallback)}"; se excluye de cálculos numéricos.`);
  return null;
}

export function normalizeDeveloperRow(row: RawRow, columns: Record<RawField, string>, index: number): DeveloperResponse {
  const warnings: string[] = [];
  const rowNumber = index + 2;
  const yearsCodePro = get(row, columns, "yearsCodePro");
  const salary = validSalary(row[columns.convertedCompYearly], warnings, rowNumber);
  const salaryP99 = columns.convertedCompYearlyP99
    ? validSalary(row[columns.convertedCompYearlyP99], warnings, rowNumber)
    : salary;

  return {
    responseId: get(row, columns, "responseId") || String(index + 1),
    country: get(row, columns, "country") || "Sin dato",
    remoteWork: get(row, columns, "remoteWork") || "Sin dato",
    devType: get(row, columns, "devType") || "Sin dato",
    industry: get(row, columns, "industry") || "Sin dato",
    aiSelect: get(row, columns, "aiSelect") || "Sin dato",
    yearsCodePro,
    yearsCodeProNum: validExperience(row[columns.yearsCodeProNum], yearsCodePro, warnings, rowNumber),
    convertedCompYearly: salary,
    convertedCompYearlyP99: salaryP99,
    jobSat: validJobSat(row[columns.jobSat], warnings, rowNumber),
    age: get(row, columns, "age") || "Sin dato",
    warnings,
  };
}
