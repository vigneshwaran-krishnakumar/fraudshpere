"use client"

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"

const CHANNEL_COLORS: Record<string, string> = {
  UPI: "oklch(0.62 0.18 250)",
  ATM: "oklch(0.75 0.15 80)",
  NetBanking: "oklch(0.72 0.15 160)",
  Wallet: "oklch(0.65 0.20 300)",
}

export function ChannelBreakdownChart({
  data,
}: {
  data: Record<string, { total: number; suspicious: number }>
}) {
  const chartData = Object.entries(data).map(([channel, stats]) => ({
    name: channel,
    value: stats.total,
    suspicious: stats.suspicious,
    fill: CHANNEL_COLORS[channel] || "oklch(0.5 0.1 260)",
  }))

  if (chartData.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center text-xs text-muted-foreground">
        Loading channel data...
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: "oklch(0.16 0.025 260)",
            border: "1px solid oklch(0.25 0.03 260)",
            borderRadius: "8px",
            fontSize: "12px",
            color: "oklch(0.95 0.01 260)",
          }}
          formatter={(value: number, name: string) => [`${value} txns`, name]}
        />
        <Legend
          iconSize={8}
          wrapperStyle={{ fontSize: "11px", color: "oklch(0.65 0.03 250)" }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
