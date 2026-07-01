import { describe, expect, it } from "vitest";
import {
  coefficientOfVariation,
  finiteNumbers,
  formatNumber,
  geometricMean,
  gini,
  harmonicMean,
  kurtosis,
  mean,
  median,
  mode,
  quantile,
  skewness,
  standardDeviation,
  sum,
  variance,
  weightedMean,
  descriptiveSummary,
} from "../lib/stats";

describe("sum", () => {
  it("sums numbers", () => {
    expect(sum([1, 2, 3])).toBe(6);
    expect(sum([])).toBe(0);
  });
});

describe("finiteNumbers", () => {
  it("filters null, undefined, NaN, Infinity", () => {
    expect(finiteNumbers([1, null, 2, undefined, NaN, Infinity])).toEqual([1, 2]);
    expect(finiteNumbers([])).toEqual([]);
  });
});

describe("mean", () => {
  it("calculates mean", () => {
    expect(mean([2, 4, 6, 8])).toBe(5);
  });

  it("returns null for empty array", () => {
    expect(mean([])).toBeNull();
  });

  it("handles single value", () => {
    expect(mean([5])).toBe(5);
  });
});

describe("weightedMean", () => {
  it("calculates weighted mean", () => {
    expect(weightedMean([2, 4], [1, 3])).toBe(3.5);
  });

  it("falls back to mean without weights", () => {
    expect(weightedMean([2, 4])).toBe(3);
  });

  it("returns null when weight sum is zero", () => {
    expect(weightedMean([2, 4], [0, 0])).toBeNull();
  });
});

describe("geometricMean", () => {
  it("calculates geometric mean", () => {
    expect(geometricMean([1, 2, 4])).toBeCloseTo(2, 5);
  });

  it("returns null for non-positive values", () => {
    expect(geometricMean([-1, 2])).toBeNull();
    expect(geometricMean([0, 2])).toBeNull();
  });
});

describe("harmonicMean", () => {
  it("calculates harmonic mean", () => {
    expect(harmonicMean([1, 2, 4])).toBeCloseTo(1.714, 2);
  });

  it("returns null for non-positive values", () => {
    expect(harmonicMean([0, 2])).toBeNull();
  });
});

describe("median", () => {
  it("calculates median for odd-length array", () => {
    expect(median([3, 1, 2])).toBe(2);
  });

  it("calculates median for even-length array", () => {
    expect(median([1, 2, 3, 4])).toBe(2.5);
  });

  it("returns null for empty array", () => {
    expect(median([])).toBeNull();
  });
});

describe("mode", () => {
  it("finds single mode", () => {
    expect(mode(["A", "B", "A"])).toEqual(["A"]);
  });

  it("finds multiple modes", () => {
    expect(mode(["A", "B", "A", "B"]).sort()).toEqual(["A", "B"]);
  });

  it("handles empty array", () => {
    expect(mode([])).toEqual([]);
  });
});

describe("quantile", () => {
  it("calculates Q1, median, Q3", () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(quantile(values, 0.5)).toBe(5.5);
    expect(quantile(values, 0.25)).toBe(3.25);
    expect(quantile(values, 0.75)).toBe(7.75);
  });

  it("returns null for empty array", () => {
    expect(quantile([], 0.5)).toBeNull();
  });

  it("returns null for out-of-range q", () => {
    expect(quantile([1], -0.1)).toBeNull();
    expect(quantile([1], 1.1)).toBeNull();
  });
});

describe("descriptiveSummary", () => {
  it("calculates p90, p99, IQR, and outliers", () => {
    const summary = descriptiveSummary([1, 2, 3, 4, 5, 100]);
    expect(summary.p90).toBeCloseTo(52.5, 2);
    expect(summary.p99).toBeCloseTo(95.25, 2);
    expect(summary.iqr).toBeCloseTo(2.5, 2);
    expect(summary.outlierCount).toBe(1);
  });
});

describe("variance and standard deviation", () => {
  const values = [2, 4, 6];

  it("calculates sample variance", () => {
    expect(variance(values)).toBe(4);
  });

  it("calculates population variance", () => {
    expect(variance(values, false)).toBeCloseTo(2.667, 2);
  });

  it("calculates standard deviation", () => {
    expect(standardDeviation(values)).toBe(2);
  });

  it("returns null for insufficient data", () => {
    expect(variance([1], true)).toBeNull();
    expect(standardDeviation([1], true)).toBeNull();
  });
});

describe("coefficientOfVariation", () => {
  it("calculates CV", () => {
    expect(coefficientOfVariation([2, 4, 6])).toBeCloseTo(0.5, 2);
  });

  it("returns null when mean is 0", () => {
    expect(coefficientOfVariation([0, 0, 0])).toBeNull();
  });
});

describe("skewness", () => {
  it("returns positive skew for right-skewed data", () => {
    expect(skewness([1, 2, 2, 3, 5, 9])).toBeGreaterThan(0);
  });

  it("returns null for < 3 values", () => {
    expect(skewness([1, 2])).toBeNull();
  });
});

describe("kurtosis", () => {
  it("returns negative for light-tailed distribution", () => {
    const values = Array.from({ length: 20 }, (_, i) => i + 1);
    expect(kurtosis(values)).toBeLessThan(1);
  });

  it("returns null for < 4 values", () => {
    expect(kurtosis([1, 2, 3])).toBeNull();
  });
});

describe("gini", () => {
  it("returns 0 for perfect equality", () => {
    expect(gini([5, 5, 5])).toBeCloseTo(0, 2);
  });

  it("returns null for empty or zero-only data", () => {
    expect(gini([])).toBeNull();
    expect(gini([0, 0])).toBeNull();
  });
});

describe("formatNumber", () => {
  it("formats with spanish locale", () => {
    const result = formatNumber(1234.567, 2);
    expect(result).toContain("1");
  });

  it('returns "No aplica" for null', () => {
    expect(formatNumber(null)).toBe("No aplica");
  });
});
