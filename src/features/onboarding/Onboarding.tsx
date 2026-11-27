import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  HeartPulse,
  Leaf,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import type {
  ActivityLevel,
  HealthGoal,
  Profile,
  Sex
} from "../../types";
import { calculateTargets, formatNutrient } from "../../lib/nutrition";

interface OnboardingProps {
  onComplete: (profile: Omit<Profile, "onboardingComplete">) => void;
}

const defaultProfile: Omit<Profile, "onboardingComplete"> = {
  name: "",
  sex: "unspecified",
  activity: "light",
  goal: "balanced",
  allergies: [],
  dislikes: []
};

function splitList(value: string): string[] {
  return value
    .split(/[,，、;；]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] =
    useState<Omit<Profile, "onboardingComplete">>(defaultProfile);
  const [allergiesText, setAllergiesText] = useState("");
  const [dislikesText, setDislikesText] = useState("");
  const [error, setError] = useState("");

  const canContinue =
    step !== 0 ||
    ((profile.heightCm ?? 0) >= 120 &&
      (profile.heightCm ?? 0) <= 230 &&
      (profile.weightKg ?? 0) >= 30 &&
      (profile.weightKg ?? 0) <= 250);

  function nextStep() {
    setError("");
    if (step === 0 && !canContinue) {
      setError("请填写有效的身高和体重。");
      return;
    }
    if (step < 2) {
      setStep((current) => current + 1);
      return;
    }
    onComplete({
      ...profile,
      allergies: splitList(allergiesText),
      dislikes: splitList(dislikesText)
    });
  }

  const previewTargets = calculateTargets({
    ...profile,
    onboardingComplete: true
  });
  const energy = previewTargets.find((target) => target.key === "energy");
  const protein = previewTargets.find((target) => target.key === "protein");

  return (
    <main className="onboarding">
      <section className="onboarding-visual">
        <div className="onboarding-brand">
          <span className="brand-mark">
            <Leaf size={21} />
          </span>
          <span>健康日常</span>
        </div>
        <div className="onboarding-photo-wrap">
          <img
            className="onboarding-photo"
            src={`${import.meta.env.BASE_URL}images/healthy-table.jpg`}
            alt="桌上摆放的新鲜蔬果与健康餐食"
          />
          <div className="photo-note">
            <Sparkles size={18} />
            <p>从今天的一餐开始，照顾长期的状态。</p>
          </div>
        </div>
        <div className="onboarding-points">
          <span>
            <ShieldCheck size={17} /> 数据只留在此设备
          </span>
          <span>
            <HeartPulse size={17} /> 按你的目标计算
          </span>
        </div>
      </section>

      <section className="onboarding-panel">
        <div className="onboarding-progress" aria-label="建档进度">
          {[0, 1, 2].map((item) => (
            <span key={item} className={item <= step ? "is-active" : ""} />
          ))}
        </div>

        <div className="onboarding-heading">
          <p className="eyebrow">建立你的健康档案</p>
          <h1>
            {step === 0 && "先认识一下你"}
            {step === 1 && "确定生活节奏"}
            {step === 2 && "记住你的饮食偏好"}
          </h1>
          <p>
            {step === 0 && "这些信息用于估算每日营养参考值，只保存在当前浏览器。"}
            {step === 1 && "活动量和目标会共同影响能量与蛋白质建议。"}
            {step === 2 && "搭配食物时，会自动避开过敏与忌口。可用逗号分隔多项。"}
          </p>
        </div>

        {step === 0 && (
          <div className="form-stack">
            <label className="field">
              <span>怎么称呼你</span>
              <input
                value={profile.name}
                onChange={(event) =>
                  setProfile({ ...profile, name: event.target.value })
                }
                placeholder="可不填"
                autoComplete="nickname"
              />
            </label>
            <div className="field-row">
              <label className="field">
                <span>出生年份</span>
                <input
                  type="number"
                  min="1940"
                  max={new Date().getFullYear()}
                  value={profile.birthYear ?? ""}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      birthYear: event.target.value
                        ? Number(event.target.value)
                        : undefined
                    })
                  }
                  placeholder="例如 1998"
                  inputMode="numeric"
                />
              </label>
              <label className="field">
                <span>生理性别</span>
                <select
                  value={profile.sex}
                  onChange={(event) =>
                    setProfile({ ...profile, sex: event.target.value as Sex })
                  }
                >
                  <option value="unspecified">不填写</option>
                  <option value="female">女性</option>
                  <option value="male">男性</option>
                </select>
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span>身高</span>
                <div className="input-with-unit">
                  <input
                    type="number"
                    min="120"
                    max="230"
                    value={profile.heightCm ?? ""}
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        heightCm: Number(event.target.value)
                      })
                    }
                    placeholder="165"
                    inputMode="decimal"
                  />
                  <small>cm</small>
                </div>
              </label>
              <label className="field">
                <span>体重</span>
                <div className="input-with-unit">
                  <input
                    type="number"
                    min="30"
                    max="250"
                    value={profile.weightKg ?? ""}
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        weightKg: Number(event.target.value)
                      })
                    }
                    placeholder="60"
                    inputMode="decimal"
                  />
                  <small>kg</small>
                </div>
              </label>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="choice-stack">
            <fieldset className="choice-fieldset">
              <legend>平时的活动量</legend>
              {(
                [
                  ["sedentary", "久坐为主", "很少专门运动"],
                  ["light", "轻度活动", "每周活动 1–3 次"],
                  ["moderate", "中等活动", "每周活动 3–5 次"],
                  ["high", "高强度活动", "每周活动 6 次以上"]
                ] as Array<[ActivityLevel, string, string]>
              ).map(([value, label, description]) => (
                <label
                  className={`choice-card${profile.activity === value ? " is-selected" : ""}`}
                  key={value}
                >
                  <input
                    type="radio"
                    name="activity"
                    value={value}
                    checked={profile.activity === value}
                    onChange={() => setProfile({ ...profile, activity: value })}
                  />
                  <span>
                    <strong>{label}</strong>
                    <small>{description}</small>
                  </span>
                  <Check size={17} />
                </label>
              ))}
            </fieldset>
            <fieldset className="choice-fieldset">
              <legend>当前目标</legend>
              <div className="segmented-grid">
                {(
                  [
                    ["balanced", "均衡状态"],
                    ["lose", "减脂"],
                    ["gain", "增肌"],
                    ["maintain", "维持"]
                  ] as Array<[HealthGoal, string]>
                ).map(([value, label]) => (
                  <label
                    className={`segment-option${profile.goal === value ? " is-selected" : ""}`}
                    key={value}
                  >
                    <input
                      type="radio"
                      name="goal"
                      value={value}
                      checked={profile.goal === value}
                      onChange={() => setProfile({ ...profile, goal: value })}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="target-preview">
              <div>
                <span>每日能量参考</span>
                <strong>{formatNutrient(energy?.value ?? 0)} kcal</strong>
              </div>
              <div>
                <span>蛋白质参考</span>
                <strong>{formatNutrient(protein?.value ?? 0)} g</strong>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="form-stack">
            <label className="field">
              <span>过敏食物</span>
              <input
                value={allergiesText}
                onChange={(event) => setAllergiesText(event.target.value)}
                placeholder="例如：乳制品、花生"
              />
            </label>
            <label className="field">
              <span>不喜欢或忌口</span>
              <input
                value={dislikesText}
                onChange={(event) => setDislikesText(event.target.value)}
                placeholder="例如：香菜、内脏"
              />
            </label>
            <div className="privacy-note">
              <ShieldCheck size={20} />
              <p>档案与每日记录留在浏览器本地。你可以随时导出 JSON 备份。</p>
            </div>
          </div>
        )}

        {error && <p className="form-error">{error}</p>}

        <div className="onboarding-actions">
          {step > 0 ? (
            <button className="button ghost" type="button" onClick={() => setStep(step - 1)}>
              <ArrowLeft size={18} /> 返回
            </button>
          ) : (
            <span />
          )}
          <button className="button primary" type="button" onClick={nextStep} disabled={!canContinue}>
            {step === 2 ? "开始使用" : "继续"}
            {step === 2 ? <Check size={18} /> : <ArrowRight size={18} />}
          </button>
        </div>
      </section>
    </main>
  );
}
