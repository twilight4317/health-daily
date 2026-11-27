import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function MetricCard({
  icon: Icon,
  label,
  value,
  unit,
  tone = "green",
  action
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  unit: string;
  tone?: "green" | "blue" | "orange" | "rose";
  action?: ReactNode;
}) {
  return (
    <article className={`metric-card tone-${tone}`}>
      <div className="metric-card-top">
        <span className="metric-icon">
          <Icon size={18} strokeWidth={1.9} />
        </span>
        {action}
      </div>
      <p>{label}</p>
      <div className="metric-value">
        <strong>{value}</strong>
        <span>{unit}</span>
      </div>
    </article>
  );
}
