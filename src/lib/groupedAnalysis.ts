import type { DeveloperNumericField, DeveloperResponse, OfficialGroupRow } from "../types/developer";
import { coefficientOfVariation, finiteNumbers, mean, median, quantile, standardDeviation } from "./stats";

export interface SampleGroupRow extends OfficialGroupRow {
  validN: number;
  missingN: number;
  coefficientOfVariation: number | null;
  caution: boolean;
}

export function groupedNumericSummaryByCategory(
  rows: DeveloperResponse[],
  getCategory: (row: DeveloperResponse) => string,
  valueField: DeveloperNumericField,
  minimumN = 1,
  cautionThreshold = 5,
): SampleGroupRow[] {
  const groups = new Map<string, DeveloperResponse[]>();
  rows.forEach((row) => {
    const key = getCategory(row).trim() || "Sin dato";
    groups.set(key, [...(groups.get(key) ?? []), row]);
  });

  return [...groups.entries()]
    .map(([category, groupRows]) => {
      const values = finiteNumbers(groupRows.map((row) => row[valueField]));
      return {
        category,
        n: groupRows.length,
        validN: values.length,
        missingN: groupRows.length - values.length,
        mean: mean(values),
        median: median(values),
        q1: quantile(values, 0.25),
        q3: quantile(values, 0.75),
        standardDeviation: standardDeviation(values),
        coefficientOfVariation: coefficientOfVariation(values),
        caution: values.length < cautionThreshold,
      };
    })
    .filter((row) => row.validN >= minimumN)
    .sort((a, b) => (b.median ?? 0) - (a.median ?? 0));
}

export function groupedNumericSummary(
  rows: DeveloperResponse[],
  groupField: keyof DeveloperResponse,
  valueField: DeveloperNumericField,
  minimumN = 1,
): SampleGroupRow[] {
  return groupedNumericSummaryByCategory(rows, (row) => String(row[groupField] ?? "Sin dato"), valueField, minimumN);
}

export function topGroups(rows: SampleGroupRow[], limit = 8): SampleGroupRow[] {
  return rows.slice(0, limit);
}
