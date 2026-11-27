import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Footprints,
  Moon,
  Plus,
  Sparkles,
  UtensilsCrossed,
  Zap
} from "lucide-react";
import { useAppStore } from "../../store/AppStore";
import {
  calculateTargets,
  calculateWeeklyProgress,
  formatNutrient,
  mealBuilderKeys,
  percentage,
  sumNutrients,
  weeklyTargets
} from "../../lib/nutrition";
import { foods } from "../../data/foods";
import {
  formatDateLong,
  getLastDays,
  getWeekStart,
  shiftDate,
  toDateKey
} from "../../lib/date";
import type { Mood } from "../../types";
import { ProgressBar } from "../../components/ProgressBar";
import { ProgressRing } from "../../components/ProgressRing";
import { MetricCard } from "../../components/MetricCard";

const moods: Mood[] = ["低落", "平静", "轻松", "愉快", "疲惫"];

export function TodayPage() {
  const { data, updateDaily } = useAppStore();
  const [dateKey, setDateKey] = useState(toDateKey());
  const day = data.daily[dateKey];
  const meal = data.meals[dateKey];
  const allFoods = useMemo(
    () => [...foods, ...data.customFoods],
    [data.customFoods]
  );
  const foodById = useMemo(
    () => new Map(allFoods.map((food) => [food.id, food])),
    [allFoods]
  );
  const targets = useMemo(() => calculateTargets(data.profile), [data.profile]);
  const totals = useMemo(
    () => sumNutrients(allFoods, meal?.items ?? []),
    [allFoods, meal?.items]
  );
  const targetByKey = useMemo(
    () => Object.fromEntries(targets.map((target) => [target.key, target])),
    [targets]
  );
  const energyTarget = targetByKey.energy?.value ?? 2000;
  const energyProgress = percentage(totals.energy, energyTarget);
  const weekKeys = useMemo(() => {
    const start = getWeekStart(dateKey);
    return Array.from({ length: 7 }, (_, index) => shiftDate(start, index));
  }, [dateKey]);
  const weeklyProgress = useMemo(
    () => calculateWeeklyProgress(allFoods, data.meals, weekKeys),
    [allFoods, data.meals, weekKeys]
  );
  const lastWeekKeys = getLastDays(7, dateKey);
  const loggedDays = lastWeekKeys.filter((date) => Boolean(data.daily[date])).length;
  const mealFoods = (meal?.items ?? [])
    .map((item) => ({ ...item, food: foodById.get(item.foodId) }))
    .slice(0, 4);
  const greetingName = data.profile.name ? `${data.profile.name}，` : "";
  const water = day?.waterMl ?? 0;
  const waterTarget = targetByKey.water?.value ?? 2000;

  function addWater(amount: number) {
    updateDaily(dateKey, { waterMl: Math.max(0, water + amount) });
  }

  return (
    <div className="page-stack">
      <header className="today-header">
        <div>
          <p className="eyebrow">今天</p>
          <h1>{formatDateLong(dateKey)}</h1>
        </div>
        <div className="date-stepper" aria-label="切换日期">
          <button
            type="button"
            className="icon-button"
            onClick={() => setDateKey(shiftDate(dateKey, -1))}
            aria-label="前一天"
            title="前一天"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => setDateKey(toDateKey())}
          >
            <CalendarDays size={16} />
            回到今天
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => setDateKey(shiftDate(dateKey, 1))}
            aria-label="后一天"
            title="后一天"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </header>

      <section className="today-hero">
        <div className="today-hero-copy">
          <span className="hero-kicker">
            <Sparkles size={15} /> 今日节律
          </span>
          <h2>
            {greetingName}先照顾好
            <br />
            今天的自己。
          </h2>
          <p>
            本周已记录 {loggedDays} / 7 天。喝一杯水，给身体一个温和的开始。
          </p>
          <div className="hero-actions">
            <button className="button light" type="button" onClick={() => addWater(250)}>
              <Droplets size={17} />
              喝水 +250 ml
            </button>
            <Link className="button transparent-light" to="/nutrition">
              开始搭配
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
        <div className="today-hero-progress">
          <ProgressRing value={energyProgress} size={154} stroke={11} color="#f1bc84">
            <strong>{Math.round(energyProgress)}%</strong>
            <span>今日能量</span>
          </ProgressRing>
        </div>
        <img
          className="today-hero-image"
          src={`${import.meta.env.BASE_URL}images/healthy-table.jpg`}
          alt=""
        />
      </section>

      <section className="metric-grid" aria-label="今日状态摘要">
        <MetricCard
          icon={Moon}
          label="睡眠"
          value={day?.sleepHours ?? "—"}
          unit={day?.sleepHours ? "小时" : "待记录"}
          tone="blue"
        />
        <MetricCard
          icon={Droplets}
          label="饮水"
          value={formatNutrient(water)}
          unit={`/ ${formatNutrient(waterTarget)} ml`}
          tone="green"
          action={
            <button
              className="mini-icon-button"
              type="button"
              onClick={() => addWater(250)}
              aria-label="增加 250 毫升饮水"
              title="增加 250 毫升饮水"
            >
              <Plus size={15} />
            </button>
          }
        />
        <MetricCard
          icon={Footprints}
          label="步数"
          value={day?.steps ? formatNutrient(day.steps) : "—"}
          unit="步"
          tone="orange"
        />
        <MetricCard
          icon={Zap}
          label="精力"
          value={day?.energy ?? "—"}
          unit={day?.energy ? "/ 10" : "待记录"}
          tone="rose"
        />
      </section>

      <div className="today-grid">
        <section className="panel daily-checkin">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">日常状态</p>
              <h2>今天的身体感受</h2>
            </div>
            <span className="save-indicator">自动保存</span>
          </div>
          <div className="checkin-grid">
            <label className="field">
              <span>睡眠时长</span>
              <div className="input-with-unit">
                <input
                  type="number"
                  min="0"
                  max="16"
                  step="0.1"
                  value={day?.sleepHours ?? ""}
                  onChange={(event) =>
                    updateDaily(dateKey, {
                      sleepHours: event.target.value
                        ? Number(event.target.value)
                        : undefined
                    })
                  }
                  placeholder="7.5"
                />
                <small>小时</small>
              </div>
            </label>
            <label className="field">
              <span>步数</span>
              <input
                type="number"
                min="0"
                max="100000"
                value={day?.steps ?? ""}
                onChange={(event) =>
                  updateDaily(dateKey, {
                    steps: event.target.value ? Number(event.target.value) : undefined
                  })
                }
                placeholder="6000"
              />
            </label>
          </div>
          <div className="field">
            <span>此刻心情</span>
            <div className="mood-picker">
              {moods.map((mood) => (
                <button
                  key={mood}
                  type="button"
                  className={day?.mood === mood ? "is-selected" : ""}
                  onClick={() => updateDaily(dateKey, { mood })}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>
          <label className="field range-field">
            <span>
              精力水平 <strong>{day?.energy ?? 5}</strong>
            </span>
            <input
              type="range"
              min="1"
              max="10"
              value={day?.energy ?? 5}
              onChange={(event) =>
                updateDaily(dateKey, { energy: Number(event.target.value) })
              }
            />
          </label>
          <label className="field">
            <span>身体感受</span>
            <textarea
              rows={3}
              value={day?.bodyNote ?? ""}
              onChange={(event) =>
                updateDaily(dateKey, { bodyNote: event.target.value })
              }
              placeholder="记下今天身体给你的信号…"
            />
          </label>
        </section>

        <section className="panel nutrition-snapshot">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">营养进度</p>
              <h2>今日餐盘</h2>
            </div>
            <Link className="inline-link" to="/nutrition">
              搭配食物 <ArrowRight size={15} />
            </Link>
          </div>
          <div className="nutrition-ring-row">
            <ProgressRing value={energyProgress} size={110} stroke={9}>
              <strong>{formatNutrient(totals.energy)}</strong>
              <span>kcal</span>
            </ProgressRing>
            <div className="nutrient-bars">
              {(["protein", "fiber", "vitaminC"] as const).map((key) => {
                const target = targetByKey[key];
                return (
                  <ProgressBar
                    key={key}
                    label={target?.label}
                    value={totals[key]}
                    target={target?.value ?? 1}
                    color={
                      key === "protein" ? "#2f7b66" : key === "fiber" ? "#c98954" : "#7898a3"
                    }
                  />
                );
              })}
            </div>
          </div>
          <div className="meal-preview">
            {mealFoods.length > 0 ? (
              mealFoods.map(({ food, grams, foodId, foodName, emoji, slot }) => (
                <div className="meal-preview-item" key={`${slot}-${foodId}`}>
                  <span>{emoji ?? food?.emoji ?? "🥣"}</span>
                  <div>
                    <strong>{foodName ?? food?.name ?? "自定义食物"}</strong>
                    <small>{grams} g</small>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-meal">
                <UtensilsCrossed size={22} />
                <span>还没有添加今天的食物</span>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="panel weekly-rhythm">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">本周重点</p>
            <h2>食物节律</h2>
          </div>
          <span className="subtle-meta">周一至周日</span>
        </div>
        <div className="weekly-card-grid">
          {weeklyTargets.slice(0, 4).map((target) => {
            const amount = weeklyProgress[target.id] ?? 0;
            return (
              <div className="weekly-mini-card" key={target.id}>
                <div>
                  <span>{target.label}</span>
                  <strong>
                    {Math.round(amount)}
                    <small> / {target.targetGrams} g</small>
                  </strong>
                </div>
                <ProgressBar
                  value={amount}
                  target={target.targetGrams}
                  color={target.color}
                  compact
                />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
