import type { AppData, CustomFood, MealEntry, WellnessLog } from "../types";
import { DEFAULT_PANTRY_FOOD_IDS } from "../data/pantry";
import { inferMealSlot } from "./date";

export const STORAGE_KEY = "health-daily:app-data:v2";
export const LEGACY_STORAGE_KEY = "health-daily:app-data:v1";
export const CURRENT_SCHEMA_VERSION = 2;

export function createEmptyAppData(): AppData {
  const now = new Date().toISOString();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    profile: {
      name: "",
      sex: "unspecified",
      activity: "light",
      goal: "balanced",
      allergies: [],
      dislikes: [],
      onboardingComplete: false
    },
    preferences: {
      favoriteFoodIds: [],
      favoriteWellnessIds: [],
      recentFoodUsage: {},
      hiddenModules: []
    },
    daily: {},
    meals: {},
    pantryFoodIds: [...DEFAULT_PANTRY_FOOD_IDS],
    customFoods: [],
    customWellnessItems: [],
    wellnessLogs: {},
    modules: {},
    meta: {
      createdAt: now,
      updatedAt: now
    }
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return isObject(value);
}

function migrateMeals(value: unknown): Record<string, MealEntry> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, entry]) => isRecord(entry) && Array.isArray(entry.items))
      .map(([date, entry]) => {
        const meal = entry as Record<string, unknown>;
        const updatedAt =
          typeof meal.updatedAt === "string" ? meal.updatedAt : `${date}T12:00:00`;
        const items: MealEntry["items"] = (meal.items as unknown[])
          .filter(isRecord)
          .map((item) => ({
            foodId: String(item.foodId ?? ""),
            grams: Number(item.grams ?? 0),
            slot:
              item.slot === "breakfast" ||
              item.slot === "lunch" ||
              item.slot === "dinner" ||
              item.slot === "snack"
                ? item.slot
                : inferMealSlot(updatedAt),
            source:
              item.source === "auto"
                ? ("auto" as const)
                : ("manual" as const),
            foodName:
              typeof item.foodName === "string" ? item.foodName : undefined,
            emoji: typeof item.emoji === "string" ? item.emoji : undefined
          }))
          .filter((item) => item.foodId && item.grams > 0);
        return [
          date,
          {
            date,
            items,
            updatedAt
          } satisfies MealEntry
        ] as const;
      })
  );
}

function migrateWellnessLogs(value: unknown): Record<string, WellnessLog[]> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, logs]) => Array.isArray(logs))
      .map(([date, logs]) => {
        const parsedLogs: WellnessLog[] = (logs as unknown[])
          .filter(isRecord)
          .map((log) => ({
            id: String(log.id ?? crypto.randomUUID()),
            itemId: String(log.itemId ?? ""),
            kind:
              log.kind === "drink"
                ? ("drink" as const)
                : ("use" as const),
            amountMl:
              typeof log.amountMl === "number" ? log.amountMl : undefined,
            loggedAt:
              typeof log.loggedAt === "string"
                ? log.loggedAt
                : `${date}T12:00:00`
          }))
          .filter((log) => log.itemId);
        return [date, parsedLogs] as const;
      })
  );
}

function normalizeV2(value: Record<string, unknown>): AppData {
  const base = createEmptyAppData();
  const profile = isRecord(value.profile)
    ? { ...base.profile, ...value.profile }
    : base.profile;
  const preferences = isRecord(value.preferences)
    ? { ...base.preferences, ...value.preferences }
    : base.preferences;
  const customFoods = Array.isArray(value.customFoods)
    ? (value.customFoods as CustomFood[])
    : [];
  return {
    ...base,
    ...value,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    profile,
    preferences: {
      ...preferences,
      favoriteFoodIds: Array.isArray(preferences.favoriteFoodIds)
        ? preferences.favoriteFoodIds
        : [],
      favoriteWellnessIds: Array.isArray(preferences.favoriteWellnessIds)
        ? preferences.favoriteWellnessIds
        : [],
      recentFoodUsage: isRecord(preferences.recentFoodUsage)
        ? preferences.recentFoodUsage
        : {},
      hiddenModules: Array.isArray(preferences.hiddenModules)
        ? preferences.hiddenModules
        : []
    },
    daily: isRecord(value.daily) ? (value.daily as AppData["daily"]) : {},
    meals: migrateMeals(value.meals),
    pantryFoodIds: Array.isArray(value.pantryFoodIds)
      ? value.pantryFoodIds.filter((id): id is string => typeof id === "string")
      : [...DEFAULT_PANTRY_FOOD_IDS],
    customFoods,
    customWellnessItems: Array.isArray(value.customWellnessItems)
      ? (value.customWellnessItems as AppData["customWellnessItems"])
      : [],
    wellnessLogs: migrateWellnessLogs(value.wellnessLogs),
    modules: isRecord(value.modules) ? value.modules : {},
    meta: {
      ...base.meta,
      ...(isRecord(value.meta) ? value.meta : {})
    }
  };
}

export function validateAppData(value: unknown): { ok: true; data: AppData } | { ok: false; error: string } {
  if (!isObject(value)) {
    return { ok: false, error: "文件内容不是有效的健康数据对象。" };
  }
  if (value.schemaVersion !== 1 && value.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    return { ok: false, error: "数据版本不兼容，请使用当前版本导出的备份。" };
  }
  if (!isObject(value.profile) || !isObject(value.preferences)) {
    return { ok: false, error: "个人档案或偏好数据缺失。" };
  }
  if (!isObject(value.daily) || !isObject(value.meals) || !isObject(value.modules)) {
    return { ok: false, error: "记录数据格式不完整。" };
  }

  return {
    ok: true,
    data: normalizeV2(value)
  };
}

export function loadAppData(storage: Pick<Storage, "getItem"> = localStorage): AppData {
  try {
    const raw =
      storage.getItem(STORAGE_KEY) ?? storage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createEmptyAppData();
    const result = validateAppData(JSON.parse(raw));
    return result.ok ? result.data : createEmptyAppData();
  } catch {
    return createEmptyAppData();
  }
}

export function saveAppData(
  data: AppData,
  storage: Pick<Storage, "setItem"> = localStorage
): AppData {
  const next = {
    ...data,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    meta: { ...data.meta, updatedAt: new Date().toISOString() }
  };
  storage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function exportAppData(data: AppData): string {
  return JSON.stringify(
    {
      ...data,
      exportedAt: new Date().toISOString(),
      app: "健康日常"
    },
    null,
    2
  );
}
