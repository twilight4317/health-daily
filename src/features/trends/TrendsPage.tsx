import { useMemo, useState } from "react";
import {
  Activity,
  CalendarCheck,
  Droplets,
  Moon,
  TrendingUp
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useAppStore } from "../../store/AppStore";
import {
  calculateWeeklyProgress,
  formatNutrient,
  sumNutrients,
  weeklyTargets
} from "../../lib/nutrition";
import { foods } from "../../data/foods";
import {
  formatDateShort,
  getLastDays,
  getWeekStart,
  shiftDate,
  toDateKey
} from "../../lib/date";
import { PageHeader } from "../../components/PageHeader";
import { ProgressBar } from "../../components/ProgressBar";
import { MetricCard } from "../../components/MetricCard";

type TrendMetric = "sleep" | "water" | "steps" | "energy";

const metricConfig: Record<
  TrendMetric,
  { label: string; unit: string; color: string; gradient: string }
> = {
  sleep: { label: "睡眠", unit: "小时", color: "#6f8793", gradient: "sleepGradient" },
  water: { label: "饮水", unit: "ml", color: "#4d8f87", gradient: "waterGradient" },
  steps: { label: "步数", unit: "步", color: "#c98954", gradient: "stepsGradient" },
  energy: { label: "能量", unit: "kcal", color: "#527c55", gradient: "energyGradient" }
};

