"use client"

import useSWR from "swr"
import { Header } from "@/components/header"
import { DashboardCard } from "@/components/dashboard-card"
import { BarChart3, PieChart as PieChartIcon, TrendingUp, Percent } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
  LineChart,
  Line,
} from "recharts"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const RISK_COLORS = {
  low: "oklch(0.72 0.15 160)",
  medium: "oklch(0.75 0.15 80)",
  high: "oklch(0.55 0.22 25)",
  critical: "oklch(0.50 0.22 25)",
}

const CHANNEL_COLORS: Record<string, string> = {
  UPI: "oklch(0.62 0.18 250)",
  ATM: "oklch(0.75 0.15 80)",
  NetBanking: "oklch(0.72 0.15 160)",
  Wallet: "oklch(0.65 0.20 300)",
}

const tooltipStyle = {
  backgroundColor: "oklch(0.16 0.025 260)",
  border: "1px solid oklch(0.25 0.03 260)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "oklch(0.95 0.01 260)",
}

export default function AnalyticsPage() {
  const { data } = useSWR("/api/analytics", fetcher, { refreshInterval: 5000 })

  const analytics = data || {
    total: 0,
    suspicious: 0,
    suspiciousRatio: "0",
    riskBuckets: { low: 0, medium: 0, high: 0, critical: 0 },
    channelBreakdown: {},
    timeSeries: [],
    totalAmount: 0,
  }

  const riskData = [
    { name: "Low", value: analytics.riskBuckets.low, fill: RISK_COLORS.low },
    { name: "Medium", value: analytics.riskBuckets.medium, fill: RISK_COLORS.medium },
    { name: "High", value: analytics.riskBuckets.high, fill: RISK_COLORS.high },
    { name: "Critical", value: analytics.riskBuckets.critical, fill: RISK_COLORS.critical },
  ]

  const channelData = Object.entries(analytics.channelBreakdown).map(
    ([channel, stats]: [string, { total: number; suspicious: number }]) => ({
      name: channel,
      total: stats.total,
      suspicious: stats.suspicious,
      fill: CHANNEL_COLORS[channel] || "oklch(0.5 0.1 260)",
    })
  )

  return (
    <div className="flex flex-col">
      <Header title="Analytics" subtitle="Fraud trend analysis & intelligence reporting" />
      <div className="flex flex-col gap-6 p-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DashboardCard
            title="Total Analyzed"
            value={analytics.total.toLocaleString()}
            icon={<BarChart3 className="h-5 w-5" />}
          />
          <DashboardCard
            title="Flagged"
            value={analytics.suspicious}
            subtitle="Suspicious transactions"
            icon={<TrendingUp className="h-5 w-5" />}
            className="border-destructive/20"
          />
          <DashboardCard
            title="Suspicion Ratio"
            value={`${analytics.suspiciousRatio}%`}
            icon={<Percent className="h-5 w-5" />}
          />
          <DashboardCard
            title="Total Volume"
            value={`${"\u20B9"}${(analytics.totalAmount / 100000).toFixed(1)}L`}
            icon={<PieChartIcon className="h-5 w-5" />}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Risk Score Distribution */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-foreground">Risk Score Distribution</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={riskData} barSize={48}>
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
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {riskData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Channel Fraud Breakdown */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-foreground">Channel Fraud Breakdown</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={channelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="suspicious"
                >
                  {channelData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: number, name: string) => [
                    `${value} suspicious`,
                    name,
                  ]}
                />
                <Legend
                  iconSize={8}
                  wrapperStyle={{ fontSize: "11px", color: "oklch(0.65 0.03 250)" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Time-series Fraud Trend */}
          <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
            <h3 className="mb-4 text-sm font-semibold text-foreground">
              Fraud Activity Timeline (24h)
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={analytics.timeSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.03 260)" />
                <XAxis
                  dataKey="hour"
                  tick={{ fontSize: 10, fill: "oklch(0.65 0.03 250)" }}
                  axisLine={{ stroke: "oklch(0.25 0.03 260)" }}
                  tickLine={false}
                  interval={3}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "oklch(0.65 0.03 250)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="oklch(0.62 0.18 250)"
                  strokeWidth={2}
                  dot={false}
                  name="Total"
                />
                <Line
                  type="monotone"
                  dataKey="suspicious"
                  stroke="oklch(0.55 0.22 25)"
                  strokeWidth={2}
                  dot={false}
                  name="Suspicious"
                />
                <Legend
                  iconSize={8}
                  wrapperStyle={{ fontSize: "11px", color: "oklch(0.65 0.03 250)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Channel Table */}
        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h3 className="text-sm font-semibold text-foreground">Channel Detail Breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Channel
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Total Txns
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Suspicious
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Fraud Rate
                  </th>
                </tr>
              </thead>
              <tbody>
                {channelData.map((ch) => (
                  <tr key={ch.name} className="border-b border-border/50 hover:bg-secondary/50">
                    <td className="px-5 py-3 font-medium text-foreground">{ch.name}</td>
                    <td className="px-5 py-3 font-mono text-foreground">{ch.total}</td>
                    <td className="px-5 py-3 font-mono text-destructive">{ch.suspicious}</td>
                    <td className="px-5 py-3 font-mono text-foreground">
                      {ch.total > 0 ? ((ch.suspicious / ch.total) * 100).toFixed(1) : "0"}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
