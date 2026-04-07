"use client"

import useSWR from "swr"
import { Header } from "@/components/header"
import { RiskBadge } from "@/components/risk-badge"
import {
  ShieldCheck,
  Download,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function CompliancePage() {
  const { data, isLoading } = useSWR("/api/compliance", fetcher, {
    refreshInterval: 10000,
  })

  const handleExport = () => {
    if (!data) return
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `SAR-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (isLoading || !data) {
    return (
      <div className="flex flex-col">
        <Header title="Compliance" subtitle="Regulatory reporting & SAR generation" />
        <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">
          Generating compliance report...
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <Header title="Compliance" subtitle="Regulatory reporting & SAR generation" />
      <div className="flex flex-col gap-6 p-6">
        {/* Report Header */}
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Suspicious Activity Report
              </h2>
              <p className="text-xs text-muted-foreground">
                Report ID: {data.reportId}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {new Date(data.generatedAt).toLocaleString()}
              </span>
            </div>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
          </div>
        </div>

        {/* Confidence & Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" />
              Confidence Score
            </div>
            <div className="mt-2 text-3xl font-bold text-primary">
              {data.confidenceScore}%
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${data.confidenceScore}%` }}
              />
            </div>
          </div>
          <div className="rounded-xl border border-destructive/20 bg-card p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <AlertTriangle className="h-3.5 w-3.5" />
              Suspicious Transactions
            </div>
            <div className="mt-2 text-3xl font-bold text-destructive">
              {data.summary.totalSuspiciousTransactions}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <AlertTriangle className="h-3.5 w-3.5" />
              Suspicious Accounts
            </div>
            <div className="mt-2 text-3xl font-bold text-warning">
              {data.summary.totalSuspiciousAccounts}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Highest Risk Score
            </div>
            <div className="mt-2 text-3xl font-bold text-foreground">
              {data.summary.highestRiskScore}
            </div>
            <div className="mt-1">
              <RiskBadge score={data.summary.highestRiskScore} size="md" />
            </div>
          </div>
        </div>

        {/* Report Content */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Transaction Summary */}
          <div className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-5 py-4">
              <h3 className="text-sm font-semibold text-foreground">
                Transaction Summary
              </h3>
            </div>
            <div className="flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Suspicious Amount</span>
                <span className="font-mono font-semibold text-foreground">
                  {"\u20B9"}{data.summary.totalSuspiciousAmount?.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Channels Involved</span>
                <div className="flex gap-1.5">
                  {data.summary.channelsInvolved?.map((ch: string) => (
                    <span
                      key={ch}
                      className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Date Range</span>
                <span className="text-xs text-foreground">
                  {data.summary.dateRange?.from
                    ? new Date(data.summary.dateRange.from).toLocaleDateString()
                    : "N/A"}{" "}
                  -{" "}
                  {data.summary.dateRange?.to
                    ? new Date(data.summary.dateRange.to).toLocaleDateString()
                    : "N/A"}
                </span>
              </div>
            </div>
          </div>

          {/* Network Summary */}
          <div className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-5 py-4">
              <h3 className="text-sm font-semibold text-foreground">
                Network Summary
              </h3>
            </div>
            <div className="flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Nodes</span>
                <span className="font-mono font-semibold text-foreground">
                  {data.networkSummary?.totalNodes}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Suspicious Nodes</span>
                <span className="font-mono font-semibold text-destructive">
                  {data.networkSummary?.suspiciousNodes}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Edges</span>
                <span className="font-mono font-semibold text-foreground">
                  {data.networkSummary?.totalEdges}
                </span>
              </div>
              <div className="mt-2 border-t border-border pt-3">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Detected Clusters
                </span>
                <div className="mt-2 flex flex-col gap-2">
                  {data.networkSummary?.clusters?.map(
                    (cluster: { clusterId: string; accounts: string[]; riskLevel: string }) => (
                      <div
                        key={cluster.clusterId}
                        className="rounded-lg bg-secondary/50 px-3 py-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-foreground">
                            {cluster.clusterId}
                          </span>
                          <span
                            className={`text-[10px] font-bold ${
                              cluster.riskLevel === "CRITICAL"
                                ? "text-destructive"
                                : "text-warning"
                            }`}
                          >
                            {cluster.riskLevel}
                          </span>
                        </div>
                        <div className="mt-1 text-[10px] text-muted-foreground">
                          {cluster.accounts.join(", ")}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h3 className="text-sm font-semibold text-foreground">
              Compliance Recommendations
            </h3>
          </div>
          <div className="flex flex-col gap-2 p-5">
            {data.recommendations?.map((rec: string, i: number) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-lg bg-secondary/30 px-4 py-3"
              >
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="text-sm text-foreground">{rec}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Flagged Transactions Preview */}
        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h3 className="text-sm font-semibold text-foreground">
              Top Flagged Transactions
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    ID
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Sender
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Receiver
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Amount
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Risk
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.transactions?.slice(0, 10).map(
                  (tx: {
                    id: string
                    sender: string
                    receiver: string
                    amount: number
                    riskScore: number
                    reasons: string[]
                  }) => (
                    <tr
                      key={tx.id}
                      className="border-b border-border/50 hover:bg-secondary/50"
                    >
                      <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                        {tx.id.slice(0, 16)}...
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-foreground">
                        {tx.sender}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-foreground">
                        {tx.receiver}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-foreground">
                        {"\u20B9"}{tx.amount.toLocaleString()}
                      </td>
                      <td className="px-5 py-3">
                        <RiskBadge score={tx.riskScore} />
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
