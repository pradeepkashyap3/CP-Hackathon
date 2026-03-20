"use client";

interface SentimentDonutProps {
  positive: number;
  neutral: number;
  negative: number;
}

export default function SentimentDonut({ positive, neutral, negative }: SentimentDonutProps) {
  const total = positive + neutral + negative;
  if (total === 0) return null;

  const size = 160;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const positivePct = (positive / total) * 100;
  const neutralPct = (neutral / total) * 100;
  const negativePct = (negative / total) * 100;

  const positiveLen = (positivePct / 100) * circumference;
  const neutralLen = (neutralPct / 100) * circumference;
  const negativeLen = (negativePct / 100) * circumference;

  const positiveOffset = 0;
  const neutralOffset = -(positiveLen);
  const negativeOffset = -(positiveLen + neutralLen);

  return (
    <div className="flex items-center gap-6">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Positive */}
          {positive > 0 && (
            <circle
              cx={size / 2} cy={size / 2} r={radius}
              fill="none" stroke="#22c55e" strokeWidth={strokeWidth}
              strokeDasharray={`${positiveLen} ${circumference - positiveLen}`}
              strokeDashoffset={positiveOffset}
            />
          )}
          {/* Neutral */}
          {neutral > 0 && (
            <circle
              cx={size / 2} cy={size / 2} r={radius}
              fill="none" stroke="#f59e0b" strokeWidth={strokeWidth}
              strokeDasharray={`${neutralLen} ${circumference - neutralLen}`}
              strokeDashoffset={neutralOffset}
            />
          )}
          {/* Negative */}
          {negative > 0 && (
            <circle
              cx={size / 2} cy={size / 2} r={radius}
              fill="none" stroke="#ef4444" strokeWidth={strokeWidth}
              strokeDasharray={`${negativeLen} ${circumference - negativeLen}`}
              strokeDashoffset={negativeOffset}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-800">{total}</span>
          <span className="text-xs text-slate-400">calls</span>
        </div>
      </div>
      <div className="space-y-2">
        <LegendItem color="bg-green-500" label="Positive" count={positive} pct={positivePct} />
        <LegendItem color="bg-amber-500" label="Neutral" count={neutral} pct={neutralPct} />
        <LegendItem color="bg-red-500" label="Negative" count={negative} pct={negativePct} />
      </div>
    </div>
  );
}

function LegendItem({ color, label, count, pct }: { color: string; label: string; count: number; pct: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`w-3 h-3 rounded-full ${color}`} />
      <span className="text-sm text-slate-600">{label}</span>
      <span className="text-sm font-bold text-slate-800">{count}</span>
      <span className="text-xs text-slate-400">({Math.round(pct)}%)</span>
    </div>
  );
}
