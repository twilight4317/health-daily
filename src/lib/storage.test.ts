import { describe, expect, it } from "vitest";
import {
  CURRENT_SCHEMA_VERSION,
  LEGACY_STORAGE_KEY,
  createEmptyAppData,
  exportAppData,
  loadAppData,
  validateAppData
} from "./storage";

describe("app data validation", () => {
  it("accepts a valid exported backup and preserves unknown modules", () => {
    const data = createEmptyAppData();
    data.modules.futureModule = { enabled: true };
    const parsed = JSON.parse(exportAppData(data));
    const result = validateAppData(parsed);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.modules.futureModule).toEqual({ enabled: true });
    }
  });

  it("rejects unsupported schema versions", () => {
    const data = { ...createEmptyAppData(), schemaVersion: 99 };
    const result = validateAppData(data);
    expect(result.ok).toBe(false);
  });

  it("rejects incomplete imported data", () => {
    const result = validateAppData({ schemaVersion: 1, profile: {} });
    expect(result.ok).toBe(false);
  });

  it("migrates v1 data without losing profile or meals", () => {
    const legacy = {
      schemaVersion: 1,
      profile: {
        name: "旧档案",
        sex: "female",
        activity: "light",
        goal: "balanced",
        allergies: [],
        dislikes: [],
        onboardingComplete: true
      },
      preferences: {
        favoriteFoodIds: ["rice"],
        recentFoodUsage: {},
        hiddenModules: []
      },
      daily: {},
      meals: {
        "2026-11-27": {
          date: "2026-11-27",
          updatedAt: "2026-11-27T08:00:00.000Z",
          items: [{ foodId: "rice", grams: 150 }]
        }
      },
      modules: {},
      meta: {
        createdAt: "2026-11-01T00:00:00.000Z",
        updatedAt: "2026-11-01T00:00:00.000Z"
      }
    };
    const result = validateAppData(legacy);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(result.data.profile.name).toBe("旧档案");
      expect(result.data.preferences.favoriteWellnessIds).toEqual([]);
      expect(result.data.pantryFoodIds.length).toBeGreaterThan(5);
      expect(result.data.meals["2026-11-27"].items[0].slot).toBeDefined();
      expect(result.data.meals["2026-11-27"].items[0].source).toBe("manual");
    }
  });

  it("loads legacy local storage into the v2 shape", () => {
    const legacy = {
      schemaVersion: 1,
      profile: {
        name: "浏览器旧数据",
        sex: "unspecified",
        activity: "light",
        goal: "balanced",
        allergies: [],
        dislikes: [],
        onboardingComplete: true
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
        createdAt: "2026-11-01T00:00:00.000Z",
        updatedAt: "2026-11-01T00:00:00.000Z"
      }
    };
    const storage = {
      getItem: (key: string) =>
        key === LEGACY_STORAGE_KEY ? JSON.stringify(legacy) : null
    };
    const loaded = loadAppData(storage);
    expect(loaded.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(loaded.profile.name).toBe("浏览器旧数据");
    expect(loaded.pantryFoodIds.length).toBeGreaterThan(0);
  });
});
