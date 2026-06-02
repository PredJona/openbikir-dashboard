import { describe, expect, it } from "vitest";
import { linearRegression, pearsonCorrelation } from "../lib/regression";
import type { RegressionPoint } from "../types/survey";

const points: RegressionPoint[] = [
  { x: 1, y: 2, label: "A" },
  { x: 2, y: 4, label: "B" },
  { x: 3, y: 6, label: "C" },
  { x: 4, y: 8, label: "D" },
];

describe("regression", () => {
  it("calculates Pearson correlation", () => {
    expect(pearsonCorrelation(points)).toBeCloseTo(1, 6);
  });

  it("calculates linear regression and R squared", () => {
    const result = linearRegression(points);
    expect(result.slope).toBeCloseTo(2, 6);
    expect(result.intercept).toBeCloseTo(0, 6);
    expect(result.rSquared).toBeCloseTo(1, 6);
  });
});
