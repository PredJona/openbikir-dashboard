import { describe, expect, it } from "vitest";
import type { DeveloperResponse } from "../types/developer";
import { groupedNumericSummary, groupedNumericSummaryByCategory } from "../lib/groupedAnalysis";

function row(overrides: Partial<DeveloperResponse>): DeveloperResponse {
  return {
    responseId: "1",
    country: "Panama",
    remoteWork: "Remote",
    devType: "Developer",
    industry: "Software",
    aiSelect: "Yes",
    yearsCodePro: "1",
    yearsCodeProNum: 1,
    convertedCompYearly: null,
    convertedCompYearlyP99: null,
    jobSat: null,
    age: "25-34 years old",
    warnings: [],
    ...overrides,
  };
}

describe("groupedAnalysis", () => {
  it("adds coefficient of variation and caution flags by group", () => {
    const rows = [
      row({ responseId: "1", remoteWork: "Remote", convertedCompYearlyP99: 100 }),
      row({ responseId: "2", remoteWork: "Remote", convertedCompYearlyP99: 200 }),
      row({ responseId: "3", remoteWork: "Hybrid", convertedCompYearlyP99: 300 }),
    ];

    const result = groupedNumericSummary(rows, "remoteWork", "convertedCompYearlyP99");
    const remote = result.find((item) => item.category === "Remote");

    expect(remote?.validN).toBe(2);
    expect(remote?.coefficientOfVariation).toBeGreaterThan(0);
    expect(remote?.caution).toBe(true);
  });

  it("supports derived categories", () => {
    const rows = [
      row({ responseId: "1", yearsCodeProNum: 1, jobSat: 8 }),
      row({ responseId: "2", yearsCodeProNum: 4, jobSat: 9 }),
      row({ responseId: "3", yearsCodeProNum: 12, jobSat: 7 }),
    ];

    const result = groupedNumericSummaryByCategory(
      rows,
      (item) => (item.yearsCodeProNum !== null && item.yearsCodeProNum <= 5 ? "0-5" : "6+"),
      "jobSat",
    );

    expect(result.map((item) => item.category)).toContain("0-5");
    expect(result.map((item) => item.category)).toContain("6+");
  });
});
