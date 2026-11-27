import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import type {
  AppData,
  CustomFood,
  DailyState,
  MealItem,
  Preferences,
  Profile,
  WellnessItem
} from "../types";
import {
  createEmptyAppData,
  loadAppData,
  saveAppData
} from "../lib/storage";
import { toDateKey } from "../lib/date";

interface AppContextValue {
  data: AppData;
  today: string;
  completeOnboarding: (profile: Omit<Profile, "onboardingComplete">) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  updatePreferences: (patch: Partial<Preferences>) => void;
  updateDaily: (date: string, patch: Partial<DailyState>) => void;
  updateMeal: (date: string, items: MealItem[]) => void;
  toggleFavorite: (foodId: string) => void;
  toggleWellnessFavorite: (itemId: string) => void;
  recordFoodUsage: (foodIds: string[], date?: string) => void;
  addOrUpdateCustomFood: (food: CustomFood) => void;
  deleteCustomFood: (foodId: string) => void;
  togglePantryFood: (foodId: string) => void;
  addCustomWellnessItem: (item: WellnessItem) => void;
  logWellness: (date: string, item: WellnessItem) => void;
  removeWellnessLog: (date: string, logId: string) => void;
  replaceData: (data: AppData) => void;
  resetData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const today = useMemo(() => toDateKey(), []);

  useEffect(() => {
    setData((current) => saveAppData(current));
  }, [
    data.daily,
    data.meals,
    data.preferences,
    data.profile,
    data.modules,
    data.customFoods,
    data.customWellnessItems,
    data.pantryFoodIds,
    data.wellnessLogs
  ]);

