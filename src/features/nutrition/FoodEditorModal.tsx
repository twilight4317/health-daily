import { useEffect, useState, type FormEvent } from "react";
import { Check, X } from "lucide-react";
import type {
  CustomFood,
  Food,
  FoodCategory,
  FoodDataCompleteness,
  NutrientKey,
  Nutrients
} from "../../types";
import { foodCategories } from "../../data/foods";
import { nutrientMeta } from "../../lib/nutrition";

const editableNutrients: NutrientKey[] = [
  "energy",
  "protein",
  "carbs",
  "fat",
  "fiber",
  "calcium",
  "iron",
  "zinc",
  "vitaminA",
  "vitaminC",
  "vitaminD",
  "vitaminB12",
  "folate",
  "omega3"
];

const coreNutrients: NutrientKey[] = [
  "energy",
  "protein",
  "carbs",
  "fat",
  "fiber",
  "calcium",
  "iron",
  "vitaminC",
  "folate",
  "omega3"
];

const categoryEmoji: Record<FoodCategory, string> = {
  staple: "🍚",
  vegetable: "🥬",
  fruit: "🍎",
  protein: "🥚",
  "dairy-nut": "🥛",
  "drink-other": "🍵"
};

function splitList(value: string): string[] {
  return value
    .split(/[,，、;；]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function completeness(nutrients: Nutrients): FoodDataCompleteness {
  const filled = editableNutrients.filter(
    (key) => typeof nutrients[key] === "number"
  );
  if (!filled.length) return "missing";
  if (coreNutrients.every((key) => typeof nutrients[key] === "number")) {
    return "complete";
  }
  return "partial";
}

export function FoodEditorModal({
  food,
  onClose,
  onSave
}: {
  food?: CustomFood;
  onClose: () => void;
  onSave: (food: CustomFood, addToPantry: boolean) => void;
}) {
  const [name, setName] = useState(food?.name ?? "");
  const [category, setCategory] = useState<FoodCategory>(
    food?.category ?? "staple"
  );
  const [emoji, setEmoji] = useState(food?.emoji ?? "🍽️");
  const [servingLabel, setServingLabel] = useState(
    food?.servingLabel ?? "1 份"
  );
  const [servingGrams, setServingGrams] = useState(
    food?.servingGrams ?? 100
  );
  const [benefit, setBenefit] = useState(food?.benefit ?? "");
  const [tags, setTags] = useState(food?.tags.join("、") ?? "");
  const [allergens, setAllergens] = useState(food?.allergens.join("、") ?? "");
  const [note, setNote] = useState(food?.note ?? "");
  const [nutrients, setNutrients] = useState<Record<string, string>>(
    Object.fromEntries(
      editableNutrients.map((key) => [
        key,
        food?.nutrients[key] !== undefined ? String(food.nutrients[key]) : ""
      ])
    )
  );
  const [addToPantry, setAddToPantry] = useState(!food);
  const [error, setError] = useState("");

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || servingGrams <= 0) {
      setError("请填写食物名称和有效的份量克数。");
      return;
    }
    const parsedNutrients = Object.fromEntries(
      Object.entries(nutrients)
        .filter(([, value]) => value.trim() !== "")
        .map(([key, value]) => [key, Number(value)])
        .filter(([, value]) => Number.isFinite(value as number) && (value as number) >= 0)
    ) as Nutrients;
    const now = new Date().toISOString();
    const next: CustomFood = {
      id: food?.id ?? `custom-${crypto.randomUUID()}`,
      name: name.trim(),
      category,
      emoji: emoji.trim() || categoryEmoji[category],
      servingLabel: servingLabel.trim() || "1 份",
      servingGrams: Math.max(1, servingGrams),
      nutrients: parsedNutrients,
      benefit: benefit.trim() || "自定义食物，营养信息正在完善。",
      tags: splitList(tags),
      allergens: splitList(allergens),
      note: note.trim() || undefined,
      source: "custom",
      dataCompleteness: completeness(parsedNutrients),
      createdAt: food?.createdAt ?? now,
      updatedAt: now
    };
    onSave(next, addToPantry);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="form-modal food-editor-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="food-editor-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">完整食物库</p>
            <h2 id="food-editor-title">
              {food ? "编辑自定义食物" : "添加新食物"}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="关闭"
            title="关闭"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="modal-scroll-area">
            <div className="field-row food-basic-row">
              <label className="field">
                <span>食物名称</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="例如：清炒莴笋"
                  autoFocus
                />
              </label>
              <label className="field">
                <span>卡片图标</span>
                <input
                  value={emoji}
                  onChange={(event) => setEmoji(event.target.value)}
                  placeholder={categoryEmoji[category]}
                />
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span>分类</span>
                <select
                  value={category}
                  onChange={(event) => {
                    const next = event.target.value as FoodCategory;
                    setCategory(next);
                    if (!emoji || emoji === "🍽️") setEmoji(categoryEmoji[next]);
                  }}
                >
                  {foodCategories
                    .filter((entry) => entry.id !== "all")
                    .map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {entry.label}
                      </option>
                    ))}
                </select>
              </label>
              <label className="field">
                <span>常用份量名称</span>
                <input
                  value={servingLabel}
                  onChange={(event) => setServingLabel(event.target.value)}
                  placeholder="1 小碗"
                />
              </label>
            </div>
            <label className="field">
              <span>一份是多少克</span>
              <div className="input-with-unit">
                <input
                  type="number"
                  min="1"
                  max="5000"
                  value={servingGrams}
                  onChange={(event) => setServingGrams(Number(event.target.value))}
                />
                <small>g</small>
              </div>
            </label>

            <div className="form-section-heading">
              <div>
                <h3>每 100 克营养</h3>
                <p>可先留空，之后编辑补全；只有完整数据参与一键搭配。</p>
              </div>
              <span className={`quality-badge quality-${completeness(
                Object.fromEntries(
                  Object.entries(nutrients)
                    .filter(([, value]) => value !== "")
                    .map(([key, value]) => [key, Number(value)])
                ) as Nutrients
              )}`}>
                {completeness(
                  Object.fromEntries(
                    Object.entries(nutrients)
                      .filter(([, value]) => value !== "")
                      .map(([key, value]) => [key, Number(value)])
                  ) as Nutrients
                ) === "complete"
                  ? "数据完整"
                  : completeness(
                        Object.fromEntries(
                          Object.entries(nutrients)
                            .filter(([, value]) => value !== "")
                            .map(([key, value]) => [key, Number(value)])
                        ) as Nutrients
                      ) === "partial"
                    ? "部分数据"
                    : "待补充"}
              </span>
            </div>
            <div className="nutrient-input-grid">
              {editableNutrients.map((key) => (
                <label className="field" key={key}>
                  <span>
                    {nutrientMeta[key].label}
                    <small> / {nutrientMeta[key].unit}</small>
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={nutrients[key]}
                    onChange={(event) =>
                      setNutrients({ ...nutrients, [key]: event.target.value })
                    }
                    placeholder="选填"
                  />
                </label>
              ))}
            </div>

            <label className="field">
              <span>主要作用</span>
              <textarea
                value={benefit}
                onChange={(event) => setBenefit(event.target.value)}
                placeholder="这种食物通常能提供什么营养？"
                rows={2}
              />
            </label>
            <div className="field-row">
              <label className="field">
                <span>标签</span>
                <input
                  value={tags}
                  onChange={(event) => setTags(event.target.value)}
                  placeholder="高蛋白、深色蔬菜"
                />
              </label>
              <label className="field">
                <span>过敏原</span>
                <input
                  value={allergens}
                  onChange={(event) => setAllergens(event.target.value)}
                  placeholder="乳制品、花生"
                />
              </label>
            </div>
            <label className="field">
              <span>注意事项</span>
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="选填"
              />
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={addToPantry}
                onChange={(event) => setAddToPantry(event.target.checked)}
              />
              <span>同时加入“我的现有食材”</span>
            </label>
            {error && <p className="form-error">{error}</p>}
          </div>
          <div className="modal-actions">
            <button className="button ghost" type="button" onClick={onClose}>
              取消
            </button>
            <button className="button primary" type="submit">
              <Check size={17} /> 保存食物
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
