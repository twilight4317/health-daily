import type { AppData } from "../types";

export const STORAGE_KEY = "health-daily:app-data:v1";
export const CURRENT_SCHEMA_VERSION = 1;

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
      recentFoodUsage: {},
      hiddenModules: []
    },
    daily: {},
    meals: {},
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

export function validateAppData(value: unknown): { ok: true; data: AppData } | { ok: false; error: string } {
  if (!isObject(value)) {
    return { ok: false, error: "文件内容不是有效的健康数据对象。" };
  }
  if (value.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    return { ok: false, error: "数据版本不兼容，请使用当前版本导出的备份。" };
  }
  if (!isObject(value.profile) || !isObject(value.preferences)) {
    return { ok: false, error: "个人档案或偏好数据缺失。" };
  }
  if (!isObject(value.daily) || !isObject(value.meals) || !isObject(value.modules)) {
    return { ok: false, error: "记录数据格式不完整。" };
  }

  const base = createEmptyAppData();
  const data = value as unknown as AppData;
  return {
    ok: true,
    data: {
      ...base,
      ...data,
      profile: { ...base.profile, ...data.profile },
      preferences: { ...base.preferences, ...data.preferences },
      daily: data.daily ?? {},
      meals: data.meals ?? {},
      modules: data.modules ?? {},
      meta: { ...base.meta, ...data.meta }
    }
  };
}

export function loadAppData(storage: Pick<Storage, "getItem"> = localStorage): AppData {
  try {
    const raw = storage.getItem(STORAGE_KEY);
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
