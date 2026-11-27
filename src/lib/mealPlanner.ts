import type {
  Food,
  MealItem,
  MealSlot,
  NutrientKey,
  NutrientTarget,
  Profile
} from "../types";
import {
  formatNutrient,
  getFoodSuggestions,
  nutrientMeta,
  scaleNutrients,
  sumNutrients,
  targetRecord
} from "./nutrition";

export const mealSlots: MealSlot[] = ["breakfast", "lunch", "dinner", "snack"];

export const mealSlotMeta: Record<
  MealSlot,
  { label: string; shortLabel: string; share: number; emoji: string }
> = {
  breakfast: { label: "早餐", shortLabel: "早", share: 0.25, emoji: "🌤️" },
  lunch: { label: "午餐", shortLabel: "午", share: 0.35, emoji: "☀️" },
  dinner: { label: "晚餐", shortLabel: "晚", share: 0.3, emoji: "🌙" },
  snack: { label: "加餐", shortLabel: "加", share: 0.1, emoji: "🍎" }
};

export interface PlanShortage {
  key: NutrientKey;
  label: string;
  unit: string;
  current: number;
  target: number;
  percent: number;
}

export interface DailyPlan {
  items: MealItem[];
  coverage: Record<NutrientKey, number>;
  shortages: PlanShortage[];
  purchaseSuggestions: Array<{ food: Food; reason: string; score: number }>;
}

const planKeys: NutrientKey[] = [
  "energy",
  "protein",
  "carbs",
  "fat",
  "fiber",
  "calcium",
  "iron",
  "vitaminC",
  "folate",
  "omega3"
];

const scoreWeights: Partial<Record<NutrientKey, number>> = {
  energy: 0.55,
  protein: 1.4,
  carbs: 0.7,
  fat: 0.5,
  fiber: 1.15,
  calcium: 1,
  iron: 1.05,
  vitaminC: 1.2,
  folate: 1.05,
  omega3: 0.8
};

function normalizedText(value: string): string {
  return value.trim().toLowerCase();
}

export function isFoodAllowed(food: Food, profile: Profile): boolean {
  const restrictions = [...profile.allergies, ...profile.dislikes].filter(Boolean);
  if (!restrictions.length) return true;
  const text = normalizedText(
    `${food.name} ${food.tags.join(" ")} ${food.allergens.join(" ")}`
  );
  return !restrictions.some((restriction) =>
    text.includes(normalizedText(restriction))
  );
}

export function isPlannerEligible(food: Food): boolean {
  return (
    (food.dataCompleteness ?? "complete") === "complete" &&
    typeof food.nutrients.energy === "number" &&
    typeof food.nutrients.protein === "number"
  );
}

function planCoverage(
  foods: Food[],
  items: MealItem[],
  targets: NutrientTarget[]
): Record<NutrientKey, number> {
  const totals = sumNutrients(foods, items);
  const targetMap = targetRecord(targets);
  return Object.fromEntries(
    planKeys.map((key) => [
      key,
      targetMap[key] > 0 ? (totals[key] / targetMap[key]) * 100 : 0
    ])
  ) as Record<NutrientKey, number>;
}

function categoryAlreadyCovered(
  items: MealItem[],
  foods: Food[],
  category: Food["category"]
): boolean {
  const byId = new Map(foods.map((food) => [food.id, food]));
  return items.some((item) => byId.get(item.foodId)?.category === category);
}

function preferredCategories(slot: MealSlot): Food["category"][] {
  if (slot === "breakfast") return ["staple", "dairy-nut", "protein", "fruit"];
  if (slot === "lunch" || slot === "dinner") {
    return ["staple", "protein", "vegetable", "fruit"];
  }
  return ["fruit", "dairy-nut", "protein"];
}

function deterministicJitter(food: Food, slot: MealSlot): number {
  const source = `${food.id}:${slot}`;
  let hash = 0;
  for (let index = 0; index < source.length; index += 1) {
    hash = (hash * 31 + source.charCodeAt(index)) % 997;
  }
  return (hash / 997) * 0.035;
}

