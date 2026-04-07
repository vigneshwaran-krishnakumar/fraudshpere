"use client"

import useSWR from "swr"
import {
  Activity,
  AlertTriangle,
  DollarSign,
  Shield,
  TrendingUp,
  Zap,
} from "lucide-react"
import { Header } from "@/components/header"
import { DashboardCard } from "@/components/dashboard-card"
import { TransactionTable } from "@/components/transaction-table"
import { FraudIntensityMeter } from "@/components/fraud-meter"
import { RiskDistributionChart } from "./risk-distribution-chart"
import { ChannelBreakdownChart } from "./channel-breakdown-chart"
import { ActivityFeed } from "./activity-feed"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function DashboardPage() {
  const { data, mutate } = useSWR("/api/transactions", fetcher, {
    refreshInterval: 5000,
  })

  // Simulate new transactions periodically
  useSWR("/api/simulate", async (url) => {
    await fetch(url, { method: "POST" })
    mutate()
    return null
  }, {
    refreshInterval: 8000,
    revalidateOnFocus: false,
  })

  const transactions = data?.transactions || []
  const analytics = data?.analytics || {
    total: 0,
    suspicious: 0,
    suspiciousRatio: "0",
    riskBuckets: { low: 0, medium: 0, high: 0, critical: 0 },
    channelBreakdown: {},
    timeSeries: [],
    totalAmount: 0,
  }

  return (
    <div className="flex flex-col">
      <Header title="Command Center" subtitle="Real-time cross-channel fraud monitoring" />
      <div className="flex flex-col gap-6 p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DashboardCard
            title="Total Transactions"
            value={analytics.total.toLocaleString()}
            subtitle="All channels combined"
            icon={<Activity className="h-5 w-5" />}
          />
          <DashboardCard
            title="Suspicious"
            value={analytics.suspicious}
            subtitle={`${analytics.suspiciousRatio}% of total`}
            icon={<AlertTriangle className="h-5 w-5" />}
            className="border-destructive/20"
          />
          <DashboardCard
            title="Volume Processed"
            value={`${"\u20B9"}${(analytics.totalAmount / 100000).toFixed(1)}L`}
            subtitle="Total transaction volume"
            icon={<DollarSign className="h-5 w-5" />}
          />
          <DashboardCard
            title="Risk Engine"
            value="Active"
            subtitle="v2.4 Multi-layer scoring"
            icon={<Shield className="h-5 w-5" />}
            trend={{ value: "98.2% accuracy", positive: true }}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Risk Distribution</h3>
            </div>
            <RiskDistributionChart buckets={analytics.riskBuckets} />
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Channel Breakdown</h3>
            </div>
            <ChannelBreakdownChart data={analytics.channelBreakdown} />
          </div>
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-4 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <h3 className="text-sm font-semibold text-foreground">Fraud Intensity</h3>
              </div>
              <FraudIntensityMeter ratio={Number(analytics.suspiciousRatio)} />
            </div>
            <ActivityFeed transactions={transactions.slice(0, 5)} />
          </div>
        </div>

        {/* Transaction Table */}
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h3 className="text-sm font-semibold text-foreground">Recent Transactions</h3>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              Last {Math.min(transactions.length, 15)}
            </span>
          </div>
          <TransactionTable transactions={transactions.slice(0, 15)} />
        </div>
      </div>
    </div>
  )
}
