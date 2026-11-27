interface ProgressRingProps {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: React.ReactNode;
  ariaLabel?: string;
}

export function ProgressRing({
  value,
  size = 132,
  stroke = 10,
  color = "#2f7b66",
  children,
  ariaLabel = "完成进度"
}: ProgressRingProps) {
  const bounded = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (bounded / 100) * circumference;
  return (
    <div className="progress-ring" style={{ width: size, height: size }} aria-label={ariaLabel}>
      <svg width={size} height={size} role="img">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(23, 63, 53, 0.09)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="progress-ring-content">{children}</div>
    </div>
  );
}
