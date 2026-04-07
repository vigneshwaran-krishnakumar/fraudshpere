import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

export function DashboardCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  className,
}: {
  title: string
  value: string | number
  subtitle?: string
  icon?: ReactNode
  trend?: { value: string; positive: boolean }
  className?: string
}) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:border-primary/30", className)}>
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </span>
          <span className="text-2xl font-bold text-foreground">{value}</span>
          {subtitle && (
            <span className="text-xs text-muted-foreground">{subtitle}</span>
          )}
          {trend && (
            <span
              className={cn(
                "text-xs font-medium",
                trend.positive ? "text-success" : "text-destructive"
              )}
            >
              {trend.positive ? "+" : ""}{trend.value}
            </span>
          )}
        </div>
        {icon && (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
