import type { FrequencyRow } from "../types/developer";

export function buildFrequencyTable(values: string[], preferredOrder?: string[]): FrequencyRow[] {
  const clean = values.map((value) => value.trim()).filter(Boolean);
  const total = clean.length;
  const counts = new Map<string, number>();
  clean.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));

  const orderIndex = new Map((preferredOrder ?? []).map((value, index) => [value, index]));
  const entries = [...counts.entries()].sort(([a, countA], [b, countB]) => {
    const orderA = orderIndex.get(a);
    const orderB = orderIndex.get(b);
    if (orderA !== undefined && orderB !== undefined) return orderA - orderB;
    if (orderA !== undefined) return -1;
    if (orderB !== undefined) return 1;
    return countB - countA || a.localeCompare(b, "es");
  });

  let cumulative = 0;
  return entries.map(([category, absolute]) => {
    cumulative += absolute;
    const relative = total ? absolute / total : 0;
    const cumulativeRelative = total ? cumulative / total : 0;
    return {
      category,
      absolute,
      relative,
      percentage: relative * 100,
      cumulativeAbsolute: cumulative,
      cumulativeRelative,
      cumulativePercentage: cumulativeRelative * 100,
    };
  });
}

export function dominantCategory(rows: FrequencyRow[]): FrequencyRow | null {
  if (!rows.length) return null;
  return [...rows].sort((a, b) => b.absolute - a.absolute)[0];
}

export function frequencyInterpretation(rows: FrequencyRow[]): string {
  const total = rows.reduce((count, row) => count + row.absolute, 0);
  const dominant = dominantCategory(rows);
  if (!dominant || total === 0) return "No hay datos suficientes para interpretar esta variable.";
  return `La categoría dominante es ${dominant.category}, con ${dominant.absolute} de ${total} respuestas (${dominant.percentage.toFixed(1)}%).`;
}
