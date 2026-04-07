"use client"

import { DashboardCard } from "@/components/dashboard-card"
import type { NetworkNode, NetworkEdge } from "@/lib/store"
import { Network, AlertTriangle, GitBranch, Users } from "lucide-react"

export function NetworkStats({
  nodes,
  edges,
}: {
  nodes: NetworkNode[]
  edges: NetworkEdge[]
}) {
  const suspicious = nodes.filter((n) => n.isSuspicious).length
  const muleNodes = nodes.filter((n) => n.id.startsWith("MULE-")).length
  const totalTransfers = edges.reduce((s, e) => s + e.count, 0)

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <DashboardCard
        title="Total Nodes"
        value={nodes.length}
        subtitle="Unique accounts in network"
        icon={<Users className="h-5 w-5" />}
      />
      <DashboardCard
        title="Connections"
        value={edges.length}
        subtitle={`${totalTransfers} total transfers`}
        icon={<Network className="h-5 w-5" />}
      />
      <DashboardCard
        title="Suspicious Nodes"
        value={suspicious}
        subtitle="Flagged for investigation"
        icon={<AlertTriangle className="h-5 w-5" />}
        className="border-destructive/20"
      />
      <DashboardCard
        title="Mule Accounts"
        value={muleNodes}
        subtitle="Identified mule patterns"
        icon={<GitBranch className="h-5 w-5" />}
        className="border-destructive/20"
      />
    </div>
  )
}
