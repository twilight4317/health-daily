import type {
  ActivityLevel,
  Food,
  HealthGoal,
  MealItem,
  NutrientKey,
  NutrientTarget,
  Nutrients,
  Profile,
  Sex,
  WeeklyTarget
} from "../types";

export const nutrientMeta: Record<
  NutrientKey,
  { label: string; shortLabel: string; unit: string; decimals: number }
> = {
  energy: { label: "能量", shortLabel: "能量", unit: "kcal", decimals: 0 },
  protein: { label: "蛋白质", shortLabel: "蛋白质", unit: "g", decimals: 0 },
  carbs: { label: "碳水化合物", shortLabel: "碳水", unit: "g", decimals: 0 },
  fat: { label: "脂肪", shortLabel: "脂肪", unit: "g", decimals: 0 },
  fiber: { label: "膳食纤维", shortLabel: "纤维", unit: "g", decimals: 0 },
  water: { label: "饮水", shortLabel: "饮水", unit: "ml", decimals: 0 },
  calcium: { label: "钙", shortLabel: "钙", unit: "mg", decimals: 0 },
  iron: { label: "铁", shortLabel: "铁", unit: "mg", decimals: 1 },
  zinc: { label: "锌", shortLabel: "锌", unit: "mg", decimals: 1 },
  vitaminA: { label: "维生素 A", shortLabel: "维 A", unit: "μgRAE", decimals: 0 },
  vitaminC: { label: "维生素 C", shortLabel: "维 C", unit: "mg", decimals: 0 },
  vitaminD: { label: "维生素 D", shortLabel: "维 D", unit: "μg", decimals: 1 },
  vitaminB12: { label: "维生素 B12", shortLabel: "维 B12", unit: "μg", decimals: 1 },
  folate: { label: "叶酸", shortLabel: "叶酸", unit: "μg", decimals: 0 },
  omega3: { label: "Omega-3", shortLabel: "Omega-3", unit: "g", decimals: 1 }
};

export const macroKeys: NutrientKey[] = ["energy", "protein", "carbs", "fat", "fiber"];

export const mealBuilderKeys: NutrientKey[] = [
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

const activityFactor: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  high: 1.725
};

function round(value: number, decimals = 0): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function ageFromBirthYear(birthYear?: number): number {
  if (!birthYear) return 30;
  const age = new Date().getFullYear() - birthYear;
  return Math.max(18, Math.min(80, age));
}

function sexAdjustment(sex: Sex): number {
  if (sex === "male") return 5;
  if (sex === "female") return -161;
  return -78;
}

function makeTarget(
  key: NutrientKey,
  value: number,
  note: string
): NutrientTarget {
  const meta = nutrientMeta[key];
  return {
    key,
    label: meta.label,
    shortLabel: meta.shortLabel,
    unit: meta.unit,
    decimals: meta.decimals,
    value: round(value, meta.decimals),
    note
  };
}

export function calculateTargets(profile: Profile): NutrientTarget[] {
  const weight = profile.weightKg || 60;
  const height = profile.heightCm || 165;
  const age = ageFromBirthYear(profile.birthYear);
  const bmr = 10 * weight + 6.25 * height - 5 * age + sexAdjustment(profile.sex);
  const maintenance = bmr * activityFactor[profile.activity];
  const goalFactor: Record<HealthGoal, number> = {
    balanced: 1,
    maintain: 1,
    lose: 0.9,
    gain: 1.1
  };
  const energy = Math.max(1200, maintenance * goalFactor[profile.goal]);
  const proteinPerKg: Record<HealthGoal, number> = {
    balanced: 1.1,
    maintain: 1,
    lose: 1.4,
    gain: 1.6
  };
  const iron =
    profile.sex === "female" && age < 50 ? 20 : profile.sex === "male" ? 12 : 16;
  const zinc = profile.sex === "male" ? 12.5 : profile.sex === "female" ? 7.5 : 10;
  const vitaminA = profile.sex === "male" ? 800 : profile.sex === "female" ? 700 : 750;
  const omega3 = profile.sex === "male" ? 1.6 : 1.1;
  const calcium = age >= 50 ? 1000 : 800;

  return [
    makeTarget("energy", energy, "按基础代谢、活动量和目标估算"),
    makeTarget("protein", weight * proteinPerKg[profile.goal], "按体重与当前目标估算"),
    makeTarget("carbs", (energy * 0.52) / 4, "约占总能量 50%–55%"),
    makeTarget("fat", (energy * 0.28) / 9, "约占总能量 25%–30%"),
    makeTarget("fiber", 26, "以全谷物、豆类和蔬果为主"),
    makeTarget("water", Math.max(1500, Math.min(3000, weight * 35)), "饮水量可随天气和运动调整"),
    makeTarget("calcium", calcium, "奶类、豆制品和深绿色蔬菜"),
    makeTarget("iron", iron, "动物性铁与维生素 C 同食更有利吸收"),
    makeTarget("zinc", zinc, "肉类、海产品和坚果"),
    makeTarget("vitaminA", vitaminA, "深色蔬菜与动物性食物"),
    makeTarget("vitaminC", 100, "新鲜蔬果"),
    makeTarget("vitaminD", 10, "日晒与鱼类、蛋黄"),
    makeTarget("vitaminB12", 2.4, "主要来自动物性食物"),
    makeTarget("folate", 400, "深绿色叶菜与豆类"),
    makeTarget("omega3", omega3, "鱼类、核桃和亚麻籽")
  ];
}

