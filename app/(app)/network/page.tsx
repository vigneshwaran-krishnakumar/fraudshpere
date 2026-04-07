"use client"

import useSWR from "swr"
import { Header } from "@/components/header"
import { NetworkGraph } from "./network-graph"
import { NetworkStats } from "./network-stats"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function NetworkPage() {
  const { data } = useSWR("/api/network", fetcher, { refreshInterval: 6000 })

  const nodes = data?.nodes || []
  const edges = data?.edges || []

  return (
    <div className="flex flex-col">
      <Header title="Network Intelligence" subtitle="Account-to-account transaction graph analysis" />
      <div className="flex flex-col gap-6 p-6">
        <NetworkStats nodes={nodes} edges={edges} />
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h3 className="text-sm font-semibold text-foreground">Transaction Network Graph</h3>
            <div className="flex items-center gap-4 text-[10px]">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-destructive" />
                <span className="text-muted-foreground">Suspicious</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                <span className="text-muted-foreground">Normal</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-warning" />
                <span className="text-muted-foreground">Medium Risk</span>
              </div>
            </div>
          </div>
          <div className="p-2">
            <NetworkGraph nodes={nodes} edges={edges} />
          </div>
        </div>
      </div>
    </div>
  )
}
