export type Sex = "female" | "male" | "unspecified";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "high";
export type HealthGoal = "balanced" | "lose" | "gain" | "maintain";

export type Mood = "低落" | "平静" | "轻松" | "愉快" | "疲惫";

export type FoodCategory =
  | "staple"
  | "vegetable"
  | "fruit"
  | "protein"
  | "dairy-nut"
  | "drink-other";

export type NutrientKey =
  | "energy"
  | "protein"
  | "carbs"
  | "fat"
  | "fiber"
  | "water"
  | "calcium"
  | "iron"
  | "zinc"
  | "vitaminA"
  | "vitaminC"
  | "vitaminD"
  | "vitaminB12"
  | "folate"
  | "omega3";

export type Nutrients = Partial<Record<NutrientKey, number>>;

export interface Food {
  id: string;
  name: string;
  category: FoodCategory;
  emoji: string;
  servingLabel: string;
  servingGrams: number;
  nutrients: Nutrients;
  benefit: string;
  tags: string[];
  allergens: string[];
  note?: string;
}

export interface Profile {
  name: string;
  birthYear?: number;
  sex: Sex;
  heightCm?: number;
  weightKg?: number;
  activity: ActivityLevel;
  goal: HealthGoal;
  allergies: string[];
  dislikes: string[];
  onboardingComplete: boolean;
}

export interface Preferences {
  favoriteFoodIds: string[];
  recentFoodUsage: Record<string, string[]>;
  hiddenModules: string[];
}

export interface DailyState {
  date: string;
  sleepHours?: number;
  waterMl?: number;
  steps?: number;
  mood?: Mood;
  energy?: number;
  bodyNote?: string;
  updatedAt: string;
}

export interface MealItem {
  foodId: string;
  grams: number;
}

export interface MealEntry {
  date: string;
  items: MealItem[];
  updatedAt: string;
}

export interface AppData {
  schemaVersion: number;
  profile: Profile;
  preferences: Preferences;
  daily: Record<string, DailyState>;
  meals: Record<string, MealEntry>;
  modules: Record<string, unknown>;
  meta: {
    createdAt: string;
    updatedAt: string;
  };
}

export interface NutrientTarget {
  key: NutrientKey;
  label: string;
  shortLabel: string;
  unit: string;
  value: number;
  decimals: number;
  note: string;
}

export interface WeeklyTarget {
  id: string;
  label: string;
  targetGrams: number;
  unit: string;
  description: string;
  tags: string[];
  color: string;
}