export function targetRecord(targets: NutrientTarget[]): Record<NutrientKey, number> {
  return Object.fromEntries(targets.map((target) => [target.key, target.value])) as Record<
    NutrientKey,
    number
  >;
}

export function scaleNutrients(food: Food, grams: number): Nutrients {
  const scale = Math.max(0, grams) / 100;
  return Object.fromEntries(
    Object.entries(food.nutrients).map(([key, value]) => [key, (value ?? 0) * scale])
  ) as Nutrients;
}

export function sumNutrients(foods: Food[], items: MealItem[]): Record<NutrientKey, number> {
  const foodsById = new Map(foods.map((food) => [food.id, food]));
  const total = Object.fromEntries(
    Object.keys(nutrientMeta).map((key) => [key, 0])
  ) as Record<NutrientKey, number>;

  for (const item of items) {
    const food = foodsById.get(item.foodId);
    if (!food) continue;
    const scaled = scaleNutrients(food, item.grams);
    for (const [key, value] of Object.entries(scaled)) {
      total[key as NutrientKey] += value ?? 0;
    }
  }

  return total;
}

export function formatNutrient(value: number, decimals = 0): string {
  return new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals
  }).format(value);
}

export function percentage(value: number, target: number): number {
  if (!target) return 0;
  return Math.max(0, Math.min(999, (value / target) * 100));
}

export const weeklyTargets: WeeklyTarget[] = [
  {
    id: "fish",
    label: "鱼类与海鲜",
    targetGrams: 350,
    unit: "g / 周",
    description: "分 2 次左右，优先清蒸、炖煮或烤制。",
    tags: ["鱼类", "海鲜"],
    color: "#3f7f78"
  },
  {
    id: "legume",
    label: "豆类与豆制品",
    targetGrams: 350,
    unit: "g / 周",
    description: "豆腐、豆浆、毛豆和杂豆轮换出现。",
    tags: ["豆类"],
    color: "#c98954"
  },
  {
    id: "darkVeg",
    label: "深色蔬菜",
    targetGrams: 1500,
    unit: "g / 周",
    description: "菠菜、油菜、西兰花等每天换一种。",
    tags: ["深色蔬菜"],
    color: "#557c4c"
  },
  {
    id: "nut",
    label: "坚果与种子",
    targetGrams: 70,
    unit: "g / 周",
    description: "选择原味坚果，分成小份更易控制。",
    tags: ["坚果", "种子"],
    color: "#a66b4f"
  },
  {
    id: "dairy",
    label: "奶类",
    targetGrams: 2100,
    unit: "g / 周",
    description: "牛奶、无糖酸奶等，按自身耐受选择。",
    tags: ["乳制品"],
    color: "#7898a3"
  }
];

