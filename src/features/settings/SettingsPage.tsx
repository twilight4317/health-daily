import { useEffect, useRef, useState } from "react";
import {
  Database,
  Download,
  HardDrive,
  LockKeyhole,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Upload
} from "lucide-react";
import { useAppStore } from "../../store/AppStore";
import { exportAppData, validateAppData } from "../../lib/storage";
import type { ActivityLevel, HealthGoal, Profile, Sex } from "../../types";
import { PageHeader } from "../../components/PageHeader";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function listText(values: string[]): string {
  return values.join("、");
}

function parseList(value: string): string[] {
  return value
    .split(/[,，、;；]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function SettingsPage() {
  const { data, updateProfile, replaceData, resetData } = useAppStore();
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(
    null
  );
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [profileDraft, setProfileDraft] = useState<Profile>(data.profile);
  const localBytes = new Blob([JSON.stringify(data)]).size;

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  function saveProfile() {
    updateProfile(profileDraft);
    setMessage({ tone: "success", text: "个人档案已更新，营养目标已重新计算。" });
  }

  function downloadBackup() {
    const blob = new Blob([exportAppData(data)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `健康日常备份-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage({ tone: "success", text: "备份文件已导出。" });
  }

  async function importBackup(file: File) {
    try {
      const data = JSON.parse(await file.text());
      const result = validateAppData(data);
      if (!result.ok) {
        setMessage({ tone: "error", text: result.error });
        return;
      }
      if (!window.confirm("导入会替换当前设备中的全部记录，是否继续？")) return;
      replaceData(result.data);
      setProfileDraft(result.data.profile);
      setMessage({ tone: "success", text: "备份已恢复。" });
    } catch {
      setMessage({ tone: "error", text: "无法读取这个备份文件。" });
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function installApp() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  function resetAll() {
    if (!window.confirm("将清空当前浏览器中的档案与全部记录，是否继续？")) return;
    resetData();
    window.location.hash = "/";
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="个人设置"
        title="你的档案与数据"
        description="调整个人参数，或在不同设备之间迁移本地记录。"
      />

      {message && (
        <div className={`toast-message is-${message.tone}`} role="status">
          {message.text}
        </div>
      )}

      <div className="settings-grid">
        <section className="panel settings-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">基础档案</p>
              <h2>让目标更贴近你</h2>
            </div>
            <button className="button primary small" type="button" onClick={saveProfile}>
              <Save size={16} /> 保存
            </button>
          </div>
          <div className="form-stack">
            <div className="field-row">
              <label className="field">
                <span>称呼</span>
                <input
                  value={profileDraft.name}
                  onChange={(event) =>
                    setProfileDraft({ ...profileDraft, name: event.target.value })
                  }
                  placeholder="可不填"
                />
              </label>
              <label className="field">
                <span>出生年份</span>
                <input
                  type="number"
                  min="1940"
                  max={new Date().getFullYear()}
                  value={profileDraft.birthYear ?? ""}
                  onChange={(event) =>
                    setProfileDraft({
                      ...profileDraft,
                      birthYear: event.target.value
                        ? Number(event.target.value)
                        : undefined
                    })
                  }
                />
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span>生理性别</span>
                <select
                  value={profileDraft.sex}
                  onChange={(event) =>
                    setProfileDraft({
                      ...profileDraft,
                      sex: event.target.value as Sex
                    })
                  }
                >
                  <option value="unspecified">不填写</option>
                  <option value="female">女性</option>
                  <option value="male">男性</option>
                </select>
              </label>
              <label className="field">
                <span>活动量</span>
                <select
                  value={profileDraft.activity}
                  onChange={(event) =>
                    setProfileDraft({
                      ...profileDraft,
                      activity: event.target.value as ActivityLevel
                    })
                  }
                >
                  <option value="sedentary">久坐为主</option>
                  <option value="light">轻度活动</option>
                  <option value="moderate">中等活动</option>
                  <option value="high">高强度活动</option>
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
                    value={profileDraft.heightCm ?? ""}
                    onChange={(event) =>
                      setProfileDraft({
                        ...profileDraft,
                        heightCm: Number(event.target.value)
                      })
                    }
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
                    value={profileDraft.weightKg ?? ""}
                    onChange={(event) =>
                      setProfileDraft({
                        ...profileDraft,
                        weightKg: Number(event.target.value)
                      })
                    }
                  />
                  <small>kg</small>
                </div>
              </label>
            </div>
            <label className="field">
              <span>当前目标</span>
              <select
                value={profileDraft.goal}
                onChange={(event) =>
                  setProfileDraft({
                    ...profileDraft,
                    goal: event.target.value as HealthGoal
                  })
                }
              >
                <option value="balanced">均衡状态</option>
                <option value="lose">减脂</option>
                <option value="gain">增肌</option>
                <option value="maintain">维持</option>
              </select>
            </label>
            <label className="field">
              <span>过敏食物</span>
              <input
                value={listText(profileDraft.allergies)}
                onChange={(event) =>
                  setProfileDraft({
                    ...profileDraft,
                    allergies: parseList(event.target.value)
                  })
                }
                placeholder="例如：乳制品、花生"
              />
            </label>
            <label className="field">
              <span>忌口或不喜欢的食物</span>
              <input
                value={listText(profileDraft.dislikes)}
                onChange={(event) =>
                  setProfileDraft({
                    ...profileDraft,
                    dislikes: parseList(event.target.value)
                  })
                }
                placeholder="例如：香菜、内脏"
              />
            </label>
          </div>
        </section>

        <div className="settings-side">
          <section className="panel settings-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">数据</p>
                <h2>备份与恢复</h2>
              </div>
              <Database size={20} />
            </div>
            <div className="storage-card">
              <HardDrive size={21} />
              <div>
                <span>当前本地数据</span>
                <strong>{(localBytes / 1024).toFixed(1)} KB</strong>
              </div>
            </div>
            <div className="settings-actions">
              <button className="button secondary" type="button" onClick={downloadBackup}>
                <Download size={17} /> 导出 JSON 备份
              </button>
              <button
                className="button secondary"
                type="button"
                onClick={() => fileInput.current?.click()}
              >
                <Upload size={17} /> 导入备份
              </button>
              <input
                ref={fileInput}
                className="visually-hidden"
                type="file"
                accept="application/json,.json"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void importBackup(file);
                }}
              />
            </div>
            <p className="settings-note">
              备份包含档案、每日状态、餐盘、现有食材、自定义食物、茶饮滋补记录、收藏和偏好。请妥善保管导出文件。
            </p>
          </section>

          <section className="panel settings-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">应用</p>
                <h2>随手打开</h2>
              </div>
              <Smartphone size={20} />
            </div>
            {installPrompt ? (
              <button className="button primary full-width" type="button" onClick={installApp}>
                <Smartphone size={17} /> 添加到设备
              </button>
            ) : (
              <div className="install-hint">
                <Smartphone size={18} />
                <span>可从浏览器菜单添加到主屏幕或收藏栏</span>
              </div>
            )}
            <p className="settings-note">
              应用支持离线打开。网络恢复后，新版本会在下一次启动时自动更新。
            </p>
          </section>

          <section className="panel settings-panel privacy-panel">
            <div className="privacy-title">
              <ShieldCheck size={21} />
              <h2>本地优先</h2>
            </div>
            <p>
              档案和记录只保存在此浏览器，不会上传到 GitHub 或任何第三方服务。
              若更换设备，可使用 JSON 备份迁移。
            </p>
            <div className="privacy-badges">
              <span>
                <LockKeyhole size={14} /> 无账号
              </span>
              <span>
                <HardDrive size={14} /> 本地存储
              </span>
            </div>
          </section>
        </div>
      </div>

      <section className="danger-zone">
        <div>
          <strong>清空本地数据</strong>
          <span>删除此设备上的全部健康档案与记录</span>
        </div>
        <button className="button danger" type="button" onClick={resetAll}>
          <RotateCcw size={16} /> 清空
        </button>
      </section>
    </div>
  );
}
