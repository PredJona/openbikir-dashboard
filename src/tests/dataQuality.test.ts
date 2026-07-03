import { describe, expect, it } from "vitest";
import { buildDataQualityRows } from "../lib/dataQuality";
import type { DeveloperResponse } from "../types/developer";

function response(overrides: Partial<DeveloperResponse>): DeveloperResponse {
  return {
    responseId: "1",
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

describe("buildDataQualityRows", () => {
  it("counts valid and missing values for core analysis variables", () => {
    const qualityRows = buildDataQualityRows([
      response({ responseId: "1" }),
      response({
        responseId: "2",
        remoteWork: "Sin dato",
        industry: "Sin dato",
        yearsCodeProNum: null,
        convertedCompYearlyP99: null,
        jobSat: null,
      }),
    ]);

    expect(qualityRows).toEqual([
      { variable: "Salario", valid: 1, missing: 1 },
      { variable: "Satisfacción", valid: 1, missing: 1 },
      { variable: "Industria", valid: 1, missing: 1 },
      { variable: "Experiencia", valid: 1, missing: 1 },
      { variable: "Modalidad laboral", valid: 1, missing: 1 },
    ]);
  });
});
