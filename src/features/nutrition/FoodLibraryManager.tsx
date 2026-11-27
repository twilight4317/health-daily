import { useMemo, useState } from "react";
import {
  Check,
  Edit3,
  PackagePlus,
  Plus,
  Search,
  ShoppingBasket,
  Star,
  Trash2
} from "lucide-react";
import { useAppStore } from "../../store/AppStore";
import { foodCategories, foods } from "../../data/foods";
import type { CustomFood, Food, FoodCategory } from "../../types";
import { FoodEditorModal } from "./FoodEditorModal";

type LibrarySection = "pantry" | "all";

export function FoodLibraryManager() {
  const {
    data,
    addOrUpdateCustomFood,
    deleteCustomFood,
    toggleFavorite,
    togglePantryFood
  } = useAppStore();
  const [section, setSection] = useState<LibrarySection>("pantry");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FoodCategory | "all">("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<CustomFood | undefined>();

  const allFoods = useMemo(
    () => [...foods, ...data.customFoods],
    [data.customFoods]
  );
  const pantrySet = new Set(data.pantryFoodIds);
  const filteredFoods = allFoods.filter((food) => {
    if (section === "pantry" && !pantrySet.has(food.id)) return false;
    const categoryMatch = category === "all" || food.category === category;
    const searchable = `${food.name} ${food.tags.join(" ")} ${food.benefit}`;
    return categoryMatch && searchable.includes(query.trim());
  });

  function saveFood(food: CustomFood, addToPantry: boolean) {
    const wasInPantry = pantrySet.has(food.id);
    addOrUpdateCustomFood(food);
    if (addToPantry && !wasInPantry) togglePantryFood(food.id);
    setEditorOpen(false);
    setEditingFood(undefined);
  }

  function confirmDelete(food: Food) {
    if (
      window.confirm(
        `删除自定义食物“${food.name}”？历史餐食中的名称仍会保留。`
      )
    ) {
      deleteCustomFood(food.id);
    }
  }

  return (
    <div className="library-manager page-stack">
      <section className="library-switcher">
        <button
          type="button"
          className={section === "pantry" ? "is-active" : ""}
          onClick={() => setSection("pantry")}
        >
          <ShoppingBasket size={18} />
          <span>
            <strong>我的现有食材</strong>
            <small>{data.pantryFoodIds.length} 种 · 懒人模式优先使用</small>
          </span>
        </button>
        <button
          type="button"
          className={section === "all" ? "is-active" : ""}
          onClick={() => setSection("all")}
        >
          <PackagePlus size={18} />
          <span>
            <strong>完整食物库</strong>
            <small>{allFoods.length} 种 · 含自定义食物</small>
          </span>
        </button>
      </section>

      <section className="panel food-library-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">
              {section === "pantry" ? "今天能拿到的" : "全部食物"}
            </p>
            <h2>
              {section === "pantry" ? "管理现有食材" : "浏览与新增食物"}
            </h2>
          </div>
          {section === "all" && (
            <button
              className="button primary small"
              type="button"
              onClick={() => {
                setEditingFood(undefined);
                setEditorOpen(true);
              }}
            >
              <Plus size={16} /> 添加新食物
            </button>
          )}
        </div>

        <div className="library-toolbar">
          <div className="search-box">
            <Search size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={
                section === "pantry" ? "搜索现有食材" : "搜索食物、标签或作用"
              }
              aria-label="搜索食物库"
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

        <div className="food-library-grid managed-food-grid">
          {filteredFoods.map((food) => {
            const inPantry = pantrySet.has(food.id);
            const isFavorite = data.preferences.favoriteFoodIds.includes(food.id);
            const isCustom = food.source === "custom";
            return (
              <article className="food-library-card managed-food-card" key={food.id}>
                <div className="food-library-top">
                  <span className="food-emoji large">{food.emoji}</span>
                  <div className="food-card-icon-actions">
                    {isCustom && (
                      <>
                        <button
                          className="icon-button"
                          type="button"
                          onClick={() => {
                            setEditingFood(food as CustomFood);
                            setEditorOpen(true);
                          }}
                          aria-label={`编辑${food.name}`}
                          title="编辑食物"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          className="icon-button"
                          type="button"
                          onClick={() => confirmDelete(food)}
                          aria-label={`删除${food.name}`}
                          title="删除食物"
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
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
                  {food.dataCompleteness === "partial" && (
                    <span className="quality-tag quality-partial">部分营养</span>
                  )}
                  {food.dataCompleteness === "missing" && (
                    <span className="quality-tag quality-missing">待补营养</span>
                  )}
                </div>
                {food.note && <small className="food-note">{food.note}</small>}
                <div className="food-nutrient-inline">
                  <span>
                    能量 <strong>{food.nutrients.energy ?? "—"} kcal</strong>
                  </span>
                  <span>
                    蛋白 <strong>{food.nutrients.protein ?? "—"} g</strong>
                  </span>
                  <button
                    type="button"
                    className={inPantry ? "is-in-pantry" : ""}
                    onClick={() => togglePantryFood(food.id)}
                  >
                    {inPantry ? (
                      <>
                        已在现有 <Check size={15} />
                      </>
                    ) : (
                      <>
                        加入现有 <Plus size={15} />
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
          {filteredFoods.length === 0 && (
            <div className="empty-state food-library-empty">
              <ShoppingBasket size={24} />
              <p>
                {section === "pantry"
                  ? "现有食材还是空的，从完整食物库添加几样"
                  : "没有找到匹配的食物"}
              </p>
              {section === "pantry" && (
                <button
                  className="button secondary small"
                  type="button"
                  onClick={() => setSection("all")}
                >
                  去完整食物库
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {editorOpen && (
        <FoodEditorModal
          food={editingFood}
          onClose={() => {
            setEditorOpen(false);
            setEditingFood(undefined);
          }}
          onSave={saveFood}
        />
      )}
    </div>
  );
}
