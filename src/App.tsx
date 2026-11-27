import { Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { Onboarding } from "./features/onboarding/Onboarding";
import { useAppStore } from "./store/AppStore";
import { appModules } from "./app/modules";

export default function App() {
  const { data, completeOnboarding } = useAppStore();

  if (!data.profile.onboardingComplete) {
    return <Onboarding onComplete={completeOnboarding} />;
  }

  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="route-loading" aria-label="正在加载">
            <span />
            <span />
            <span />
          </div>
        }
      >
        <Routes>
          {appModules.map((module) => {
            const Component = module.component;
            return (
              <Route
                key={module.id}
                path={module.path}
                element={<Component />}
              />
            );
          })}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}
