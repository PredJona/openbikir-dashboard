import { describe, expect, it } from "vitest";
import {
  formatAxisLabel,
  getChartLayoutByCardinality,
  groupTopNWithOther,
  truncateLabel,
  wrapLabel,
} from "../lib/chartHelpers";

describe("chart label helpers", () => {
  it("truncates long labels and keeps short labels unchanged", () => {
    expect(truncateLabel("Remote", 12)).toBe("Remote");
    expect(truncateLabel("United Kingdom of Great Britain", 16)).toBe("United Kingdo...");
  });

  it("wraps labels into bounded lines", () => {
    expect(wrapLabel("Internet Telecomm Information Services", 10, 2)).toEqual(["Internet", "Telecom..."]);
  });

  it("formats axis labels with normalized whitespace", () => {
    expect(formatAxisLabel("  Hybrid   remote   work  ")).toBe("Hybrid remote work");
    expect(formatAxisLabel("Developer desktop or enterprise applications")).toBe("Developer deskt...");
  });

  it("chooses horizontal layout for long or many categories", () => {
    expect(getChartLayoutByCardinality(["Remote", "Hybrid", "In-person"]).orientation).toBe("vertical");
    expect(getChartLayoutByCardinality(["Developer, desktop or enterprise applications"]).orientation).toBe("horizontal");
    expect(getChartLayoutByCardinality(Array.from({ length: 9 }, (_, index) => `C${index}`)).orientation).toBe("horizontal");
  });

  it("groups top N with Otros and preserves totals", () => {
    const rows = [
      { name: "A", value: 10 },
      { name: "B", value: 8 },
      { name: "C", value: 6 },
      { name: "D", value: 4 },
    ];
    const grouped = groupTopNWithOther(rows, 2);
    expect(grouped).toHaveLength(3);
    expect(grouped.at(-1)).toMatchObject({ name: "Otros", value: 10 });
    expect(grouped.reduce((total, row) => total + row.value, 0)).toBe(28);
  });
});
