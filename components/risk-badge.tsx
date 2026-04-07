import { cn } from "@/lib/utils"

export function RiskBadge({ score, size = "sm" }: { score: number; size?: "sm" | "md" }) {
  const level =
    score >= 75 ? "critical" : score >= 50 ? "high" : score >= 25 ? "medium" : "low"

  const colors = {
    critical: "bg-destructive/15 text-destructive border-destructive/30",
    high: "bg-destructive/10 text-destructive border-destructive/20",
    medium: "bg-warning/15 text-warning border-warning/30",
    low: "bg-success/15 text-success border-success/30",
  }

  const labels = {
    critical: "Critical",
    high: "High",
    medium: "Medium",
    low: "Low",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-medium",
        colors[level],
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs"
      )}
    >
      {labels[level]} ({score})
    </span>
  )
}
