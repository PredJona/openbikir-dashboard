import { describe, expect, it } from "vitest";
import { buildFrequencyTable, dominantCategory, frequencyInterpretation } from "../lib/frequencies";

describe("buildFrequencyTable", () => {
  it("calculates absolute, relative, and cumulative frequencies", () => {
    const rows = buildFrequencyTable(["Sí", "No", "Sí", "A veces"], ["No", "A veces", "Sí"]);
    expect(rows).toEqual([
      { category: "No", absolute: 1, relative: 0.25, percentage: 25, cumulativeAbsolute: 1, cumulativeRelative: 0.25, cumulativePercentage: 25 },
      { category: "A veces", absolute: 1, relative: 0.25, percentage: 25, cumulativeAbsolute: 2, cumulativeRelative: 0.5, cumulativePercentage: 50 },
      { category: "Sí", absolute: 2, relative: 0.5, percentage: 50, cumulativeAbsolute: 4, cumulativeRelative: 1, cumulativePercentage: 100 },
    ]);
  });

  it("returns empty for empty input", () => {
    expect(buildFrequencyTable([])).toEqual([]);
  });

  it("handles single category", () => {
    const rows = buildFrequencyTable(["A", "A", "A"]);
    expect(rows).toHaveLength(1);
    expect(rows[0].absolute).toBe(3);
    expect(rows[0].percentage).toBe(100);
    expect(rows[0].cumulativePercentage).toBe(100);
  });

  it("sorts by preferred order when given", () => {
    const rows = buildFrequencyTable(["C", "A", "B"], ["A", "B", "C"]);
    expect(rows.map((r) => r.category)).toEqual(["A", "B", "C"]);
  });
});

describe("dominantCategory", () => {
  it("returns the category with highest frequency", () => {
    const rows = buildFrequencyTable(["A", "B", "A", "C"]);
    expect(dominantCategory(rows)?.category).toBe("A");
  });

  it("returns null for empty rows", () => {
    expect(dominantCategory([])).toBeNull();
  });
});

describe("frequencyInterpretation", () => {
  it("generates readable text", () => {
    const rows = buildFrequencyTable(["X", "Y", "X"]);
    const text = frequencyInterpretation(rows);
    expect(text).toContain("X");
    expect(text).toContain("2");
    expect(text).toContain("3");
  });

  it("handles empty data", () => {
    expect(frequencyInterpretation([])).toContain("No hay datos");
  });
});
