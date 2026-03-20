interface SentimentBadgeProps {
  sentiment: string;
  size?: "sm" | "md" | "lg";
}

export default function SentimentBadge({ sentiment, size = "sm" }: SentimentBadgeProps) {
  const styles: Record<string, string> = {
    Positive: "bg-green-100 text-green-800 border-green-200",
    Neutral: "bg-amber-100 text-amber-800 border-amber-200",
    Negative: "bg-red-100 text-red-800 border-red-200",
  };

  const sizeClasses = {
    sm: "text-xs px-2.5 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border ${
        styles[sentiment] || styles.Neutral
      } ${sizeClasses[size]}`}
    >
      {sentiment}
    </span>
  );
}
