"use client"

import { RiskBadge } from "@/components/risk-badge"
import type { Transaction } from "@/lib/store"
import { ArrowRight } from "lucide-react"

export function ActivityFeed({ transactions }: { transactions: Transaction[] }) {
  return (
    <div className="flex-1 rounded-xl border border-border bg-card p-5">
      <div className="mb-3 flex items-center gap-2">
        <div className="relative flex h-2 w-2">
          <span className="pulse-glow absolute inline-flex h-full w-full rounded-full bg-primary" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">Live Feed</h3>
      </div>
      <div className="flex flex-col gap-2.5">
        {transactions.map((tx) => (
          <div
            key={tx.id}
            className="flex items-center gap-3 rounded-lg bg-secondary/50 px-3 py-2 text-xs transition-all hover:bg-secondary"
          >
            <div className="flex items-center gap-1.5 font-mono text-foreground">
              <span className="truncate max-w-[70px]">{tx.sender}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground" />
              <span className="truncate max-w-[70px]">{tx.receiver}</span>
            </div>
            <span className="ml-auto font-mono text-foreground">{"\u20B9"}{tx.amount.toLocaleString()}</span>
            <RiskBadge score={tx.riskScore} />
          </div>
        ))}
      </div>
    </div>
  )
}
