interface ScoreGaugeProps {
  score: number;
  maxScore?: number;
  size?: number;
  label?: string;
}

function getGrade(score: number): { letter: string; color: string } {
  if (score >= 9) return { letter: "A+", color: "#16a34a" };
  if (score >= 8) return { letter: "A", color: "#22c55e" };
  if (score >= 7) return { letter: "B+", color: "#65a30d" };
  if (score >= 6) return { letter: "B", color: "#84cc16" };
  if (score >= 5) return { letter: "C", color: "#eab308" };
  if (score >= 4) return { letter: "D", color: "#f59e0b" };
  return { letter: "F", color: "#ef4444" };
}

export default function ScoreGauge({ score, maxScore = 10, size = 140, label }: ScoreGaugeProps) {
  const pct = (score / maxScore) * 100;
  const { letter, color } = getGrade(score);
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="8"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color }}>{score}</span>
          <span className="text-xs text-slate-400">/ {maxScore}</span>
        </div>
      </div>
      <span
        className="text-sm font-bold px-3 py-0.5 rounded-full"
        style={{ backgroundColor: `${color}20`, color }}
      >
        Grade: {letter}
      </span>
      {label && <span className="text-xs text-slate-400">{label}</span>}
    </div>
  );
}

export { getGrade };
