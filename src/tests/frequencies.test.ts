import { describe, expect, it } from "vitest";
import { buildFrequencyTable } from "../lib/frequencies";

describe("frequencies", () => {
  it("calculates absolute, relative, and cumulative frequencies", () => {
    const rows = buildFrequencyTable(["Sí", "No", "Sí", "A veces"], ["No", "A veces", "Sí"]);
    expect(rows).toEqual([
      {
        category: "No",
        absolute: 1,
        relative: 0.25,
        percentage: 25,
        cumulativeAbsolute: 1,
        cumulativeRelative: 0.25,
        cumulativePercentage: 25,
      },
      {
        category: "A veces",
        absolute: 1,
        relative: 0.25,
        percentage: 25,
        cumulativeAbsolute: 2,
        cumulativeRelative: 0.5,
        cumulativePercentage: 50,
      },
      {
        category: "Sí",
        absolute: 2,
        relative: 0.5,
        percentage: 50,
        cumulativeAbsolute: 4,
        cumulativeRelative: 1,
        cumulativePercentage: 100,
      },
    ]);
  });
});
