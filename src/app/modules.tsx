import type { LucideIcon } from "lucide-react";
import { CalendarHeart, ChartNoAxesCombined, Settings2, Utensils } from "lucide-react";
import { lazy, type ComponentType } from "react";

const TodayPage = lazy(() =>
  import("../features/today/TodayPage").then((module) => ({
    default: module.TodayPage
  }))
);
const NutritionPage = lazy(() =>
  import("../features/nutrition/NutritionPage").then((module) => ({
    default: module.NutritionPage
  }))
);
const TrendsPage = lazy(() =>
  import("../features/trends/TrendsPage").then((module) => ({
    default: module.TrendsPage
  }))
);
const SettingsPage = lazy(() =>
  import("../features/settings/SettingsPage").then((module) => ({
    default: module.SettingsPage
  }))
);

export interface AppModule {
  id: string;
  path: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  component: ComponentType;
  mobilePrimary: boolean;
}

export const appModules: AppModule[] = [
  {
    id: "today",
    path: "/",
    label: "今日",
    shortLabel: "今日",
    icon: CalendarHeart,
    component: TodayPage,
    mobilePrimary: true
  },
  {
    id: "nutrition",
    path: "/nutrition",
    label: "营养与搭配",
    shortLabel: "营养",
    icon: Utensils,
    component: NutritionPage,
    mobilePrimary: true
  },
  {
    id: "trends",
    path: "/trends",
    label: "趋势回顾",
    shortLabel: "趋势",
    icon: ChartNoAxesCombined,
    component: TrendsPage,
    mobilePrimary: true
  },
  {
    id: "settings",
    path: "/settings",
    label: "档案与设置",
    shortLabel: "设置",
    icon: Settings2,
    component: SettingsPage,
    mobilePrimary: true
  }
];
