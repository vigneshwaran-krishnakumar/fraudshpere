"use client"

import useSWR from "swr"
import { useState } from "react"
import { Header } from "@/components/header"
import { RiskBadge } from "@/components/risk-badge"
import { AlertTriangle, Eye, Filter, Shield } from "lucide-react"
import Link from "next/link"
import type { Transaction } from "@/lib/store"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type RiskTab = "all" | "critical" | "high" | "medium"

export default function AlertsPage() {
  const { data } = useSWR("/api/transactions", fetcher, { refreshInterval: 5000 })
  const [activeTab, setActiveTab] = useState<RiskTab>("all")

  const allSuspicious: Transaction[] = (data?.transactions || []).filter(
    (t: Transaction) => t.isSuspicious
  )

  const filtered = allSuspicious.filter((tx) => {
    if (activeTab === "all") return true
    if (activeTab === "critical") return tx.riskScore >= 75
    if (activeTab === "high") return tx.riskScore >= 50 && tx.riskScore < 75
    if (activeTab === "medium") return tx.riskScore >= 25 && tx.riskScore < 50
    return true
  })

  const tabs: { key: RiskTab; label: string; count: number }[] = [
    { key: "all", label: "All Alerts", count: allSuspicious.length },
    {
      key: "critical",
      label: "Critical",
      count: allSuspicious.filter((t) => t.riskScore >= 75).length,
    },
    {
      key: "high",
      label: "High",
      count: allSuspicious.filter((t) => t.riskScore >= 50 && t.riskScore < 75).length,
    },
    {
      key: "medium",
      label: "Medium",
      count: allSuspicious.filter((t) => t.riskScore >= 25 && t.riskScore < 50).length,
    },
  ]

  return (
    <div className="flex flex-col">
      <Header title="Alert Center" subtitle="Suspicious transaction monitoring & investigation" />
      <div className="flex flex-col gap-6 p-6">
        {/* Stats bar */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <span className="text-sm font-semibold text-destructive">{allSuspicious.length}</span>
            <span className="text-xs text-muted-foreground">Active Alerts</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-xs text-muted-foreground">Risk Engine Active</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 rounded-lg bg-secondary p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-all ${
                activeTab === tab.key
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px]">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Alert Cards */}
        <div className="flex flex-col gap-3">
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16">
              <Filter className="mb-3 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No alerts match this filter</p>
            </div>
          )}
          {filtered.map((tx) => (
            <div
              key={tx.id}
              className="rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:border-destructive/30"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <RiskBadge score={tx.riskScore} size="md" />
                    <span className="font-mono text-xs text-muted-foreground">{tx.id}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-foreground">
                    <span className="font-mono">{tx.sender}</span>
                    <span className="text-muted-foreground">{"-->"}</span>
                    <span className="font-mono">{tx.receiver}</span>
                    <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">
                      {tx.channel}
                    </span>
                  </div>
                  <div className="text-lg font-bold text-foreground">
                    {"\u20B9"}{tx.amount.toLocaleString()}
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:items-end">
                  <span className="text-xs text-muted-foreground">
                    {new Date(tx.timestamp).toLocaleString()}
                  </span>
                  <Link
                    href="/network"
                    className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                  >
                    <Eye className="h-3 w-3" />
                    View Network
                  </Link>
                </div>
              </div>
              {/* Reasons */}
              <div className="mt-4 border-t border-border/50 pt-3">
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Suspicion Reasoning
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {tx.reasons.map((reason, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-destructive/10 px-2 py-1 text-[10px] text-destructive"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
