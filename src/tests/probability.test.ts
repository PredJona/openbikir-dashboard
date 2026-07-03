import { describe, expect, it } from "vitest";
import type { DeveloperResponse } from "../types/developer";
import { buildDatasetProbabilities } from "../lib/cleanDatasetLoader";
import { buildProbabilityRow, calculateProbability, probabilityType } from "../lib/probability";

function row(overrides: Partial<DeveloperResponse>): DeveloperResponse {
  return {
    responseId: overrides.responseId ?? crypto.randomUUID(),
    country: "United States of America",
    remoteWork: "Remote",
    devType: "Developer, full-stack",
    industry: "Software Development",
    aiSelect: "Yes",
    yearsCodePro: "5",
    yearsCodeProNum: 5,
    convertedCompYearly: 100000,
    convertedCompYearlyP99: 100000,
    jobSat: 8,
    age: "25-34 years old",
    warnings: [],
    ...overrides,
  };
}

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

  it("calculates P(C | B) from sample rows", () => {
    const probabilities = buildDatasetProbabilities([
      row({ responseId: "1", remoteWork: "Remote", jobSat: 8 }),
      row({ responseId: "2", remoteWork: "Remote", jobSat: 5 }),
      row({ responseId: "3", remoteWork: "Hybrid (some remote, some in-person)", jobSat: 9 }),
    ]);
    const conditional = probabilities.find((item) => item.event === "P(C | B)");

    expect(conditional?.numerator).toBe(1);
    expect(conditional?.denominator).toBe(2);
    expect(conditional?.recalculatedProbability).toBeCloseTo(0.5, 8);
    expect(conditional?.isValid).toBe(true);
  });

  it("keeps conditional probabilities safe when denominator is zero", () => {
    const probabilities = buildDatasetProbabilities([
      row({ responseId: "1", remoteWork: "In-person", jobSat: 8 }),
      row({ responseId: "2", remoteWork: "Hybrid (some remote, some in-person)", jobSat: 6 }),
    ]);
    const conditional = probabilities.find((item) => item.event === "P(C | B)");

    expect(conditional?.denominator).toBe(0);
    expect(conditional?.isValid).toBe(false);
    expect(conditional?.warning).toContain("Denominador cero");
  });
});
