import { percentage } from "../lib/nutrition";

interface ProgressBarProps {
  value: number;
  target: number;
  color?: string;
  label?: string;
  compact?: boolean;
}

export function ProgressBar({
  value,
  target,
  color = "#2f7b66",
  label,
  compact = false
}: ProgressBarProps) {
  const progress = Math.min(100, percentage(value, target));
  return (
    <div className={`progress-shell${compact ? " is-compact" : ""}`}>
      {label && (
        <div className="progress-label">
          <span>{label}</span>
          <strong>{Math.round(progress)}%</strong>
        </div>
      )}
      <div className="progress-track" aria-hidden="true">
        <span
          className="progress-fill"
          style={{ width: `${Math.max(progress, value > 0 ? 2 : 0)}%`, background: color }}
        />
      </div>
    </div>
  );
}
