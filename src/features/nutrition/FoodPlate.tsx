import { forwardRef } from "react";
import type { Food, MealItem, MealSlot } from "../../types";
import { mealSlotMeta, mealSlots } from "../../lib/mealPlanner";

interface FoodPlateProps {
  items: MealItem[];
  foods: Food[];
  activeKey?: string;
  onSelect: (item: MealItem, index: number) => void;
}

function itemKey(item: MealItem): string {
  return `${item.slot ?? "snack"}-${item.foodId}`;
}

export const FoodPlate = forwardRef<HTMLDivElement, FoodPlateProps>(
  function FoodPlate({ items, foods, activeKey, onSelect }, ref) {
    const foodById = new Map(foods.map((food) => [food.id, food]));

    return (
      <div className="plate-stage">
        <div className="plate-shadow" aria-hidden="true" />
        <div className="white-plate" ref={ref} aria-label="今日白色餐盘">
          <div className="plate-center-mark" aria-hidden="true">
            <span>今日</span>
            <strong>餐盘</strong>
          </div>
          {mealSlots.map((slot: MealSlot) => {
            const slotItems = items.filter((item) => item.slot === slot);
            return (
              <div
                className={`plate-quadrant plate-${slot}${slotItems.length ? " has-food" : ""}`}
                key={slot}
                data-plate-slot={slot}
              >
                <span className="plate-slot-label">
                  {mealSlotMeta[slot].emoji} {mealSlotMeta[slot].label}
                </span>
                <div className="plate-tokens">
                  {slotItems.map((item, index) => {
                    const food = foodById.get(item.foodId);
                    const key = itemKey(item);
                    return (
                      <button
                        type="button"
                        className={`plate-token${activeKey === key ? " is-active" : ""}`}
                        key={key}
                        onClick={() => onSelect(item, index)}
                        aria-label={`调整${item.foodName ?? food?.name ?? "食物"}`}
                      >
                        <span>{item.emoji ?? food?.emoji ?? "🥣"}</span>
                        <small>
                          {item.foodName ?? food?.name ?? "自定义食物"}
                          <em>{Math.round(item.grams)}g</em>
                        </small>
                      </button>
                    );
                  })}
                  {slotItems.length === 0 && (
                    <span className="plate-empty-slot">等待搭配</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);

export function plateItemKey(item: MealItem, index: number): string {
  return itemKey(item);
}
