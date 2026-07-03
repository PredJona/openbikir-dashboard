import { describe, expect, it } from "vitest";
import { correlationStrength, durbinWatson, linearRegression, pearsonCorrelation, tryLinearRegression } from "../lib/regression";
import type { RegressionPoint } from "../types/developer";

const perfectCorrelation: RegressionPoint[] = [
  { x: 1, y: 2, label: "A" },
  { x: 2, y: 4, label: "B" },
  { x: 3, y: 6, label: "C" },
  { x: 4, y: 8, label: "D" },
];

const noisyData: RegressionPoint[] = [
  { x: 1, y: 1.2, label: "A" },
  { x: 2, y: 3.8, label: "B" },
  { x: 3, y: 5.9, label: "C" },
  { x: 4, y: 8.1, label: "D" },
  { x: 5, y: 10, label: "E" },
  { x: 6, y: 12.2, label: "F" },
];

describe("pearsonCorrelation", () => {
  it("returns 1 for perfect positive correlation", () => {
    expect(pearsonCorrelation(perfectCorrelation)).toBeCloseTo(1, 6);
  });

  it("returns close to 1 for near-perfect correlation", () => {
    expect(pearsonCorrelation(noisyData)).toBeGreaterThan(0.99);
  });

  it("returns 0 for less than 2 points", () => {
    expect(pearsonCorrelation([{ x: 1, y: 2, label: "A" }])).toBe(0);
  });

  it("returns 0 for flat line (no variance)", () => {
    expect(pearsonCorrelation([{ x: 1, y: 5, label: "A" }, { x: 2, y: 5, label: "B" }])).toBe(0);
  });
});

describe("linearRegression", () => {
  it("calculates slope, intercept, and R²", () => {
    const result = linearRegression(perfectCorrelation);
    expect(result.slope).toBeCloseTo(2, 6);
    expect(result.intercept).toBeCloseTo(0, 6);
    expect(result.rSquared).toBeCloseTo(1, 6);
    expect(result.sampleSize).toBe(4);
  });

  it("generates correct equation string", () => {
    const result = linearRegression(perfectCorrelation);
    expect(result.equation).toContain("y =");
    expect(result.equation).toContain("2.000");
  });

  it("provides diagnostics", () => {
    const result = linearRegression(noisyData);
    expect(result.diagnostics.residuals.length).toBe(6);
    expect(result.diagnostics.durbinWatson).not.toBeNull();
    expect(result.diagnostics.residualSkewness).not.toBeNull();
    expect(result.diagnostics.residualKurtosis).not.toBeNull();
  });

  it("throws for less than 2 points", () => {
    const single = [{ x: 1, y: 2, label: "A" }];
    expect(() => linearRegression(single)).toThrow();
  });

  it("returns null through safe wrapper for less than 2 points", () => {
    expect(tryLinearRegression([{ x: 1, y: 2, label: "A" }])).toBeNull();
  });

  it("returns a model through safe wrapper when enough data exists", () => {
    expect(tryLinearRegression(perfectCorrelation)?.rSquared).toBeCloseTo(1, 6);
  });
});

describe("correlationStrength", () => {
  it("classifies correlation strength", () => {
    expect(correlationStrength(0.1)).toBe("muy débil");
    expect(correlationStrength(0.3)).toBe("débil");
    expect(correlationStrength(0.5)).toBe("moderada");
    expect(correlationStrength(0.7)).toBe("fuerte");
    expect(correlationStrength(0.9)).toBe("muy fuerte");
  });
});

describe("durbinWatson", () => {
  it("returns a value between 0 and 4", () => {
    const result = durbinWatson([1, -1, 2, -2, 1]);
    expect(result).not.toBeNull();
    expect(result!).toBeGreaterThanOrEqual(0);
    expect(result!).toBeLessThanOrEqual(4);
  });

  it("returns null for less than 2 values", () => {
    expect(durbinWatson([1])).toBeNull();
  });
});