export function buildDailyPlan({
  foods,
  profile,
  targets,
  pantryFoodIds,
  existingItems,
  favoriteFoodIds,
  recentFoodUsage,
  today
}: {
  foods: Food[];
  profile: Profile;
  targets: NutrientTarget[];
  pantryFoodIds: string[];
  existingItems: MealItem[];
  favoriteFoodIds: string[];
  recentFoodUsage: Record<string, string[]>;
  today: string;
}): DailyPlan {
  const foodById = new Map(foods.map((food) => [food.id, food]));
  const pantrySet = new Set(pantryFoodIds);
  const preserved = existingItems.filter((item) => item.source !== "auto");
  const pantryFoods = foods.filter(
    (food) =>
      pantrySet.has(food.id) &&
      isFoodAllowed(food, profile) &&
      isPlannerEligible(food)
  );
  const targetMap = targetRecord(targets);
  const favoriteSet = new Set(favoriteFoodIds);
  const reservedFoodIds = new Set(preserved.map((item) => item.foodId));
  const totalsAfterPreserved = sumNutrients(foods, preserved);
  const workingItems = [...preserved];
  const usageCount = new Map<string, number>();
  const recentDate = new Date(`${today}T12:00:00`);
  recentDate.setDate(recentDate.getDate() - 3);

  for (const slot of mealSlots) {
    const manualSlotItems = preserved.filter((item) => item.slot === slot);
    const plannedSlotItems: MealItem[] = [];
    const autoSlotEnergy = () =>
      plannedSlotItems.reduce((sum, item) => {
        const food = foodById.get(item.foodId);
        if (!food) return sum;
        return sum + ((food.nutrients.energy ?? 0) * item.grams) / 100;
      }, 0);
    const manualSlotEnergy = manualSlotItems.reduce((sum, item) => {
      const food = foodById.get(item.foodId);
      if (!food) return sum;
      return sum + ((food.nutrients.energy ?? 0) * item.grams) / 100;
    }, 0);
    const remainingEnergy = Math.max(
      0,
      targetMap.energy - totalsAfterPreserved.energy
    );
    const budget = Math.max(
      0,
      remainingEnergy * mealSlotMeta[slot].share - manualSlotEnergy
    );
    const preferred = preferredCategories(slot);
    let guard = 0;

    while (
      plannedSlotItems.length < 4 &&
      autoSlotEnergy() < budget * 0.82 &&
      guard < 30
    ) {
      guard += 1;
      const currentTotals = sumNutrients(foods, [
        ...workingItems,
        ...plannedSlotItems
      ]);
      let best:
        | {
            food: Food;
            score: number;
          }
        | undefined;

      for (const food of pantryFoods) {
        if (
          reservedFoodIds.has(food.id) ||
          plannedSlotItems.some((item) => item.foodId === food.id)
        ) {
          continue;
        }
        const serving = scaleNutrients(food, food.servingGrams);
        let score = 0;
        for (const key of planKeys) {
          const target = targetMap[key];
          if (!target) continue;
          const gap = Math.max(0, target - currentTotals[key]);
          const projected = currentTotals[key] + (serving[key] ?? 0);
          if (gap > 0) {
            score +=
              Math.min(0.75, ((serving[key] ?? 0) / target) * 5) *
              Math.min(1, gap / target) *
              (scoreWeights[key] ?? 0.5);
          }
          if (projected > target * 1.12) {
            const overageWeight =
              key === "protein"
                ? 1.45
                : key === "fat"
                  ? 0.65
                  : 0.45;
            score -=
              Math.min(
                0.6,
                ((projected - target) / target) * (scoreWeights[key] ?? 0.5)
              ) * overageWeight;
          }
        }

        if (
          !categoryAlreadyCovered(
            [...manualSlotItems, ...plannedSlotItems],
            foods,
            food.category
          )
        ) {
          const categoryIndex = preferred.indexOf(food.category);
          if (categoryIndex >= 0) score += 0.32 - categoryIndex * 0.04;
        } else {
          score -= 0.12;
        }

        const repeats = usageCount.get(food.id) ?? 0;
        score -= repeats * 0.52;
        if (preserved.some((item) => item.foodId === food.id)) score -= 0.18;
        if (favoriteSet.has(food.id)) score += 0.16;
        if (
          (recentFoodUsage[food.id] ?? []).some(
            (date) => new Date(`${date}T12:00:00`) >= recentDate
          )
        ) {
          score -= 0.12;
        }
        score += deterministicJitter(food, slot);

        if (!best || score > best.score) best = { food, score };
      }

      if (!best) break;
      const nextItem: MealItem = {
        foodId: best.food.id,
        foodName: best.food.name,
        emoji: best.food.emoji,
        grams: best.food.servingGrams,
        slot,
        source: "auto"
      };
      plannedSlotItems.push(nextItem);
      usageCount.set(best.food.id, (usageCount.get(best.food.id) ?? 0) + 1);
    }

    const autoEnergy = autoSlotEnergy();
    if (autoEnergy > 0 && budget > 0) {
      let energyGap = Math.max(0, budget - autoEnergy);
      const boosters = plannedSlotItems
        .map((item) => ({
          item,
          food: foodById.get(item.foodId)
        }))
        .filter(
          (
            entry
          ): entry is {
            item: MealItem;
            food: Food;
          } =>
            Boolean(entry.food) &&
            ["staple", "fruit", "dairy-nut", "vegetable"].includes(
              entry.food!.category
            )
        )
        .sort((a, b) => {
          const aRatio =
            (a.food.nutrients.protein ?? 0) /
            Math.max(a.food.nutrients.energy ?? 1, 1);
          const bRatio =
            (b.food.nutrients.protein ?? 0) /
            Math.max(b.food.nutrients.energy ?? 1, 1);
          return aRatio - bRatio;
        });

      for (const { item, food } of boosters) {
        if (energyGap <= 0) break;
        const energyPerGram = (food.nutrients.energy ?? 0) / 100;
        if (energyPerGram <= 0) continue;
        const maximumGrams = Math.min(
          450,
          Math.max(item.grams, food.servingGrams) * 1.6
        );
        const additionalGrams = Math.min(
          Math.max(0, maximumGrams - item.grams),
          energyGap / energyPerGram
        );
        const roundedGrams = Math.round(additionalGrams / 5) * 5;
        item.grams += roundedGrams;
        energyGap -= roundedGrams * energyPerGram;
      }
    }
    workingItems.push(...plannedSlotItems);
  }

  const coverage = planCoverage(foods, workingItems, targets);
  const totals = sumNutrients(foods, workingItems);
  const shortages = targets
    .filter(
      (target) =>
        target.key !== "water" &&
        planKeys.includes(target.key) &&
        (totals[target.key] / target.value) * 100 < 80
    )
    .map((target) => ({
      key: target.key,
      label: target.label,
      unit: target.unit,
      current: totals[target.key],
      target: target.value,
      percent: (totals[target.key] / target.value) * 100
    }));
  const nonPantryFoods = foods.filter(
    (food) =>
      !pantrySet.has(food.id) &&
      isFoodAllowed(food, profile) &&
      isPlannerEligible(food)
  );
  const rankedPurchaseSuggestions = getFoodSuggestions(
    nonPantryFoods,
    profile,
    totals,
    targets,
    favoriteFoodIds,
    recentFoodUsage,
    today,
    20
  );
  const purchaseSuggestions: typeof rankedPurchaseSuggestions = [];
  const usedSuggestionCategories = new Set<Food["category"]>();
  for (const suggestion of rankedPurchaseSuggestions) {
    if (usedSuggestionCategories.has(suggestion.food.category)) continue;
    usedSuggestionCategories.add(suggestion.food.category);
    purchaseSuggestions.push(suggestion);
    if (purchaseSuggestions.length === 5) break;
  }
  for (const suggestion of rankedPurchaseSuggestions) {
    if (purchaseSuggestions.length === 5) break;
    if (!purchaseSuggestions.some((entry) => entry.food.id === suggestion.food.id)) {
      purchaseSuggestions.push(suggestion);
    }
  }

  return {
    items: workingItems,
    coverage,
    shortages,
    purchaseSuggestions
  };
}

