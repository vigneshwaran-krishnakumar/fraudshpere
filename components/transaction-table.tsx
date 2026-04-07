"use client"

import { RiskBadge } from "@/components/risk-badge"
import type { Transaction } from "@/lib/store"

export function TransactionTable({ transactions }: { transactions: Transaction[] }) {
  if (transactions.length === 0) {
    return (
      <div className="flex items-center justify-center py-10 text-sm text-muted-foreground">
        No transactions yet
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              ID
            </th>
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Sender
            </th>
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Receiver
            </th>
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Amount
            </th>
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Channel
            </th>
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Risk
            </th>
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Time
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr
              key={tx.id}
              className="border-b border-border/50 transition-colors hover:bg-secondary/50"
            >
              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                {tx.id.slice(0, 12)}...
              </td>
              <td className="px-4 py-3 font-mono text-xs text-foreground">{tx.sender}</td>
              <td className="px-4 py-3 font-mono text-xs text-foreground">{tx.receiver}</td>
              <td className="px-4 py-3 font-mono text-xs text-foreground">
                {"\u20B9"}{tx.amount.toLocaleString()}
              </td>
              <td className="px-4 py-3">
                <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
                  {tx.channel}
                </span>
              </td>
              <td className="px-4 py-3">
                <RiskBadge score={tx.riskScore} />
              </td>
              <td className="px-4 py-3 text-xs text-muted-foreground">
                {new Date(tx.timestamp).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
