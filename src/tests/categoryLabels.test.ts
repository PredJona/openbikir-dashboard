import { describe, expect, it } from "vitest";
import { translateCategory, translateCategoryField, translateName } from "../lib/categoryLabels";

describe("categoryLabels", () => {
  it("translates common survey categories for display", () => {
    expect(translateCategory("Remote")).toBe("Remoto");
    expect(translateCategory("Hybrid (some remote, some in-person)")).toBe("Hibrido");
    expect(translateCategory("Yes")).toBe("Si");
    expect(translateCategory("Sin dato")).toBe("No contestado");
  });

  it("keeps unknown labels unchanged", () => {
    expect(translateCategory("Brazil")).toBe("Brazil");
  });

  it("translates chart and frequency row labels without mutating the original object", () => {
    const chartRow = { name: "United States of America", value: 10 };
    const frequencyRow = { category: "Remote", absolute: 5 };

    expect(translateName(chartRow)).toEqual({ name: "USA", value: 10 });
    expect(translateCategoryField(frequencyRow)).toEqual({ category: "Remoto", absolute: 5 });
    expect(chartRow.name).toBe("United States of America");
    expect(frequencyRow.category).toBe("Remote");
  });
});