  const completeOnboarding = useCallback(
    (profile: Omit<Profile, "onboardingComplete">) => {
      setData((current) => ({
        ...current,
        profile: { ...profile, onboardingComplete: true }
      }));
    },
    []
  );

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setData((current) => ({
      ...current,
      profile: { ...current.profile, ...patch, onboardingComplete: true }
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<Preferences>) => {
    setData((current) => ({
      ...current,
      preferences: { ...current.preferences, ...patch }
    }));
  }, []);

  const updateDaily = useCallback((date: string, patch: Partial<DailyState>) => {
    setData((current) => {
      const existing = current.daily[date] ?? {
        date,
        updatedAt: new Date().toISOString()
      };
      return {
        ...current,
        daily: {
          ...current.daily,
          [date]: {
            ...existing,
            ...patch,
            date,
            updatedAt: new Date().toISOString()
          }
        }
      };
    });
  }, []);

  const updateMeal = useCallback((date: string, items: MealItem[]) => {
    setData((current) => ({
      ...current,
      meals: {
        ...current.meals,
        [date]: {
          date,
          items,
          updatedAt: new Date().toISOString()
        }
      }
    }));
  }, []);

  const toggleFavorite = useCallback((foodId: string) => {
    setData((current) => {
      const currentFavorites = current.preferences.favoriteFoodIds;
      const favoriteFoodIds = currentFavorites.includes(foodId)
        ? currentFavorites.filter((id) => id !== foodId)
        : [...currentFavorites, foodId];
      return {
        ...current,
        preferences: { ...current.preferences, favoriteFoodIds }
      };
    });
  }, []);

  const toggleWellnessFavorite = useCallback((itemId: string) => {
    setData((current) => {
      const currentFavorites = current.preferences.favoriteWellnessIds;
      const favoriteWellnessIds = currentFavorites.includes(itemId)
        ? currentFavorites.filter((id) => id !== itemId)
        : [...currentFavorites, itemId];
      return {
        ...current,
        preferences: { ...current.preferences, favoriteWellnessIds }
      };
    });
  }, []);

  const recordFoodUsage = useCallback((foodIds: string[], date = toDateKey()) => {
    setData((current) => {
      const recentFoodUsage = { ...current.preferences.recentFoodUsage };
      for (const foodId of foodIds) {
        const previous = recentFoodUsage[foodId] ?? [];
        recentFoodUsage[foodId] = Array.from(new Set([...previous, date]))
          .sort()
          .slice(-30);
      }
      return {
        ...current,
        preferences: { ...current.preferences, recentFoodUsage }
      };
    });
  }, []);

  const addOrUpdateCustomFood = useCallback((food: CustomFood) => {
    setData((current) => {
      const exists = current.customFoods.some((item) => item.id === food.id);
      return {
        ...current,
        customFoods: exists
          ? current.customFoods.map((item) => (item.id === food.id ? food : item))
          : [...current.customFoods, food]
      };
    });
  }, []);

  const deleteCustomFood = useCallback((foodId: string) => {
    setData((current) => ({
      ...current,
      customFoods: current.customFoods.filter((food) => food.id !== foodId),
      pantryFoodIds: current.pantryFoodIds.filter((id) => id !== foodId),
      preferences: {
        ...current.preferences,
        favoriteFoodIds: current.preferences.favoriteFoodIds.filter(
          (id) => id !== foodId
        )
      }
    }));
  }, []);

  const togglePantryFood = useCallback((foodId: string) => {
    setData((current) => ({
      ...current,
      pantryFoodIds: current.pantryFoodIds.includes(foodId)
        ? current.pantryFoodIds.filter((id) => id !== foodId)
        : [...current.pantryFoodIds, foodId]
    }));
  }, []);

  const addCustomWellnessItem = useCallback((item: WellnessItem) => {
    setData((current) => ({
      ...current,
      customWellnessItems: current.customWellnessItems.some(
        (existing) => existing.id === item.id
      )
        ? current.customWellnessItems.map((existing) =>
            existing.id === item.id ? item : existing
          )
        : [...current.customWellnessItems, item]
    }));
  }, []);

  const logWellness = useCallback((date: string, item: WellnessItem) => {
    setData((current) => {
      const logs = current.wellnessLogs[date] ?? [];
      if (!item.addsWater) {
        const existing = logs.find(
          (log) => log.itemId === item.id && log.kind === "use"
        );
        if (existing) {
          return {
            ...current,
            wellnessLogs: {
              ...current.wellnessLogs,
              [date]: logs.filter((log) => log.id !== existing.id)
            }
          };
        }
      }

      const amountMl = item.addsWater ? 250 : undefined;
      const daily = current.daily[date] ?? {
        date,
        updatedAt: new Date().toISOString()
      };
      return {
        ...current,
        daily: item.addsWater
          ? {
              ...current.daily,
              [date]: {
                ...daily,
                waterMl: (daily.waterMl ?? 0) + 250,
                updatedAt: new Date().toISOString()
              }
            }
          : current.daily,
        wellnessLogs: {
          ...current.wellnessLogs,
          [date]: [
            ...logs,
            {
              id: crypto.randomUUID(),
              itemId: item.id,
              kind: item.addsWater ? "drink" : "use",
              amountMl,
              loggedAt: new Date().toISOString()
            }
          ]
        }
      };
    });
  }, []);

  const removeWellnessLog = useCallback((date: string, logId: string) => {
    setData((current) => ({
      ...current,
      wellnessLogs: {
        ...current.wellnessLogs,
        [date]: (current.wellnessLogs[date] ?? []).filter(
          (log) => log.id !== logId
        )
      }
    }));
  }, []);

  const replaceData = useCallback((nextData: AppData) => {
    setData(nextData);
  }, []);

  const resetData = useCallback(() => {
    setData(createEmptyAppData());
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      today,
      completeOnboarding,
      updateProfile,
      updatePreferences,
      updateDaily,
      updateMeal,
      toggleFavorite,
      toggleWellnessFavorite,
      recordFoodUsage,
      addOrUpdateCustomFood,
      deleteCustomFood,
      togglePantryFood,
      addCustomWellnessItem,
      logWellness,
      removeWellnessLog,
      replaceData,
      resetData
    }),
    [
      data,
      today,
      completeOnboarding,
      updateProfile,
      updatePreferences,
      updateDaily,
      updateMeal,
      toggleFavorite,
      toggleWellnessFavorite,
      recordFoodUsage,
      addOrUpdateCustomFood,
      deleteCustomFood,
      togglePantryFood,
      addCustomWellnessItem,
      logWellness,
      removeWellnessLog,
      replaceData,
      resetData
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppStore must be used inside AppProvider");
  }
  return context;
}