export function TrendsPage() {
  const { data } = useAppStore();
  const [metric, setMetric] = useState<TrendMetric>("sleep");
  const today = toDateKey();
  const allFoods = useMemo(
    () => [...foods, ...data.customFoods],
    [data.customFoods]
  );
  const last14 = useMemo(() => getLastDays(14, today), [today]);
  const last28 = useMemo(() => getLastDays(28, today), [today]);
  const weekKeys = useMemo(() => {
    const start = getWeekStart(today);
    return Array.from({ length: 7 }, (_, index) => shiftDate(start, index));
  }, [today]);
  const weeklyProgress = useMemo(
    () => calculateWeeklyProgress(allFoods, data.meals, weekKeys),
    [allFoods, data.meals, weekKeys]
  );
  const trendData = last14.map((date) => {
    const day = data.daily[date];
    const nutrients = sumNutrients(allFoods, data.meals[date]?.items ?? []);
    let value = 0;
    if (metric === "sleep") value = day?.sleepHours ?? 0;
    if (metric === "water") value = day?.waterMl ?? 0;
    if (metric === "steps") value = day?.steps ?? 0;
    if (metric === "energy") value = Math.round(nutrients.energy);
    return {
      date,
      label: formatDateShort(date),
      value
    };
  });
  const values = trendData.map((item) => item.value).filter((value) => value > 0);
  const average = values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : 0;
  const checkinDays = last28.filter((date) => data.daily[date]).length;
  const mealDays = last28.filter((date) => data.meals[date]?.items.length).length;
  const waterDays = last28.filter((date) => (data.daily[date]?.waterMl ?? 0) > 0).length;
  const sleepAverageRaw = getLastDays(7, today)
    .map((date) => data.daily[date]?.sleepHours)
    .filter((value): value is number => typeof value === "number");
  const sleepAverage = sleepAverageRaw.length
    ? sleepAverageRaw.reduce((sum, value) => sum + value, 0) / sleepAverageRaw.length
    : 0;
  const config = metricConfig[metric];

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="趋势回顾"
        title="看见正在发生的变化"
        description="记录不必完美，连续的观察会慢慢显现规律。"
      />

      <section className="metric-grid">
        <MetricCard
          icon={Moon}
          label="近 7 天平均睡眠"
          value={sleepAverage ? sleepAverage.toFixed(1) : "—"}
          unit={sleepAverage ? "小时" : "待记录"}
          tone="blue"
        />
        <MetricCard
          icon={CalendarCheck}
          label="近 28 天记录"
          value={checkinDays}
          unit="/ 28 天"
          tone="green"
        />
        <MetricCard
          icon={Activity}
          label="有餐盘记录"
          value={mealDays}
          unit="/ 28 天"
          tone="orange"
        />
        <MetricCard
          icon={Droplets}
          label="有饮水记录"
          value={waterDays}
          unit="/ 28 天"
          tone="rose"
        />
      </section>

      <section className="panel trend-panel">
        <div className="panel-heading trend-heading">
          <div>
            <p className="eyebrow">最近 14 天</p>
            <h2>{config.label}走势</h2>
          </div>
          <div className="metric-switcher" aria-label="选择趋势指标">
            {(Object.keys(metricConfig) as TrendMetric[]).map((key) => (
              <button
                type="button"
                key={key}
                className={metric === key ? "is-active" : ""}
                onClick={() => setMetric(key)}
              >
                {metricConfig[key].label}
              </button>
            ))}
          </div>
        </div>
        <div className="trend-average">
          <span>记录日均值</span>
          <strong>
            {formatNutrient(average, metric === "sleep" ? 1 : 0)}
            <small> {config.unit}</small>
          </strong>
        </div>
        <div className="chart-wrap" aria-label={`${config.label}最近 14 天折线图`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id={config.gradient} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={config.color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={config.color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 4"
                vertical={false}
                stroke="rgba(23, 63, 53, 0.1)"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#78857d", fontSize: 11 }}
                interval={1}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#78857d", fontSize: 11 }}
                width={52}
              />
              <Tooltip
                cursor={{ stroke: config.color, strokeDasharray: "3 3" }}
                contentStyle={{
                  border: "1px solid rgba(23, 63, 53, 0.12)",
                  borderRadius: 8,
                  boxShadow: "0 10px 28px rgba(23, 63, 53, 0.08)",
                  fontSize: 12
                }}
                formatter={(value) => [`${formatNutrient(Number(value))} ${config.unit}`, config.label]}
                labelFormatter={(label) => `日期 ${label}`}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={config.color}
                strokeWidth={2.5}
                fill={`url(#${config.gradient})`}
                dot={{ r: 3, fill: "#f8f9f4", stroke: config.color, strokeWidth: 2 }}
                activeDot={{ r: 5, fill: config.color, stroke: "#f8f9f4", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        {values.length === 0 && (
          <p className="chart-empty-note">这一项还没有记录，从今天开始就会出现在这里。</p>
        )}
      </section>

      <div className="trend-lower-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">本周</p>
              <h2>食物节律</h2>
            </div>
            <TrendingUp size={19} />
          </div>
          <div className="weekly-target-list compact-list">
            {weeklyTargets.map((target) => (
              <div className="weekly-target-row" key={target.id}>
                <span
                  className="weekly-target-dot"
                  style={{ background: target.color }}
                />
                <div className="weekly-target-copy">
                  <div>
                    <strong>{target.label}</strong>
                  </div>
                  <em>
                    {Math.round(weeklyProgress[target.id] ?? 0)} / {target.targetGrams} g
                  </em>
                </div>
                <ProgressBar
                  value={weeklyProgress[target.id] ?? 0}
                  target={target.targetGrams}
                  color={target.color}
                  compact
                />
              </div>
            ))}
          </div>
        </section>

        <section className="panel checkin-calendar-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">近 4 周</p>
              <h2>记录节奏</h2>
            </div>
          </div>
          <div className="checkin-calendar">
            {last28.map((date) => {
              const complete = Boolean(data.daily[date] || data.meals[date]?.items.length);
              const note = data.daily[date]?.bodyNote || data.daily[date]?.mood;
              return (
                <span
                  key={date}
                  className={complete ? "is-complete" : ""}
                  title={`${formatDateShort(date)}${note ? ` · ${note}` : ""}`}
                />
              );
            })}
          </div>
          <div className="calendar-legend">
            <span>较少</span>
            <i />
            <i className="level-1" />
            <i className="level-2" />
            <i className="level-3" />
            <span>较多</span>
          </div>
        </section>
      </div>
    </div>
  );
}
