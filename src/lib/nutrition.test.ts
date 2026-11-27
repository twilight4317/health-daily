import { describe, expect, it } from "vitest";
import type { Profile } from "../types";
import { foods } from "../data/foods";
import {
  calculateTargets,
  getFoodSuggestions,
  scaleNutrients,
  sumNutrients,
  targetRecord
} from "./nutrition";

const profile: Profile = {
  name: "测试",
  birthYear: 1995,
  sex: "female",
  heightCm: 165,
  weightKg: 58,
  activity: "moderate",
  goal: "balanced",
  allergies: [],
  dislikes: [],
  onboardingComplete: true
};

describe("calculateTargets", () => {
  it("returns positive values for every nutrient target", () => {
    const targets = calculateTargets(profile);
    expect(targets.length).toBeGreaterThan(10);
    expect(targets.every((target) => target.value > 0)).toBe(true);
  });

  it("uses a higher iron target for younger female profiles", () => {
    const targets = targetRecord(calculateTargets(profile));
    const maleTargets = targetRecord(
      calculateTargets({ ...profile, sex: "male" })
    );
    expect(targets.iron).toBe(20);
    expect(maleTargets.iron).toBe(12);
  });

  it("raises energy and protein for a muscle-gain goal", () => {
    const balanced = targetRecord(calculateTargets(profile));
    const gain = targetRecord(calculateTargets({ ...profile, goal: "gain" }));
    expect(gain.energy).toBeGreaterThan(balanced.energy);
    expect(gain.protein).toBeGreaterThan(balanced.protein);
  });
});

describe("nutrient totals", () => {
  it("scales nutrients by gram weight", () => {
    const rice = foods.find((food) => food.id === "rice")!;
    const scaled = scaleNutrients(rice, 300);
    expect(scaled.energy).toBeCloseTo(348, 1);
    expect(scaled.carbs).toBeCloseTo(77.7, 1);
  });

  it("sums multiple meal items", () => {
    const totals = sumNutrients(foods, [
      { foodId: "rice", grams: 150 },
      { foodId: "broccoli", grams: 120 }
    ]);
    expect(totals.energy).toBeGreaterThan(200);
    expect(totals.protein).toBeGreaterThan(8);
    expect(totals.fiber).toBeGreaterThan(4);
  });
});

describe("food suggestions", () => {
  it("excludes foods that match an allergy", () => {
    const suggestions = getFoodSuggestions(
      foods,
      { ...profile, allergies: ["乳制品"] },
      targetRecord(calculateTargets(profile)),
      calculateTargets(profile),
      [],
      {},
      "2026-11-27"
    );
    expect(suggestions.some(({ food }) => food.allergens.includes("乳制品"))).toBe(false);
  });

  it("keeps disliked food names out of recommendations", () => {
    const suggestions = getFoodSuggestions(
      foods,
      { ...profile, dislikes: ["香菜"] },
      targetRecord(calculateTargets(profile)),
      calculateTargets(profile),
      [],
      {},
      "2026-11-27"
    );
    expect(suggestions.some(({ food }) => food.name.includes("香菜"))).toBe(false);
  });

  it("starts an empty plate with practical staple foods", () => {
    const targets = calculateTargets(profile);
    const current = Object.fromEntries(
      Object.keys(targetRecord(targets)).map((key) => [key, 0])
    ) as ReturnType<typeof targetRecord>;
    const suggestions = getFoodSuggestions(
      foods,
      profile,
      current,
      targets,
      [],
      {},
      "2026-11-27"
    );
    expect(suggestions.map(({ food }) => food.id)).toEqual([
      "egg",
      "broccoli",
      "salmon",
      "oats",
      "tofu"
    ]);
  });
});

describe("food database", () => {
  it("contains at least 80 unique foods", () => {
    expect(foods.length).toBeGreaterThanOrEqual(80);
    expect(new Set(foods.map((food) => food.id)).size).toBe(foods.length);
  });
});
