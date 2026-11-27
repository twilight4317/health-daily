import { useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Check,
  Droplets,
  Info,
  Plus,
  Search,
  ShieldAlert,
  Star,
  X
} from "lucide-react";
import { useAppStore } from "../../store/AppStore";
import { wellnessItems } from "../../data/wellness";
import type {
  WellnessCategory,
  WellnessEvidenceLevel,
  WellnessItem
} from "../../types";

const categoryMeta: Record<
  WellnessCategory | "all",
  { label: string; short: string }
> = {
  all: { label: "全部", short: "全部" },
  tea: { label: "花草与茶叶", short: "茶饮" },
  tonic: { label: "药食同源与滋补", short: "滋补" },
  supplement: { label: "现代保健品", short: "保健品" }
};

const evidenceLabels: Record<WellnessEvidenceLevel, string> = {
  traditional: "传统使用",
  limited: "有限证据",
  established: "营养作用明确"
};

function listText(values: string[]): string {
  return values.join("\n");
}

function parseLines(value: string): string[] {
  return value
    .split(/\n/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function WellnessLibrary({ dateKey }: { dateKey: string }) {
  const {
    data,
    toggleWellnessFavorite,
    addCustomWellnessItem,
    logWellness
  } = useAppStore();
  const [category, setCategory] = useState<WellnessCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<WellnessItem>();
  const [customOpen, setCustomOpen] = useState(false);

  const allItems = useMemo(
    () => [...wellnessItems, ...data.customWellnessItems],
    [data.customWellnessItems]
  );
  const logs = data.wellnessLogs[dateKey] ?? [];
  const filtered = allItems.filter((item) => {
    const categoryMatch = category === "all" || item.category === category;
    const searchable = `${item.name} ${item.summary} ${item.benefits.join(" ")} ${item.risks.join(" ")}`;
    return categoryMatch && searchable.includes(query.trim());
  });

  function countLogs(itemId: string): number {
    return logs.filter((log) => log.itemId === itemId).length;
  }

  return (
    <div className="wellness-layout page-stack">
      <section className="wellness-warning">
        <ShieldAlert size={20} />
        <div>
          <strong>茶饮与滋补资料不是处方</strong>
          <p>
            传统用途与现代研究证据分开标注。孕期、哺乳期、儿童、慢性病或正在服药时，先咨询医生；鹿茸片等原因不提供自行服用剂量。
          </p>
        </div>
      </section>

      <section className="panel wellness-library-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">茶饮与滋补</p>
            <h2>了解益处，也先看见风险</h2>
          </div>
          <button
            className="button primary small"
            type="button"
            onClick={() => setCustomOpen(true)}
          >
            <Plus size={16} /> 新增资料
          </button>
        </div>
        <div className="wellness-toolbar">
          <div className="search-box">
            <Search size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索茶饮、滋补品或保健品"
              aria-label="搜索茶饮与滋补"
            />
          </div>
          <div className="category-scroll">
            {(Object.keys(categoryMeta) as Array<WellnessCategory | "all">).map(
              (entry) => (
                <button
                  key={entry}
                  type="button"
                  className={category === entry ? "is-active" : ""}
                  onClick={() => setCategory(entry)}
                >
                  {categoryMeta[entry].short}
                </button>
              )
            )}
          </div>
        </div>

        <div className="wellness-grid">
          {filtered.map((item) => {
            const count = countLogs(item.id);
            const isFavorite = data.preferences.favoriteWellnessIds.includes(
              item.id
            );
            return (
              <article className="wellness-card" key={item.id}>
                <div className="wellness-card-top">
                  <span className="wellness-emoji">{item.emoji}</span>
                  <span className={`evidence-badge evidence-${item.evidenceLevel}`}>
                    {evidenceLabels[item.evidenceLevel]}
                  </span>
                  <button
                    type="button"
                    className={`icon-button favorite-button${isFavorite ? " is-favorite" : ""}`}
                    onClick={() => toggleWellnessFavorite(item.id)}
                    aria-label={isFavorite ? `取消收藏${item.name}` : `收藏${item.name}`}
                    title={isFavorite ? "取消收藏" : "收藏"}
                  >
                    <Star
                      size={16}
                      fill={isFavorite ? "currentColor" : "none"}
                    />
                  </button>
                </div>
                <p className="wellness-category">
                  {categoryMeta[item.category].label}
                </p>
                <h3>{item.name}</h3>
                <p className="wellness-summary">{item.summary}</p>
                <div className="wellness-risk-preview">
                  <AlertTriangle size={14} />
                  <span>{item.risks[0]}</span>
                </div>
                <div className="wellness-card-actions">
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setSelected(item)}
                  >
                    <Info size={15} /> 利弊与用法
                  </button>
                  <button
                    type="button"
                    className={`wellness-log-button${count ? " is-logged" : ""}`}
                    onClick={() => logWellness(dateKey, item)}
                  >
                    {item.addsWater ? (
                      <>
                        <Droplets size={15} />
                        {count ? `已喝 ${count} 杯` : "今天喝了 +250ml"}
                      </>
                    ) : count ? (
                      <>
                        <Check size={15} /> 今天已使用
                      </>
                    ) : (
                      <>
                        <Plus size={15} /> 标记今天使用
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {selected && (
        <div className="modal-backdrop" onMouseDown={() => setSelected(undefined)}>
          <div
            className="form-modal wellness-detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wellness-detail-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div className="wellness-detail-heading">
                <span>{selected.emoji}</span>
                <div>
                  <p className="eyebrow">
                    {categoryMeta[selected.category].label}
                  </p>
                  <h2 id="wellness-detail-title">{selected.name}</h2>
                </div>
              </div>
              <button
                className="icon-button"
                type="button"
                onClick={() => setSelected(undefined)}
                aria-label="关闭"
                title="关闭"
              >
                <X size={18} />
              </button>
            </div>
            <div className="wellness-detail-body">
              <p className="wellness-detail-summary">{selected.summary}</p>
              <section>
                <h3>
                  <Check size={17} /> 常见益处
                </h3>
                <ul>
                  {selected.benefits.map((benefit) => (
                    <li key={benefit}>{benefit}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h3>
                  <AlertTriangle size={17} /> 风险与注意
                </h3>
                <ul>
                  {selected.risks.map((risk) => (
                    <li key={risk}>{risk}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h3>不宜自行使用的人群</h3>
                <div className="not-suitable-list">
                  {selected.notSuitable.map((entry) => (
                    <span key={entry}>{entry}</span>
                  ))}
                </div>
              </section>
              <section>
                <h3>使用方式</h3>
                <p>{selected.usage}</p>
              </section>
              <section className="evidence-section">
                <h3>证据说明</h3>
                <strong>
                  {evidenceLabels[selected.evidenceLevel]}
                </strong>
                <p>{selected.evidenceNote}</p>
              </section>
            </div>
            <div className="modal-actions">
              <button className="button ghost" type="button" onClick={() => setSelected(undefined)}>
                关闭
              </button>
              <button
                className="button primary"
                type="button"
                onClick={() => logWellness(dateKey, selected)}
              >
                {selected.addsWater ? (
                  <>
                    <Droplets size={17} /> 加入饮水 +250ml
                  </>
                ) : (
                  <>
                    <Check size={17} /> 记录今天使用
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {customOpen && (
        <CustomWellnessModal
          onClose={() => setCustomOpen(false)}
          onSave={(item) => {
            addCustomWellnessItem(item);
            setCustomOpen(false);
          }}
        />
      )}
    </div>
  );
}

function CustomWellnessModal({
  onClose,
  onSave
}: {
  onClose: () => void;
  onSave: (item: WellnessItem) => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<WellnessCategory>("tea");
  const [emoji, setEmoji] = useState("🌿");
  const [summary, setSummary] = useState("");
  const [benefits, setBenefits] = useState("");
  const [risks, setRisks] = useState("");
  const [notSuitable, setNotSuitable] = useState("");
  const [usage, setUsage] = useState("");
  const [evidence, setEvidence] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !summary.trim()) {
      setError("请填写名称和简介。");
      return;
    }
    onSave({
      id: `wellness-${crypto.randomUUID()}`,
      name: name.trim(),
      category,
      emoji: emoji.trim() || "🌿",
      summary: summary.trim(),
      benefits: parseLines(benefits),
      risks: parseLines(risks),
      notSuitable: parseLines(notSuitable),
      usage: usage.trim() || "请根据产品说明或专业人士建议使用。",
      evidenceLevel: category === "supplement" ? "limited" : "traditional",
      evidenceNote:
        evidence.trim() || "自定义资料，尚未添加独立证据说明。",
      addsWater: category === "tea",
      custom: true,
      createdAt: new Date().toISOString()
    });
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="form-modal wellness-editor-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wellness-editor-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">自定义资料</p>
            <h2 id="wellness-editor-title">新增茶饮或保健品</h2>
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
          <div className="modal-scroll-area form-stack">
            <div className="field-row">
              <label className="field">
                <span>名称</span>
                <input value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <label className="field">
                <span>图标</span>
                <input value={emoji} onChange={(event) => setEmoji(event.target.value)} />
              </label>
            </div>
            <label className="field">
              <span>类别</span>
              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as WellnessCategory)
                }
              >
                <option value="tea">花草或茶叶</option>
                <option value="tonic">传统滋补</option>
                <option value="supplement">现代保健品</option>
              </select>
            </label>
            <label className="field">
              <span>简介</span>
              <input
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
              />
            </label>
            <label className="field">
              <span>常见益处（每行一条）</span>
              <textarea
                value={benefits}
                onChange={(event) => setBenefits(event.target.value)}
                rows={3}
              />
            </label>
            <label className="field">
              <span>风险与注意（每行一条）</span>
              <textarea
                value={risks}
                onChange={(event) => setRisks(event.target.value)}
                rows={3}
              />
            </label>
            <label className="field">
              <span>不宜人群（每行一条）</span>
              <textarea
                value={notSuitable}
                onChange={(event) => setNotSuitable(event.target.value)}
                rows={2}
              />
            </label>
            <label className="field">
              <span>使用方式</span>
              <textarea
                value={usage}
                onChange={(event) => setUsage(event.target.value)}
                rows={2}
              />
            </label>
            <label className="field">
              <span>证据说明</span>
              <textarea
                value={evidence}
                onChange={(event) => setEvidence(event.target.value)}
                rows={2}
              />
            </label>
            {error && <p className="form-error">{error}</p>}
          </div>
          <div className="modal-actions">
            <button className="button ghost" type="button" onClick={onClose}>
              取消
            </button>
            <button className="button primary" type="submit">
              <Check size={17} /> 保存资料
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