export function calculateWeeklyProgress(
  foods: Food[],
  meals: Record<string, { items: MealItem[] }>,
  dateKeys: string[]
): Record<string, number> {
  const foodsById = new Map(foods.map((food) => [food.id, food]));
  const totals = Object.fromEntries(weeklyTargets.map((target) => [target.id, 0])) as Record<
    string,
    number
  >;

  for (const date of dateKeys) {
    for (const item of meals[date]?.items ?? []) {
      const food = foodsById.get(item.foodId);
      if (!food) continue;
      for (const target of weeklyTargets) {
        if (target.tags.some((tag) => food.tags.includes(tag))) {
          totals[target.id] += item.grams;
        }
      }
    }
  }

  return totals;
}

export function getFoodSuggestions(
  foods: Food[],
  profile: Profile,
  current: Record<NutrientKey, number>,
  targets: NutrientTarget[],
  favoriteIds: string[],
  recentUsage: Record<string, string[]>,
  today: string,
  limit = 5
): Array<{ food: Food; reason: string; score: number }> {
  const targetMap = targetRecord(targets);
  const searchableRestrictions = [...profile.allergies, ...profile.dislikes].filter(Boolean);
  const favoriteSet = new Set(favoriteIds);
  const recentThreshold = new Date(`${today}T12:00:00`);
  const isRestricted = (food: Food) => {
    const restrictionText = `${food.name} ${food.tags.join(" ")} ${food.allergens.join(" ")}`;
    return searchableRestrictions.some((restriction) =>
      restrictionText.toLowerCase().includes(restriction.toLowerCase())
    );
  };

  if (mealBuilderKeys.every((key) => (current[key] ?? 0) < 1)) {
    const starterReasons: Record<string, string> = {
      egg: "优质蛋白起点",
      broccoli: "补充纤维与维生素 C",
      salmon: "补充 Omega-3",
      oats: "补充膳食纤维",
      tofu: "补充植物蛋白"
    };
    return ["egg", "broccoli", "salmon", "oats", "tofu"]
      .map((id) => foods.find((food) => food.id === id))
      .filter((food): food is Food => Boolean(food) && !isRestricted(food!))
      .map((food, index) => ({
        food,
        reason: starterReasons[food.id],
        score: 1 - index * 0.05
      }))
      .slice(0, limit);
  }

  recentThreshold.setDate(recentThreshold.getDate() - 3);
  const gapWeights: Partial<Record<NutrientKey, number>> = {
    protein: 1.35,
    carbs: 0.55,
    fiber: 1.15,
    calcium: 1,
    iron: 1.05,
    vitaminC: 1.2,
    folate: 1.05,
    omega3: 0.8
  };

  return foods
    .filter((food) => !isRestricted(food))
    .map((food) => {
      const servingNutrients = scaleNutrients(food, food.servingGrams);
      const gaps = (Object.keys(gapWeights) as NutrientKey[])
        .map((key) => {
          const gap = Math.max(0, targetMap[key] - current[key]);
          const contribution = servingNutrients[key] ?? 0;
          return {
            key,
            ratio: targetMap[key] ? (contribution / targetMap[key]) * 100 : 0,
            normalizedGap: targetMap[key] ? gap / targetMap[key] : 0,
            weight: gapWeights[key] ?? 1
          };
        })
        .filter((gap) => gap.normalizedGap > 0.08);

      const nutrientScore = gaps.reduce(
        (sum, gap) =>
          sum +
          Math.min(0.7, gap.ratio / 18) *
            Math.min(1, gap.normalizedGap * 1.25) *
            gap.weight,
        0
      );
      const favoriteBoost = favoriteSet.has(food.id) ? 0.18 : 0;
      const recentlyUsed = (recentUsage[food.id] ?? []).some(
        (date) => new Date(`${date}T12:00:00`) >= recentThreshold
      );
      const varietyBoost = recentlyUsed ? -0.22 : 0.12;
      const densityPenalty = Math.min(0.28, (food.nutrients.energy ?? 0) / 2200);
      const score = nutrientScore + favoriteBoost + varietyBoost - densityPenalty;
      const bestGap = gaps.sort(
        (a, b) => b.normalizedGap * b.weight - a.normalizedGap * a.weight
      )[0];
      const reason = bestGap
        ? `补充${nutrientMeta[bestGap.key].shortLabel}`
        : favoriteSet.has(food.id)
          ? "常吃且适合今天"
          : "增加食物多样性";

      return { food, reason, score };
    })
    .filter((suggestion) => suggestion.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
