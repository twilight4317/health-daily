import { useMemo, useState } from "react";
import {
  CupSoda,
  LibraryBig,
  Sparkles,
  Target,
  UtensilsCrossed
} from "lucide-react";
import { useAppStore } from "../../store/AppStore";
import {
  calculateTargets,
  calculateWeeklyProgress,
  formatNutrient,
  weeklyTargets
} from "../../lib/nutrition";
import { foods } from "../../data/foods";
import { getWeekStart, shiftDate, toDateKey } from "../../lib/date";
import { PageHeader } from "../../components/PageHeader";
import { ProgressBar } from "../../components/ProgressBar";
import { LazyMode } from "./LazyMode";
import { ManualBuilder } from "./ManualBuilder";
import { FoodLibraryManager } from "./FoodLibraryManager";
import { WellnessLibrary } from "./WellnessLibrary";

type NutritionTab = "lazy" | "builder" | "targets" | "library" | "wellness";

export function NutritionPage() {
  const { data } = useAppStore();
  const [tab, setTab] = useState<NutritionTab>("lazy");
  const [dateKey] = useState(toDateKey());
  const allFoods = useMemo(
    () => [...foods, ...data.customFoods],
    [data.customFoods]
  );
  const targets = useMemo(() => calculateTargets(data.profile), [data.profile]);
  const weekKeys = useMemo(() => {
    const start = getWeekStart(dateKey);
    return Array.from({ length: 7 }, (_, index) => shiftDate(start, index));
  }, [dateKey]);
  const weeklyProgress = useMemo(
    () => calculateWeeklyProgress(allFoods, data.meals, weekKeys),
    [allFoods, data.meals, weekKeys]
  );

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="营养管理"
        title="吃得清楚，也吃得自在"
        description="懒人模式按现有食材生成整日搭配，手动模式保留完整控制。"
        action={
          <div className="date-pill">
            {new Intl.DateTimeFormat("zh-CN", {
              month: "short",
              day: "numeric"
            }).format(new Date(`${dateKey}T12:00:00`))}
          </div>
        }
      />

      <div
        className="tab-bar nutrition-tab-bar"
        role="tablist"
        aria-label="营养管理视图"
      >
        <button
          type="button"
          className={tab === "lazy" ? "is-active" : ""}
          onClick={() => setTab("lazy")}
          role="tab"
          aria-selected={tab === "lazy"}
        >
          <Sparkles size={17} /> 懒人模式
        </button>
        <button
          type="button"
          className={tab === "builder" ? "is-active" : ""}
          onClick={() => setTab("builder")}
          role="tab"
          aria-selected={tab === "builder"}
        >
          <UtensilsCrossed size={17} /> 手动搭配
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
          <LibraryBig size={17} /> 食物库
        </button>
        <button
          type="button"
          className={tab === "wellness" ? "is-active" : ""}
          onClick={() => setTab("wellness")}
          role="tab"
          aria-selected={tab === "wellness"}
        >
          <CupSoda size={17} /> 茶饮滋补
        </button>
      </div>

      {tab === "lazy" && <LazyMode dateKey={dateKey} />}
      {tab === "builder" && <ManualBuilder dateKey={dateKey} />}
      {tab === "library" && <FoodLibraryManager />}
      {tab === "wellness" && <WellnessLibrary dateKey={dateKey} />}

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
                <article
                  className="nutrient-target-card is-featured"
                  key={target.key}
                >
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
    </div>
  );
}
