import { describe, expect, it } from "vitest";
import { foods } from "../data/foods";
import { DEFAULT_PANTRY_FOOD_IDS } from "../data/pantry";
import type { Profile } from "../types";
import { calculateTargets, sumNutrients } from "./nutrition";
import { buildDailyPlan, findFoodSubstitutes } from "./mealPlanner";

const profile: Profile = {
  name: "测试",
  birthYear: 1995,
  sex: "female",
  heightCm: 165,
  weightKg: 58,
  activity: "light",
  goal: "balanced",
  allergies: [],
  dislikes: [],
  onboardingComplete: true
};

describe("buildDailyPlan", () => {
  it("uses pantry foods and approaches the daily energy target", () => {
    const targets = calculateTargets(profile);
    const plan = buildDailyPlan({
      foods,
      profile,
      targets,
      pantryFoodIds: DEFAULT_PANTRY_FOOD_IDS,
      existingItems: [],
      favoriteFoodIds: [],
      recentFoodUsage: {},
      today: "2026-11-27"
    });
    const pantrySet = new Set(DEFAULT_PANTRY_FOOD_IDS);
    const energyTarget = targets.find((target) => target.key === "energy")!.value;
    const totals = sumNutrients(foods, plan.items);

    expect(plan.items.length).toBeGreaterThan(8);
    expect(plan.items.every((item) => pantrySet.has(item.foodId))).toBe(true);
    expect(totals.energy / energyTarget).toBeGreaterThan(0.84);
  });

  it("preserves manual meals once and replaces previous auto items", () => {
    const targets = calculateTargets(profile);
    const manual = {
      foodId: "egg",
      foodName: "鸡蛋",
      grams: 50,
      slot: "breakfast" as const,
      source: "manual" as const
    };
    const oldAuto = {
      foodId: "oats",
      foodName: "燕麦片",
      grams: 40,
      slot: "breakfast" as const,
      source: "auto" as const
    };
    const plan = buildDailyPlan({
      foods,
      profile,
      targets,
      pantryFoodIds: DEFAULT_PANTRY_FOOD_IDS,
      existingItems: [manual, oldAuto],
      favoriteFoodIds: [],
      recentFoodUsage: {},
      today: "2026-11-27"
    });

    expect(plan.items.filter((item) => item.foodId === "egg")).toHaveLength(1);
    expect(
      new Set(plan.items.map((item) => `${item.slot}-${item.foodId}`)).size
    ).toBe(plan.items.length);
  });

  it("does not place dairy into a plan for a dairy allergy", () => {
    const targets = calculateTargets(profile);
    const plan = buildDailyPlan({
      foods,
      profile: { ...profile, allergies: ["乳制品"] },
      targets,
      pantryFoodIds: DEFAULT_PANTRY_FOOD_IDS,
      existingItems: [],
      favoriteFoodIds: [],
      recentFoodUsage: {},
      today: "2026-11-27"
    });

    expect(
      plan.items.some((item) => {
        const food = foods.find((entry) => entry.id === item.foodId);
        return food?.allergens.includes("乳制品");
      })
    ).toBe(false);
  });

  it("reports shortages and only suggests non-pantry foods when supplies are limited", () => {
    const targets = calculateTargets(profile);
    const plan = buildDailyPlan({
      foods,
      profile,
      targets,
      pantryFoodIds: ["rice", "egg"],
      existingItems: [],
      favoriteFoodIds: [],
      recentFoodUsage: {},
      today: "2026-11-27"
    });

    expect(plan.shortages.length).toBeGreaterThan(0);
    expect(plan.purchaseSuggestions.length).toBeGreaterThan(0);
    expect(
      plan.purchaseSuggestions.every(
        (suggestion) => !["rice", "egg"].includes(suggestion.food.id)
      )
    ).toBe(true);
  });
});

describe("findFoodSubstitutes", () => {
  it("returns pantry alternatives when a similar food exists", () => {
    const substitutes = findFoodSubstitutes({
      target: {
        foodId: "rice",
        foodName: "米饭",
        grams: 150,
        slot: "lunch",
        source: "auto"
      },
      foods,
      pantryFoodIds: ["sweet-potato", "oats", "tofu"],
      profile,
      currentItems: []
    });
    expect(substitutes.length).toBeGreaterThan(0);
    expect(substitutes[0].reason).toContain("现有食材");
  });
});
