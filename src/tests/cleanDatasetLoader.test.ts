import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildDatasetProbabilities, parseCleanDataset } from "../lib/cleanDatasetLoader";

function readCleanRows(): unknown {
  return JSON.parse(readFileSync("public/data/stackoverflow/stackoverflow_clean.json", "utf-8"));
}

describe("cleanDatasetLoader", () => {
  it("loads the complete clean Stack Overflow dataset", () => {
    const result = parseCleanDataset(readCleanRows(), "stackoverflow_clean.json");

    expect(result.rows).toHaveLength(65437);
    expect(result.rows.filter((row) => row.convertedCompYearly !== null)).toHaveLength(23435);
    expect(result.rows.filter((row) => row.convertedCompYearlyP99 !== null)).toHaveLength(23200);
    expect(result.rows.filter((row) => row.jobSat !== null)).toHaveLength(29126);
    expect(result.rows[0]).toMatchObject({
      responseId: "1",
      country: "United States of America",
      remoteWork: "Remote",
      aiSelect: "Yes",
    });
  });

  it("recalculates probabilities from clean rows", () => {
    const result = parseCleanDataset(readCleanRows(), "stackoverflow_clean.json");
    const probabilities = buildDatasetProbabilities(result.rows, "full_clean_dataset");
    const eventA = probabilities.find((row) => row.event === "P(A)");
    const conditional = probabilities.find((row) => row.event === "P(A | B)");

    expect(eventA?.numerator).toBe(37662);
    expect(eventA?.denominator).toBe(65437);
    expect(eventA?.recalculatedProbability).toBeCloseTo(37662 / 65437, 8);
    expect(conditional?.denominator).toBe(20831);
    expect(probabilities.every((row) => row.scope === "full_clean_dataset" && row.isValid)).toBe(true);
  });
});
