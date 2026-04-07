"use client"

import { cn } from "@/lib/utils"

export function FraudIntensityMeter({ ratio }: { ratio: number }) {
  const percentage = Math.min(100, Math.max(0, ratio))
  const level =
    percentage >= 60 ? "critical" : percentage >= 40 ? "high" : percentage >= 20 ? "medium" : "low"

  const colors = {
    critical: "bg-destructive",
    high: "bg-destructive/80",
    medium: "bg-warning",
    low: "bg-success",
  }

  const labels = {
    critical: "CRITICAL",
    high: "HIGH",
    medium: "ELEVATED",
    low: "NORMAL",
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Threat Level
        </span>
        <span
          className={cn(
            "text-xs font-bold",
            level === "critical" || level === "high" ? "text-destructive" :
            level === "medium" ? "text-warning" : "text-success"
          )}
        >
          {labels[level]}
        </span>
      </div>
      <div className="relative h-3 overflow-hidden rounded-full bg-secondary">
        <div
          className={cn("h-full rounded-full transition-all duration-1000", colors[level])}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground">
        <span>0%</span>
        <span className="font-mono">{percentage.toFixed(1)}%</span>
        <span>100%</span>
      </div>
    </div>
  )
}
