import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import type { AppData, DailyState, MealItem, Preferences, Profile } from "../types";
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
  recordFoodUsage: (foodIds: string[], date?: string) => void;
  replaceData: (data: AppData) => void;
  resetData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const today = useMemo(() => toDateKey(), []);

  useEffect(() => {
    setData((current) => saveAppData(current));
  }, [data.daily, data.meals, data.preferences, data.profile, data.modules]);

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
      recordFoodUsage,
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
      recordFoodUsage,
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
