import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  CirclePlus,
  Leaf,
  Minus,
  Search,
  Sparkles,
  Star,
  Target,
  Trash2,
  UtensilsCrossed
} from "lucide-react";
import { useAppStore } from "../../store/AppStore";
import {
  calculateTargets,
  calculateWeeklyProgress,
  formatNutrient,
  getFoodSuggestions,
  mealBuilderKeys,
  nutrientMeta,
  percentage,
  sumNutrients,
  weeklyTargets
} from "../../lib/nutrition";
import { foodCategories, foods } from "../../data/foods";
import type { FoodCategory, MealItem } from "../../types";
import {
  getWeekStart,
  shiftDate,
  toDateKey
} from "../../lib/date";
import { ProgressBar } from "../../components/ProgressBar";
import { ProgressRing } from "../../components/ProgressRing";
import { PageHeader } from "../../components/PageHeader";

type NutritionTab = "targets" | "builder" | "library";

export function NutritionPage() {
  const {
    data,
    updateMeal,
    toggleFavorite,
    recordFoodUsage
  } = useAppStore();
  const [tab, setTab] = useState<NutritionTab>("builder");
  const [dateKey, setDateKey] = useState(toDateKey());
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FoodCategory | "all">("all");
  const foodById = useMemo(() => new Map(foods.map((food) => [food.id, food])), []);
  const targets = useMemo(() => calculateTargets(data.profile), [data.profile]);
  const targetMap = useMemo(
    () => Object.fromEntries(targets.map((target) => [target.key, target])),
    [targets]
  );
  const items = data.meals[dateKey]?.items ?? [];
  const totals = useMemo(() => sumNutrients(foods, items), [items]);
  const weekKeys = useMemo(() => {
    const start = getWeekStart(dateKey);
    return Array.from({ length: 7 }, (_, index) => shiftDate(start, index));
  }, [dateKey]);
  const weeklyProgress = useMemo(
    () => calculateWeeklyProgress(foods, data.meals, weekKeys),
    [data.meals, weekKeys]
  );
  const filteredFoods = foods.filter((food) => {
    const categoryMatch = category === "all" || food.category === category;
    const searchText = `${food.name} ${food.tags.join(" ")} ${food.benefit}`;
    return categoryMatch && searchText.includes(query.trim());
  });
  const suggestions = useMemo(
    () =>
      getFoodSuggestions(
        foods,
        data.profile,
        totals,
        targets,
        data.preferences.favoriteFoodIds,
        data.preferences.recentFoodUsage,
        dateKey
      ),
    [
      data.profile,
      data.preferences.favoriteFoodIds,
      data.preferences.recentFoodUsage,
      totals,
      targets,
      dateKey
    ]
  );

  function setItems(nextItems: MealItem[], usedFoodIds: string[] = []) {
    updateMeal(dateKey, nextItems);
    if (usedFoodIds.length) recordFoodUsage(usedFoodIds, dateKey);
  }

  function addFood(foodId: string, grams?: number) {
    const food = foodById.get(foodId);
    if (!food) return;
    const existing = items.find((item) => item.foodId === foodId);
    if (existing) {
      setItems(
        items.map((item) =>
          item.foodId === foodId
            ? { ...item, grams: item.grams + (grams ?? food.servingGrams) }
            : item
        ),
        [foodId]
      );
      return;
    }
    setItems(
      [...items, { foodId, grams: grams ?? food.servingGrams }],
      [foodId]
    );
  }

  function changeGrams(foodId: string, grams: number) {
    setItems(
      items.map((item) =>
        item.foodId === foodId ? { ...item, grams: Math.max(1, grams) } : item
      )
    );
  }

  function removeFood(foodId: string) {
    setItems(items.filter((item) => item.foodId !== foodId));
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="营养管理"
        title="吃得清楚，也吃得自在"
        description="每日参考值根据你的档案估算，餐盘会随食物份量实时更新。"
        action={
          <div className="date-pill">
            {new Intl.DateTimeFormat("zh-CN", {
              month: "short",
              day: "numeric"
            }).format(new Date(`${dateKey}T12:00:00`))}
          </div>
        }
      />

      <div className="tab-bar" role="tablist" aria-label="营养管理视图">
        <button
          type="button"
          className={tab === "builder" ? "is-active" : ""}
          onClick={() => setTab("builder")}
          role="tab"
          aria-selected={tab === "builder"}
        >
          <UtensilsCrossed size={17} /> 餐盘搭配
        </button>
        <button
          type="button"
          className={tab === "targets" ? "is-active" : ""}
          onClick={() => setTab("targets")}
          role="tab"
          aria-selected={tab === "targets"}
        >
          <Target size={17} /> 营养目标
        </button>
        <button
          type="button"
          className={tab === "library" ? "is-active" : ""}
          onClick={() => setTab("library")}
          role="tab"
          aria-selected={tab === "library"}
        >
          <Leaf size={17} /> 食物库
        </button>
      </div>

      {tab === "targets" && (
        <div className="page-stack">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">每日参考</p>
                <h2>今天需要关注什么</h2>
              </div>
              <span className="subtle-meta">按个人档案估算</span>
            </div>
            <div className="nutrient-target-grid">
              {targets.slice(0, 6).map((target) => (
                <article className="nutrient-target-card is-featured" key={target.key}>
                  <span>{target.label}</span>
                  <strong>
                    {formatNutrient(target.value, target.decimals)}
                    <small>{target.unit}</small>
                  </strong>
                  <p>{target.note}</p>
                </article>
              ))}
            </div>
            <div className="target-divider">
              <span>维生素与矿物质</span>
            </div>
            <div className="micro-target-grid">
              {targets.slice(6).map((target) => (
                <div className="micro-target" key={target.key}>
                  <span>{target.label}</span>
                  <strong>
                    {formatNutrient(target.value, target.decimals)}
                    <small>{target.unit}</small>
                  </strong>
                </div>
              ))}
            </div>
            <p className="reference-note">
              参考《中国居民膳食营养素参考摄入量》与《中国居民膳食指南》整理。数值用于一般健康管理，不替代医疗建议。
            </p>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">每周节律</p>
                <h2>让食物种类轮换起来</h2>
              </div>
            </div>
            <div className="weekly-target-list">
              {weeklyTargets.map((target) => {
                const value = weeklyProgress[target.id] ?? 0;
                return (
                  <article className="weekly-target-row" key={target.id}>
                    <span
                      className="weekly-target-dot"
                      style={{ background: target.color }}
                    />
                    <div className="weekly-target-copy">
                      <div>
                        <strong>{target.label}</strong>
                        <span>{target.description}</span>
                      </div>
                      <em>
                        {Math.round(value)} / {target.targetGrams} g
                      </em>
                    </div>
                    <ProgressBar
                      value={value}
                      target={target.targetGrams}
                      color={target.color}
                      compact
                    />
                  </article>
                );
              })}
            </div>
            <div className="guidance-strip">
              <span>每日盐</span>
              <strong>&lt; 5 g</strong>
              <span>烹调油</span>
              <strong>25–30 g</strong>
              <span>蔬果</span>
              <strong>多样轮换</strong>
            </div>
          </section>
        </div>
      )}

      {tab === "builder" && (
        <div className="builder-layout">
          <section className="panel builder-food-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">选择食物</p>
                <h2>加进今天的餐盘</h2>
              </div>
              <span className="subtle-meta">{filteredFoods.length} 种</span>
            </div>
            <div className="search-box">
              <Search size={18} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索食物、营养或作用"
                aria-label="搜索食物"
              />
            </div>
            <div className="category-scroll">
              {foodCategories.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={category === item.id ? "is-active" : ""}
                  onClick={() => setCategory(item.id)}
                >
                  {item.label}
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
                      onClick={() => addFood(food.id)}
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
                    onClick={() => setItems([])}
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
                    {Math.round(percentage(totals.energy, targetMap.energy?.value ?? 1))}%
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
                    if (!food) return null;
                    return (
                      <div className="selected-food" key={item.foodId}>
                        <span>{food.emoji}</span>
                        <div>
                          <strong>{food.name}</strong>
                          <label>
                            <input
                              type="number"
                              min="1"
                              max="2000"
                              value={item.grams}
                              onChange={(event) =>
                                changeGrams(item.foodId, Number(event.target.value))
                              }
                              aria-label={`${food.name}克数`}
                            />
                            <small>g</small>
                          </label>
                        </div>
                        <button
                          className="icon-button"
                          type="button"
                          onClick={() => removeFood(item.foodId)}
                          aria-label={`移除${food.name}`}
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
                    onClick={() => addFood(food.id)}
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
      )}

      {tab === "library" && (
        <section className="panel food-library-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">常见中式食物</p>
              <h2>每种食物有什么用</h2>
            </div>
            <span className="subtle-meta">{foods.length} 项</span>
          </div>
          <div className="library-toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索食物、标签或作用"
                aria-label="搜索食物库"
              />
            </div>
            <div className="category-scroll">
              {foodCategories.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={category === item.id ? "is-active" : ""}
                  onClick={() => setCategory(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="food-library-grid">
            {filteredFoods.map((food) => (
              <article className="food-library-card" key={food.id}>
                <div className="food-library-top">
                  <span className="food-emoji large">{food.emoji}</span>
                  <button
                    className={`icon-button favorite-button${
                      data.preferences.favoriteFoodIds.includes(food.id)
                        ? " is-favorite"
                        : ""
                    }`}
                    type="button"
                    onClick={() => toggleFavorite(food.id)}
                    aria-label={`收藏${food.name}`}
                    title="收藏食物"
                  >
                    <Star
                      size={16}
                      fill={
                        data.preferences.favoriteFoodIds.includes(food.id)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>
                </div>
                <div className="food-library-title">
                  <h3>{food.name}</h3>
                  <span>{food.servingLabel}</span>
                </div>
                <p>{food.benefit}</p>
                <div className="food-tag-row">
                  {food.tags.slice(0, 3).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                {food.note && <small className="food-note">{food.note}</small>}
                <div className="food-nutrient-inline">
                  <span>
                    能量 <strong>{food.nutrients.energy ?? 0} kcal</strong>
                  </span>
                  <span>
                    蛋白 <strong>{food.nutrients.protein ?? 0} g</strong>
                  </span>
                  <button type="button" onClick={() => addFood(food.id)}>
                    加入餐盘 <CirclePlus size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
