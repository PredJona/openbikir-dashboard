import { describe, expect, it } from "vitest";
import { normalizeDeveloperRow, parseNumber, parseYearsCodePro } from "../lib/developerNormalization";
import { RAW_COLUMNS } from "../lib/developerVariables";

describe("developer normalization", () => {
  it("coerces numbers stored as text", () => {
    expect(parseNumber("12.5")).toBe(12.5);
    expect(parseNumber("100,000")).toBe(100000);
    expect(parseNumber("")).toBeNull();
  });

  it("converts YearsCodePro special labels", () => {
    expect(parseYearsCodePro("Less than 1 year")).toBe(0.5);
    expect(parseYearsCodePro("More than 50 years")).toBe(51);
    expect(parseYearsCodePro("17")).toBe(17);
  });

  it("keeps invalid salary and JobSat out of numeric fields with warnings", () => {
    const columns = { ...RAW_COLUMNS };
    const row = normalizeDeveloperRow(
      {
        ResponseId: "1",
        Country: "Panama",
        RemoteWork: "Remote",
        DevType: "Developer, full-stack",
        Industry: "Software Development",
        AISelect: "Yes",
        YearsCodePro: "Less than 1 year",
        YearsCodeProNum: "",
        ConvertedCompYearly: "-1",
        JobSat: "12",
        Age: "25-34 years old",
      },
      columns,
      0,
    );

    expect(row.yearsCodeProNum).toBe(0.5);
    expect(row.convertedCompYearly).toBeNull();
    expect(row.jobSat).toBeNull();
    expect(row.warnings).toHaveLength(2);
  });
});
