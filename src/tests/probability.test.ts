import { describe, expect, it } from "vitest";
import { buildProbabilityRow, calculateProbability, probabilityType } from "../lib/probability";

describe("probability", () => {
  it("calculates numerator over denominator", () => {
    expect(calculateProbability(25, 100)).toBe(0.25);
  });

  it("rejects invalid denominator", () => {
    expect(() => calculateProbability(1, 0)).toThrow();
  });

  it("ignores invalid Excel probability and keeps recalculated value", () => {
    const row = buildProbabilityRow({
      event: "P(A)",
      numerator: 37662,
      denominator: 65437,
      workbookProbability: 0.5755459449546892,
      excelProbability: 113695.5278,
    });

    expect(row.recalculatedProbability).toBeCloseTo(0.5755459449546892, 8);
    expect(row.isValid).toBe(true);
    expect(row.warning).toContain("Probabilidad Excel");
  });

  it("classifies simple, joint, and conditional events", () => {
    expect(probabilityType("P(A)")).toBe("simple");
    expect(probabilityType("P(A ∩ B)")).toBe("joint");
    expect(probabilityType("P(A | B)")).toBe("conditional");
  });
});
