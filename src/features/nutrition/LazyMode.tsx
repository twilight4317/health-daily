import { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CirclePlus,
  Minus,
  RefreshCw,
  Search,
  ShoppingBasket,
  Sparkles,
  Star,
  Store,
  X
} from "lucide-react";
import { useAppStore } from "../../store/AppStore";
import { foodCategories, foods } from "../../data/foods";
import type {
  Food,
  FoodCategory,
  MealItem,
  MealSlot,
  NutrientKey
} from "../../types";
import { inferMealSlot, toDateKey } from "../../lib/date";
import {
  calculateTargets,
  formatNutrient,
  getFoodSuggestions,
  nutrientMeta,
  percentage,
  sumNutrients
} from "../../lib/nutrition";
import {
  buildDailyPlan,
  findFoodSubstitutes,
  isFoodAllowed,
  isPlannerEligible,
  mealSlotMeta,
  mealSlots
} from "../../lib/mealPlanner";
import { ProgressBar } from "../../components/ProgressBar";
import { FoodPlate } from "./FoodPlate";

const relevantKeys: NutrientKey[] = [
  "energy",
  "protein",
  "fat",
  "fiber",
  "calcium",
  "iron",
  "vitaminC"
];

export function LazyMode({ dateKey }: { dateKey: string }) {
  const {
    data,
    updateMeal,
    toggleFavorite,
    togglePantryFood,
    recordFoodUsage
  } = useAppStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FoodCategory | "all">("all");
  const [activeSlot, setActiveSlot] = useState<MealSlot>(
    inferMealSlot(new Date(`${dateKey}T12:00:00`))
  );
  const [activeKey, setActiveKey] = useState<string>();
  const [substituteKey, setSubstituteKey] = useState<string>();
  const [notice, setNotice] = useState("");
  const [generating, setGenerating] = useState(false);
  const plateRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef(new Map<string, HTMLElement>());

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
  const pantryFoods = useMemo(
    () =>
      data.pantryFoodIds
        .map((id) => foodById.get(id))
        .filter((food): food is Food => Boolean(food)),
    [data.pantryFoodIds, foodById]
  );
  const filteredFoods = pantryFoods.filter((food) => {
    const categoryMatch = category === "all" || food.category === category;
    const searchable = `${food.name} ${food.tags.join(" ")} ${food.benefit}`;
    return categoryMatch && searchable.includes(query.trim());
  });
  const shortages = targets.filter(
    (target) =>
      target.key !== "water" &&
      relevantKeys.includes(target.key) &&
      percentage(totals[target.key], target.value) < 80
  );
  const activeItem = items.find(
    (item) => `${item.slot ?? "snack"}-${item.foodId}` === activeKey
  );
  const substituteItem = items.find(
    (item) => `${item.slot ?? "snack"}-${item.foodId}` === substituteKey
  );
  const substituteFood = substituteItem
    ? foodById.get(substituteItem.foodId)
    : undefined;
  const substitutes = useMemo(
    () =>
      substituteItem
        ? findFoodSubstitutes({
            target: substituteItem,
            foods: allFoods,
            pantryFoodIds: data.pantryFoodIds,
            profile: data.profile,
            currentItems: items
          })
        : [],
    [
      substituteItem,
      allFoods,
      data.pantryFoodIds,
      data.profile,
      items
    ]
  );
  const purchaseSuggestions = useMemo(() => {
    if (!items.length || !shortages.length) return [];
    const nonPantryFoods = allFoods.filter(
      (food) =>
        !data.pantryFoodIds.includes(food.id) &&
        isFoodAllowed(food, data.profile) &&
        isPlannerEligible(food)
    );
    const ranked = getFoodSuggestions(
      nonPantryFoods,
      data.profile,
      totals,
      targets,
      data.preferences.favoriteFoodIds,
      data.preferences.recentFoodUsage,
      dateKey,
      20
    );
    const diverse: typeof ranked = [];
    const categories = new Set<string>();
    for (const suggestion of ranked) {
      if (categories.has(suggestion.food.category)) continue;
      categories.add(suggestion.food.category);
      diverse.push(suggestion);
      if (diverse.length === 5) break;
    }
    for (const suggestion of ranked) {
      if (diverse.length === 5) break;
      if (!diverse.some((entry) => entry.food.id === suggestion.food.id)) {
        diverse.push(suggestion);
      }
    }
    return diverse;
  }, [
    allFoods,
    data.pantryFoodIds,
    data.profile,
    data.preferences.favoriteFoodIds,
    data.preferences.recentFoodUsage,
    dateKey,
    items.length,
    shortages.length,
    targets,
    totals
  ]);

  function keyFor(item: MealItem): string {
    return `${item.slot ?? "snack"}-${item.foodId}`;
  }

  function commit(nextItems: MealItem[], usedIds: string[] = []) {
    updateMeal(dateKey, nextItems);
    if (usedIds.length) recordFoodUsage(usedIds, dateKey);
  }

  function animateToPlate(source: HTMLElement | null, slot: MealSlot, food: Food) {
    if (
      !source ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const target = plateRef.current?.querySelector<HTMLElement>(
      `[data-plate-slot="${slot}"]`
    );
    if (!target) return;
    const sourceRect = source.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const clone = document.createElement("span");
    clone.className = "flying-food-token";
    clone.textContent = food.emoji;
    clone.style.left = `${sourceRect.left + sourceRect.width / 2 - 23}px`;
    clone.style.top = `${sourceRect.top + sourceRect.height / 2 - 23}px`;
    document.body.appendChild(clone);

    const deltaX =
      targetRect.left + targetRect.width / 2 - (sourceRect.left + sourceRect.width / 2);
    const deltaY =
      targetRect.top + targetRect.height / 2 - (sourceRect.top + sourceRect.height / 2);
    clone
      .animate(
        [
          { transform: "translate(0, 0) scale(1)", opacity: 1 },
          {
            transform: `translate(${deltaX}px, ${deltaY}px) scale(0.28) rotate(12deg)`,
            opacity: 0.25
          }
        ],
        {
          duration: 620,
          easing: "cubic-bezier(.25,.8,.25,1)"
        }
      )
      .finished.finally(() => clone.remove());
  }

  function addFood(food: Food, source?: HTMLElement | null) {
    const existing = items.find(
      (item) => item.foodId === food.id && item.slot === activeSlot
    );
    const nextItems = existing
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
        ];
    commit(nextItems, [food.id]);
    setActiveKey(`${activeSlot}-${food.id}`);
    animateToPlate(source ?? null, activeSlot, food);
  }

  function removeItem(item: MealItem) {
    commit(items.filter((entry) => keyFor(entry) !== keyFor(item)));
    if (activeKey === keyFor(item)) setActiveKey(undefined);
  }

  function changeGrams(item: MealItem, grams: number) {
    commit(
      items.map((entry) =>
        keyFor(entry) === keyFor(item)
          ? { ...entry, grams: Math.max(1, grams) }
          : entry
      )
    );
  }

  function generatePlan(source?: HTMLElement | null) {
    if (!pantryFoods.length) {
      setNotice("先到食物库添加几样现有食材，再生成搭配。");
      return;
    }
    setGenerating(true);
    setNotice("");
    const plan = buildDailyPlan({
      foods: allFoods,
      profile: data.profile,
      targets,
      pantryFoodIds: data.pantryFoodIds,
      existingItems: items,
      favoriteFoodIds: data.preferences.favoriteFoodIds,
      recentFoodUsage: data.preferences.recentFoodUsage,
      today: dateKey
    });
    commit(
      plan.items,
      plan.items.filter((item) => item.source === "auto").map((item) => item.foodId)
    );
    requestAnimationFrame(() => {
      plan.items
        .filter((item) => item.source === "auto")
        .forEach((item, index) => {
          const food = foodById.get(item.foodId);
          if (!food || !item.slot) return;
          window.setTimeout(() => {
            animateToPlate(
              cardRefs.current.get(item.foodId) ?? source ?? null,
              item.slot as MealSlot,
              food
            );
          }, index * 75);
        });
    });
    window.setTimeout(() => setGenerating(false), 700);
  }

  function replaceSubstitute(food: Food) {
    if (!substituteItem) return;
    commit(
      items.map((entry) =>
        keyFor(entry) === keyFor(substituteItem)
          ? {
              ...entry,
              foodId: food.id,
              foodName: food.name,
              emoji: food.emoji,
              grams: food.servingGrams,
              source: "manual" as const
            }
          : entry
      ),
      [food.id]
    );
    setSubstituteKey(undefined);
  }

  return (
    <div className="lazy-layout">
      <section className="lazy-action-panel">
        <div>
          <span className="lazy-kicker">
            <Sparkles size={15} /> 只从现有食材搭配
          </span>
          <h2>今天不用想，先把营养配齐</h2>
          <p>
            保留已记录食物，按早餐、午餐、晚餐和加餐补齐剩余缺口。
          </p>
        </div>
        <button
          className={`button primary lazy-generate-button${generating ? " is-busy" : ""}`}
          type="button"
          onClick={(event) => generatePlan(event.currentTarget)}
        >
          {generating ? <RefreshCw size={18} /> : <Sparkles size={18} />}
          {generating ? "正在搭配" : "一键搭配"}
        </button>
      </section>

      {notice && (
        <div className="inline-notice" role="status">
          {notice}
        </div>
      )}

      <section className="panel lazy-food-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">我的现有食材</p>
            <h2>点选卡片放进餐盘</h2>
          </div>
          <span className="subtle-meta">{pantryFoods.length} 种可用</span>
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
        <div className="lazy-food-toolbar">
          <div className="search-box">
            <Search size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索现有食材"
              aria-label="搜索现有食材"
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
        </div>
        <div className="lazy-food-card-grid">
          {filteredFoods.map((food) => {
            const isFavorite = data.preferences.favoriteFoodIds.includes(food.id);
            return (
              <article
                className="lazy-food-card"
                key={food.id}
                ref={(element) => {
                  if (element) cardRefs.current.set(food.id, element);
                  else cardRefs.current.delete(food.id);
                }}
              >
                <div className="lazy-food-card-top">
                  <span className="food-emoji large">{food.emoji}</span>
                  <button
                    className={`icon-button favorite-button${isFavorite ? " is-favorite" : ""}`}
                    type="button"
                    onClick={() => toggleFavorite(food.id)}
                    aria-label={isFavorite ? `取消收藏${food.name}` : `收藏${food.name}`}
                    title={isFavorite ? "取消收藏" : "收藏"}
                  >
                    <Star size={16} fill={isFavorite ? "currentColor" : "none"} />
                  </button>
                </div>
                <h3>{food.name}</h3>
                <p>{food.benefit}</p>
                {food.dataCompleteness === "partial" && (
                  <span className="quality-badge quality-partial">营养待完善</span>
                )}
                <button
                  type="button"
                  className="lazy-card-add"
                  onClick={(event) => addFood(food, event.currentTarget.closest("article"))}
                >
                  加入{mealSlotMeta[activeSlot].label}
                  <CirclePlus size={17} />
                </button>
              </article>
            );
          })}
          {filteredFoods.length === 0 && (
            <div className="empty-state lazy-empty">
              <Store size={24} />
              <p>没有匹配的现有食材</p>
            </div>
          )}
        </div>
      </section>

      <section className="panel plate-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">今日餐盘</p>
            <h2>四餐分区</h2>
          </div>
          <div className="plate-heading-actions">
            <span className="subtle-meta">
              {items.length ? `${items.length} 种食物` : "等待食物"}
            </span>
            {items.some((item) => item.source === "auto") && (
              <button
                className="text-button"
                type="button"
                onClick={() =>
                  commit(items.filter((item) => item.source !== "auto"))
                }
              >
                <RefreshCw size={14} /> 清除自动搭配
              </button>
            )}
          </div>
        </div>
        <FoodPlate
          ref={plateRef}
          items={items}
          foods={allFoods}
          activeKey={activeKey}
          onSelect={(item) => setActiveKey(keyFor(item))}
        />
      </section>

      <div className="lazy-after-plate-grid">
        <section className="panel plan-coverage-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">营养覆盖</p>
              <h2>今日完成情况</h2>
            </div>
          </div>
          <div className="plan-coverage-grid">
            {relevantKeys.map((key) => (
              <div className="plan-coverage-item" key={key}>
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

        <section className="panel plan-detail-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">餐盘清单</p>
              <h2>{activeItem ? activeItem.foodName ?? foodById.get(activeItem.foodId)?.name : "选择餐盘里的食物进行调整"}</h2>
            </div>
            {activeItem && (
              <button
                className="icon-button"
                type="button"
                onClick={() => removeItem(activeItem)}
                aria-label="从餐盘移除"
                title="移除"
              >
                <Minus size={17} />
              </button>
            )}
          </div>
          {activeItem ? (
            <div className="active-food-editor">
              <div className="active-food-identity">
                <span>{activeItem.emoji ?? foodById.get(activeItem.foodId)?.emoji}</span>
                <div>
                  <strong>
                    {activeItem.foodName ??
                      foodById.get(activeItem.foodId)?.name ??
                      "自定义食物"}
                  </strong>
                  <small>
                    {mealSlotMeta[activeItem.slot ?? "snack"].label}
                  </small>
                </div>
              </div>
              <label className="field compact-field">
                <span>份量</span>
                <div className="input-with-unit">
                  <input
                    type="number"
                    min="1"
                    max="3000"
                    value={activeItem.grams}
                    onChange={(event) =>
                      changeGrams(activeItem, Number(event.target.value))
                    }
                    aria-label="调整食物克数"
                  />
                  <small>g</small>
                </div>
              </label>
              <button
                className="button secondary"
                type="button"
                onClick={() => setSubstituteKey(keyFor(activeItem))}
              >
                <RefreshCw size={16} /> 换一种
              </button>
            </div>
          ) : (
            <div className="empty-state">
              <ShoppingBasket size={24} />
              <p>点一下白色餐盘里的食物即可调整</p>
            </div>
          )}
          {shortages.length > 0 && (
            <div className="shortage-block">
              <strong>还可补充</strong>
              <div>
                {shortages.slice(0, 5).map((target) => (
                  <span key={target.key}>
                    {target.shortLabel}
                    <em>
                      {formatNutrient(
                        Math.max(0, target.value - totals[target.key]),
                        target.decimals
                      )}{" "}
                      {target.unit}
                    </em>
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {purchaseSuggestions.length > 0 && (
        <section className="panel purchase-suggestions">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">现有食材不足</p>
              <h2>可补货的平替选择</h2>
            </div>
            <ShoppingBasket size={20} />
          </div>
          <div className="purchase-suggestion-grid">
            {purchaseSuggestions.map(({ food, reason }) => (
              <button
                key={food.id}
                type="button"
                onClick={() => {
                  togglePantryFood(food.id);
                  setNotice(`${food.name}已加入现有食材，可再次一键搭配。`);
                }}
              >
                <span>{food.emoji}</span>
                <div>
                  <strong>{food.name}</strong>
                  <small>{reason}</small>
                </div>
                <CirclePlus size={16} />
              </button>
            ))}
          </div>
        </section>
      )}

      {substituteItem && (
        <div className="modal-backdrop" onMouseDown={() => setSubstituteKey(undefined)}>
          <div
            className="form-modal substitute-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="substitute-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">营养接近的平替</p>
                <h2 id="substitute-title">
                  替换{substituteFood?.name ?? substituteItem.foodName}
                </h2>
              </div>
              <button
                className="icon-button"
                type="button"
                onClick={() => setSubstituteKey(undefined)}
                aria-label="关闭"
                title="关闭"
              >
                <X size={18} />
              </button>
            </div>
            <div className="substitute-list">
              {substitutes.map(({ food, reason, energyDelta, proteinDelta }) => (
                <button
                  type="button"
                  className="substitute-row"
                  key={food.id}
                  onClick={() => replaceSubstitute(food)}
                >
                  <span>{food.emoji}</span>
                  <div>
                    <strong>{food.name}</strong>
                    <small>
                      {reason} · 能量 {energyDelta >= 0 ? "+" : ""}
                      {formatNutrient(energyDelta)} kcal · 蛋白{" "}
                      {proteinDelta >= 0 ? "+" : ""}
                      {formatNutrient(proteinDelta, 1)} g
                    </small>
                  </div>
                  <ArrowRight size={17} />
                </button>
              ))}
              {substitutes.length === 0 && (
                <div className="empty-state">
                  <Check size={22} />
                  <p>现有食物里暂时没有合适平替</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
