import { describe, expect, it } from "vitest";
import { wellnessItems } from "./wellness";

describe("wellness catalog", () => {
  it("contains the planned 30 curated entries", () => {
    expect(wellnessItems).toHaveLength(30);
    expect(new Set(wellnessItems.map((item) => item.id)).size).toBe(30);
  });

  it("counts every tea toward the daily water record", () => {
    expect(
      wellnessItems
        .filter((item) => item.category === "tea")
        .every((item) => item.addsWater)
    ).toBe(true);
  });

  it("keeps deer antler warnings explicit", () => {
    const item = wellnessItems.find((entry) => entry.id === "deer-antler");
    expect(item?.risks.join(" ")).toContain("血压");
    expect(item?.notSuitable.join(" ")).toContain("孕妇");
    expect(item?.usage).toContain("遵医嘱");
  });
});
