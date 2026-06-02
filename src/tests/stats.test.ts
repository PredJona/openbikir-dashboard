import { describe, expect, it } from "vitest";
import { mean, median, mode, standardDeviation, variance } from "../lib/stats";

describe("stats", () => {
  it("calculates mean", () => {
    expect(mean([2, 4, 6, 8])).toBe(5);
  });

  it("calculates median for even and odd arrays", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
  });

  it("calculates mode", () => {
    expect(mode(["A", "B", "A"])).toEqual(["A"]);
  });

  it("calculates sample variance and standard deviation", () => {
    expect(variance([2, 4, 6])).toBe(4);
    expect(standardDeviation([2, 4, 6])).toBe(2);
  });
});
