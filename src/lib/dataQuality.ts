import type { DeveloperResponse } from "../types/developer";

export interface DataQualityRow {
  variable: string;
  valid: number;
  missing: number;
}

function hasCategory(value: string): boolean {
  const cleaned = value.trim();
  return cleaned.length > 0 && cleaned !== "Sin dato";
}

function countValid(rows: DeveloperResponse[], predicate: (row: DeveloperResponse) => boolean): DataQualityRow["valid"] {
  return rows.filter(predicate).length;
}

export function buildDataQualityRows(rows: DeveloperResponse[]): DataQualityRow[] {
  const total = rows.length;
  const measures: Array<{ variable: string; valid: number }> = [
    { variable: "Salario", valid: countValid(rows, (row) => row.convertedCompYearlyP99 !== null) },
    { variable: "Satisfacción", valid: countValid(rows, (row) => row.jobSat !== null) },
    { variable: "Industria", valid: countValid(rows, (row) => hasCategory(row.industry)) },
    { variable: "Experiencia", valid: countValid(rows, (row) => row.yearsCodeProNum !== null) },
    { variable: "Modalidad laboral", valid: countValid(rows, (row) => hasCategory(row.remoteWork)) },
  ];

  return measures.map((row) => ({
    ...row,
    missing: total - row.valid,
  }));
}