export interface FoodSubstitute {
  food: Food;
  reason: string;
  energyDelta: number;
  proteinDelta: number;
  fromPantry: boolean;
}

export function findFoodSubstitutes({
  target,
  foods,
  pantryFoodIds,
  profile,
  currentItems
}: {
  target: MealItem;
  foods: Food[];
  pantryFoodIds: string[];
  profile: Profile;
  currentItems: MealItem[];
}): FoodSubstitute[] {
  const targetFood = foods.find((food) => food.id === target.foodId);
  if (!targetFood) return [];
  const pantrySet = new Set(pantryFoodIds);
  const usedIds = new Set(
    currentItems
      .filter((item) => item.foodId !== target.foodId)
      .map((item) => item.foodId)
  );
  const targetServing = scaleNutrients(targetFood, targetFood.servingGrams);
  const compareKeys: NutrientKey[] = [
    "energy",
    "protein",
    "carbs",
    "fat",
    "fiber",
    "calcium",
    "iron",
    "vitaminC",
    "folate",
    "omega3"
  ];

  return foods
    .filter(
      (food) =>
        food.id !== target.foodId &&
        !usedIds.has(food.id) &&
        isFoodAllowed(food, profile) &&
        isPlannerEligible(food) &&
        (food.category === targetFood.category ||
          food.tags.some((tag) => targetFood.tags.includes(tag)))
    )
    .map((food) => {
      const serving = scaleNutrients(food, food.servingGrams);
      const distance = compareKeys.reduce((sum, key) => {
        const baseline = targetServing[key] ?? 0;
        const candidate = serving[key] ?? 0;
        const denominator = Math.max(Math.abs(baseline), Math.abs(candidate), 1);
        return sum + Math.abs(baseline - candidate) / denominator;
      }, 0);
      const pantryBoost = pantrySet.has(food.id) ? 1.2 : 0;
      const score = Math.max(0, 5 - distance) + pantryBoost;
      const reason = pantrySet.has(food.id)
        ? "现有食材，营养组成接近"
        : "营养组成接近，需要补货";
      return {
        food,
        reason,
        fromPantry: pantrySet.has(food.id),
        score,
        energyDelta: (serving.energy ?? 0) - (targetServing.energy ?? 0),
        proteinDelta: (serving.protein ?? 0) - (targetServing.protein ?? 0)
      };
    })
    .sort(
      (a, b) =>
        Number(b.fromPantry) - Number(a.fromPantry) || b.score - a.score
    )
    .slice(0, 5);
}

export function shortageLabel(shortage: PlanShortage): string {
  return `${shortage.label}还差约 ${formatNutrient(
    Math.max(0, shortage.target - shortage.current),
    nutrientMeta[shortage.key].decimals
  )} ${shortage.unit}`;
}
