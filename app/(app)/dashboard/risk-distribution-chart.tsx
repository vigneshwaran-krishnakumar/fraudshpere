"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"

const COLORS = {
  low: "oklch(0.72 0.15 160)",
  medium: "oklch(0.75 0.15 80)",
  high: "oklch(0.55 0.22 25)",
  critical: "oklch(0.50 0.22 25)",
}

export function RiskDistributionChart({
  buckets,
}: {
  buckets: { low: number; medium: number; high: number; critical: number }
}) {
  const data = [
    { name: "Low", value: buckets.low, fill: COLORS.low },
    { name: "Medium", value: buckets.medium, fill: COLORS.medium },
    { name: "High", value: buckets.high, fill: COLORS.high },
    { name: "Critical", value: buckets.critical, fill: COLORS.critical },
  ]

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} barSize={32}>
        <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.03 260)" />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: "oklch(0.65 0.03 250)" }}
          axisLine={{ stroke: "oklch(0.25 0.03 260)" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "oklch(0.65 0.03 250)" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "oklch(0.16 0.025 260)",
            border: "1px solid oklch(0.25 0.03 260)",
            borderRadius: "8px",
            fontSize: "12px",
            color: "oklch(0.95 0.01 260)",
          }}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
