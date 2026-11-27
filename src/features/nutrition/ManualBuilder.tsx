import { useMemo, useState } from "react";
import {
  Check,
  CirclePlus,
  Minus,
  Search,
  Sparkles,
  Star,
  Trash2,
  UtensilsCrossed
} from "lucide-react";
import { useAppStore } from "../../store/AppStore";
import { foodCategories, foods } from "../../data/foods";
import type { Food, FoodCategory, MealItem, MealSlot } from "../../types";
import { inferMealSlot } from "../../lib/date";
import {
  calculateTargets,
  formatNutrient,
  getFoodSuggestions,
  mealBuilderKeys,
  nutrientMeta,
  percentage,
  sumNutrients
} from "../../lib/nutrition";
import { mealSlotMeta, mealSlots } from "../../lib/mealPlanner";
import { ProgressBar } from "../../components/ProgressBar";
import { ProgressRing } from "../../components/ProgressRing";

export function ManualBuilder({ dateKey }: { dateKey: string }) {
  const { data, updateMeal, toggleFavorite, recordFoodUsage } = useAppStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FoodCategory | "all">("all");
  const [activeSlot, setActiveSlot] = useState<MealSlot>(
    inferMealSlot(new Date(`${dateKey}T12:00:00`))
  );
  const allFoods = useMemo(
    () => [...foods, ...data.customFoods],
    [data.customFoods]
  );
  const foodById = useMemo(
    () => new Map(allFoods.map((food) => [food.id, food])),
    [allFoods]
  );
  const targets = useMemo(() => calculateTargets(data.profile), [data.profile]);
  const targetMap = useMemo(
    () => Object.fromEntries(targets.map((target) => [target.key, target])),
    [targets]
  );
  const items = data.meals[dateKey]?.items ?? [];
  const totals = useMemo(
    () => sumNutrients(allFoods, items),
    [allFoods, items]
  );
  const filteredFoods = allFoods.filter((food) => {
    const categoryMatch = category === "all" || food.category === category;
    const searchable = `${food.name} ${food.tags.join(" ")} ${food.benefit}`;
    return categoryMatch && searchable.includes(query.trim());
  });
  const suggestions = useMemo(
    () =>
      getFoodSuggestions(
        allFoods,
        data.profile,
        totals,
        targets,
        data.preferences.favoriteFoodIds,
        data.preferences.recentFoodUsage,
        dateKey
      ),
    [
      allFoods,
      data.profile,
      totals,
      targets,
      data.preferences.favoriteFoodIds,
      data.preferences.recentFoodUsage,
      dateKey
    ]
  );

  function commit(nextItems: MealItem[], usedIds: string[] = []) {
    updateMeal(dateKey, nextItems);
    if (usedIds.length) recordFoodUsage(usedIds, dateKey);
  }

  function addFood(food: Food) {
    const existing = items.find(
      (item) => item.foodId === food.id && item.slot === activeSlot
    );
    commit(
      existing
        ? items.map((item) =>
            item.foodId === food.id && item.slot === activeSlot
              ? { ...item, grams: item.grams + food.servingGrams }
              : item
          )
        : [
            ...items,
            {
              foodId: food.id,
              foodName: food.name,
              emoji: food.emoji,
              grams: food.servingGrams,
              slot: activeSlot,
              source: "manual" as const
            }
          ],
      [food.id]
    );
  }

  function updateItem(item: MealItem, patch: Partial<MealItem>) {
    commit(
      items.map((entry) =>
        entry.foodId === item.foodId && entry.slot === item.slot
          ? { ...entry, ...patch }
          : entry
      )
    );
  }

  function removeItem(item: MealItem) {
    commit(
      items.filter(
        (entry) =>
          !(entry.foodId === item.foodId && entry.slot === item.slot)
      )
    );
  }

  return (
    <div className="builder-layout">
      <section className="panel builder-food-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">手动搭配</p>
            <h2>一份一份加入餐盘</h2>
          </div>
          <span className="subtle-meta">{filteredFoods.length} 种</span>
        </div>
        <div className="lazy-slot-picker">
          {mealSlots.map((slot) => (
            <button
              type="button"
              key={slot}
              className={activeSlot === slot ? "is-active" : ""}
              onClick={() => setActiveSlot(slot)}
            >
              <span>{mealSlotMeta[slot].emoji}</span>
              {mealSlotMeta[slot].label}
            </button>
          ))}
        </div>
        <div className="search-box">
          <Search size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索全部食物"
            aria-label="搜索食物"
          />
        </div>
        <div className="category-scroll">
          {foodCategories.map((entry) => (
            <button
              type="button"
              key={entry.id}
              className={category === entry.id ? "is-active" : ""}
              onClick={() => setCategory(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <div className="food-result-list">
          {filteredFoods.map((food) => {
            const isFavorite = data.preferences.favoriteFoodIds.includes(food.id);
            return (
              <article className="food-result" key={food.id}>
                <span className="food-emoji">{food.emoji}</span>
                <div className="food-result-copy">
                  <div>
                    <strong>{food.name}</strong>
                    <span>
                      {food.servingLabel} · {food.servingGrams} g
                    </span>
                  </div>
                  <p>{food.benefit}</p>
                </div>
                <button
                  className={`icon-button favorite-button${isFavorite ? " is-favorite" : ""}`}
                  type="button"
                  onClick={() => toggleFavorite(food.id)}
                  aria-label={isFavorite ? `取消收藏${food.name}` : `收藏${food.name}`}
                  title={isFavorite ? "取消收藏" : "收藏"}
                >
                  <Star size={17} fill={isFavorite ? "currentColor" : "none"} />
                </button>
                <button
                  className="icon-button add-food-button"
                  type="button"
                  onClick={() => addFood(food)}
                  aria-label={`添加${food.name}`}
                  title={`添加${food.name}`}
                >
                  <CirclePlus size={19} />
                </button>
              </article>
            );
          })}
          {filteredFoods.length === 0 && (
            <div className="empty-state">
              <Search size={22} />
              <p>没有找到匹配的食物</p>
            </div>
          )}
        </div>
      </section>

      <aside className="builder-side">
        <section className="panel builder-summary">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">今日餐盘</p>
              <h2>{items.length} 种食物</h2>
            </div>
            {items.length > 0 && (
              <button
                className="icon-button"
                type="button"
                onClick={() => commit([])}
                aria-label="清空今日餐盘"
                title="清空今日餐盘"
              >
                <Trash2 size={17} />
              </button>
            )}
          </div>
          <div className="builder-ring-row">
            <ProgressRing
              value={percentage(totals.energy, targetMap.energy?.value ?? 1)}
              size={104}
              stroke={8}
            >
              <strong>{formatNutrient(totals.energy)}</strong>
              <span>kcal</span>
            </ProgressRing>
            <div>
              <strong>
                {Math.round(
                  percentage(totals.energy, targetMap.energy?.value ?? 1)
                )}
                %
              </strong>
              <span>今日能量参考</span>
            </div>
          </div>
          <div className="builder-nutrients">
            {mealBuilderKeys.slice(1, 7).map((key) => (
              <div className="builder-nutrient-row" key={key}>
                <div>
                  <span>{nutrientMeta[key].label}</span>
                  <strong>
                    {formatNutrient(totals[key], nutrientMeta[key].decimals)}
                    <small>
                      {" "}
                      / {formatNutrient(targetMap[key]?.value ?? 0)}{" "}
                      {nutrientMeta[key].unit}
                    </small>
                  </strong>
                </div>
                <ProgressBar
                  value={totals[key]}
                  target={targetMap[key]?.value ?? 1}
                  compact
                />
              </div>
            ))}
          </div>
        </section>

        <section className="panel selected-foods">
          <div className="panel-heading">
            <h2>已选食物</h2>
          </div>
          {items.length > 0 ? (
            <div className="selected-list">
              {items.map((item) => {
                const food = foodById.get(item.foodId);
                return (
                  <div
                    className="selected-food manual-selected-food"
                    key={`${item.slot}-${item.foodId}`}
                  >
                    <span>{item.emoji ?? food?.emoji ?? "🥣"}</span>
                    <div>
                      <strong>{item.foodName ?? food?.name ?? "自定义食物"}</strong>
                      <select
                        value={item.slot ?? "snack"}
                        onChange={(event) =>
                          updateItem(item, {
                            slot: event.target.value as MealSlot
                          })
                        }
                        aria-label="餐次"
                      >
                        {mealSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {mealSlotMeta[slot].label}
                          </option>
                        ))}
                      </select>
                      <label>
                        <input
                          type="number"
                          min="1"
                          max="2000"
                          value={item.grams}
                          onChange={(event) =>
                            updateItem(item, {
                              grams: Math.max(1, Number(event.target.value))
                            })
                          }
                          aria-label={`${food?.name ?? item.foodName}克数`}
                        />
                        <small>g</small>
                      </label>
                    </div>
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => removeItem(item)}
                      aria-label={`移除${food?.name ?? item.foodName}`}
                      title="移除"
                    >
                      <Minus size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <UtensilsCrossed size={24} />
              <p>从左侧挑几样食物</p>
            </div>
          )}
        </section>

        <section className="panel suggestion-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">智能建议</p>
              <h2>补齐今天的缺口</h2>
            </div>
            <Sparkles size={19} />
          </div>
          <div className="suggestion-list">
            {suggestions.slice(0, 4).map(({ food, reason }) => (
              <button
                type="button"
                className="suggestion-row"
                key={food.id}
                onClick={() => addFood(food)}
              >
                <span>{food.emoji}</span>
                <div>
                  <strong>{food.name}</strong>
                  <small>
                    {reason} · {food.servingGrams} g
                  </small>
                </div>
                <CirclePlus size={17} />
              </button>
            ))}
            {suggestions.length === 0 && (
              <div className="suggestion-complete">
                <Check size={18} />
                <span>今天的营养已经很丰富</span>
              </div>
            )}
          </div>
        </section>
      </aside>
    </div>
  );
}
