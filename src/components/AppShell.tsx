import { useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { Leaf, MoreHorizontal, X } from "lucide-react";
import { appModules } from "../app/modules";
import { useAppStore } from "../store/AppStore";

export function AppShell({ children }: { children: ReactNode }) {
  const { data } = useAppStore();
  const [moreOpen, setMoreOpen] = useState(false);
  const visibleModules = appModules.filter(
    (module) => !data.preferences.hiddenModules.includes(module.id)
  );
  const mobilePrimary = visibleModules.filter((module) => module.mobilePrimary);
  const primaryLimit = visibleModules.length > 4 ? 3 : 4;
  const primaryNav = mobilePrimary.slice(0, primaryLimit);
  const overflowModules = visibleModules.filter(
    (module) => !primaryNav.some((primary) => primary.id === module.id)
  );

  return (
    <div className="app-shell">
      <aside className="desktop-sidebar">
        <NavLink className="sidebar-brand" to="/" aria-label="健康日常首页">
          <span className="brand-mark">
            <Leaf size={20} />
          </span>
          <span>
            <strong>健康日常</strong>
            <small>Personal health</small>
          </span>
        </NavLink>
        <nav className="sidebar-nav" aria-label="主导航">
          {visibleModules.map((module) => {
            const Icon = module.icon;
            return (
              <NavLink
                key={module.id}
                to={module.path}
                end={module.path === "/"}
                className={({ isActive }) => (isActive ? "is-active" : "")}
              >
                <Icon size={19} strokeWidth={1.9} />
                <span>{module.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <NavLink className="profile-chip" to="/settings">
            <span className="avatar">
              {data.profile.name ? data.profile.name.slice(0, 1) : "我"}
            </span>
            <span>
              <strong>{data.profile.name || "我的档案"}</strong>
              <small>本地保存</small>
            </span>
          </NavLink>
        </div>
      </aside>

      <div className="app-content">
        <header className="mobile-topbar">
          <NavLink className="mobile-brand" to="/">
            <span className="brand-mark">
              <Leaf size={18} />
            </span>
            <strong>健康日常</strong>
          </NavLink>
          <span className="mobile-avatar">
            {data.profile.name ? data.profile.name.slice(0, 1) : "我"}
          </span>
        </header>
        <main className="page-content">{children}</main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="移动端主导航">
        {primaryNav.map((module) => {
          const Icon = module.icon;
          return (
            <NavLink
              key={module.id}
              to={module.path}
              end={module.path === "/"}
              className={({ isActive }) => (isActive ? "is-active" : "")}
            >
              <Icon size={20} strokeWidth={1.9} />
              <span>{module.shortLabel}</span>
            </NavLink>
          );
        })}
        {overflowModules.length > 0 && (
          <button type="button" onClick={() => setMoreOpen(true)}>
            <MoreHorizontal size={20} />
            <span>更多</span>
          </button>
        )}
      </nav>

      {moreOpen && (
        <div className="sheet-backdrop" onClick={() => setMoreOpen(false)}>
          <div className="more-sheet" onClick={(event) => event.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-heading">
              <h2>更多</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setMoreOpen(false)}
                aria-label="关闭"
                title="关闭"
              >
                <X size={18} />
              </button>
            </div>
            <div className="more-grid">
              {overflowModules.map((module) => {
                const Icon = module.icon;
                return (
                  <NavLink
                    key={module.id}
                    to={module.path}
                    onClick={() => setMoreOpen(false)}
                  >
                    <Icon size={21} />
                    <span>{module.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
