import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseWorkbook } from "../lib/workbookLoader";
import { buildWorkbookSummary } from "../hooks/useWorkbookData";

function readWorkbookBuffer(): ArrayBuffer {
  const file = readFileSync("public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx");
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
}

describe("workbookLoader", () => {
  it("loads sample rows and official aggregates separately", () => {
    const result = parseWorkbook(readWorkbookBuffer(), "Excel datos de semestral esatdistik.xlsx", "official");

    expect(result.sampleRows).toHaveLength(500);
    expect(result.official.counts.find((row) => row.indicator === "Total respuestas")?.value).toBe(65437);
    expect(result.official.descriptives.find((row) => row.variable === "ConvertedCompYearly")?.n).toBe(23200);
    expect(result.official.frequencies.find((section) => section.variable === "AISelect")?.rows[0].category).toBe("Yes");
  });

  it("recalculates workbook probabilities with B over C", () => {
    const result = parseWorkbook(readWorkbookBuffer(), "Excel datos de semestral esatdistik.xlsx", "official");
    const eventA = result.official.probabilities.find((row) => row.event === "P(A)");

    expect(eventA?.recalculatedProbability).toBeCloseTo(37662 / 65437, 8);
    expect(eventA?.excelProbability).toBeGreaterThan(1);
    expect(eventA?.warning).toContain("Probabilidad Excel");
  });

  it("builds the active summary from sample_500", () => {
    const result = parseWorkbook(readWorkbookBuffer(), "Excel datos de semestral esatdistik.xlsx", "official");
    const summary = buildWorkbookSummary(result);

    expect(summary.officialTotalResponses).toBe(500);
    expect(summary.sampleResponses).toBe(500);
    expect(summary.salaryValidOfficial).toBe(result.sampleRows.filter((row) => row.convertedCompYearlyP99 !== null).length);
    expect(summary.jobSatValidOfficial).toBe(result.sampleRows.filter((row) => row.jobSat !== null).length);
  });
});
