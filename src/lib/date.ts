export function toDateKey(date = new Date()): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function formatDateLong(dateKey: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "long"
  }).format(new Date(`${dateKey}T12:00:00`));
}

export function formatDateShort(dateKey: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric"
  }).format(new Date(`${dateKey}T12:00:00`));
}

export function shiftDate(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function getLastDays(count: number, endDate = toDateKey()): string[] {
  return Array.from({ length: count }, (_, index) => shiftDate(endDate, index - count + 1));
}

export function getWeekStart(dateKey = toDateKey()): string {
  const date = new Date(`${dateKey}T12:00:00`);
  const day = date.getDay() || 7;
  return shiftDate(dateKey, 1 - day);
}

export function inferMealSlot(value: Date | string = new Date()): "breakfast" | "lunch" | "dinner" | "snack" {
  const date = typeof value === "string" ? new Date(value) : value;
  const hour = date.getHours();
  if (hour < 10) return "breakfast";
  if (hour < 15) return "lunch";
  if (hour < 21) return "dinner";
  return "snack";
}
