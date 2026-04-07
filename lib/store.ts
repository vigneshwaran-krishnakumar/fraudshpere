// In-memory data store for FraudSphere AI
// In production, replace with MongoDB/Mongoose

export interface Transaction {
  id: string
  sender: string
  receiver: string
  amount: number
  channel: "UPI" | "ATM" | "NetBanking" | "Wallet"
  riskScore: number
  isSuspicious: boolean
  reasons: string[]
  timestamp: string
}

export interface Account {
  accountId: string
  totalSent: number
  totalReceived: number
  riskLevel: number
  connections: string[]
}

export interface NetworkNode {
  id: string
  riskScore: number
  isSuspicious: boolean
  totalTransfers: number
}

export interface NetworkEdge {
  source: string
  target: string
  amount: number
  count: number
}

class DataStore {
  private transactions: Transaction[] = []
  private accounts: Map<string, Account> = new Map()
  private networkNodes: Map<string, NetworkNode> = new Map()
  private networkEdges: Map<string, NetworkEdge> = new Map()

  constructor() {
    this.seed()
  }

  private seed() {
    const senders = [
      "ACC-1001", "ACC-1002", "ACC-1003", "ACC-1004", "ACC-1005",
      "ACC-2001", "ACC-2002", "ACC-2003", "ACC-2004", "ACC-2005",
      "ACC-3001", "ACC-3002", "ACC-3003", "ACC-3004", "ACC-3005",
      "MULE-4001", "MULE-4002", "MULE-4003", "MULE-4004", "MULE-4005"
    ]
    const channels: Transaction["channel"][] = ["UPI", "ATM", "NetBanking", "Wallet"]

    // Generate 100 seed transactions with mule patterns
    const now = Date.now()

    // Normal transactions
    for (let i = 0; i < 60; i++) {
      const sender = senders[Math.floor(Math.random() * 10)]
      const receiver = senders[Math.floor(Math.random() * senders.length)]
      if (sender === receiver) continue
      const amount = Math.floor(Math.random() * 25000) + 500
      const channel = channels[Math.floor(Math.random() * channels.length)]
      const timestamp = new Date(now - Math.random() * 86400000 * 3).toISOString()
      this.addTransaction({ sender, receiver, amount, channel, timestamp })
    }

    // Mule chain: MULE-4001 -> MULE-4002 -> MULE-4003 -> MULE-4004 -> MULE-4005
    const muleChain = ["MULE-4001", "MULE-4002", "MULE-4003", "MULE-4004", "MULE-4005"]
    for (let i = 0; i < muleChain.length - 1; i++) {
      const amount = Math.floor(Math.random() * 50000) + 40000
      const timestamp = new Date(now - (muleChain.length - i) * 120000).toISOString()
      this.addTransaction({
        sender: muleChain[i],
        receiver: muleChain[i + 1],
        amount,
        channel: "UPI",
        timestamp
      })
    }

    // High-value suspicious burst from ACC-3001
    for (let i = 0; i < 8; i++) {
      const receiver = senders[Math.floor(Math.random() * senders.length)]
      if (receiver === "ACC-3001") continue
      const amount = Math.floor(Math.random() * 60000) + 35000
      const timestamp = new Date(now - Math.random() * 300000).toISOString() // within 5 min
      this.addTransaction({
        sender: "ACC-3001",
        receiver,
        amount,
        channel: channels[Math.floor(Math.random() * channels.length)],
        timestamp
      })
    }

    // Cross-channel fraud: ACC-2003 sends across multiple channels rapidly
    for (let i = 0; i < 6; i++) {
      const receiver = senders[10 + Math.floor(Math.random() * 5)]
      const amount = Math.floor(Math.random() * 45000) + 30000
      const timestamp = new Date(now - Math.random() * 600000).toISOString()
      this.addTransaction({
        sender: "ACC-2003",
        receiver,
        amount,
        channel: channels[i % channels.length],
        timestamp
      })
    }

    // Multi-hop pattern via intermediary
    for (let i = 0; i < 5; i++) {
      this.addTransaction({
        sender: "ACC-1005",
        receiver: "ACC-3003",
        amount: Math.floor(Math.random() * 80000) + 50000,
        channel: "NetBanking",
        timestamp: new Date(now - i * 180000).toISOString()
      })
      this.addTransaction({
        sender: "ACC-3003",
        receiver: "MULE-4001",
        amount: Math.floor(Math.random() * 75000) + 45000,
        channel: "Wallet",
        timestamp: new Date(now - i * 180000 + 60000).toISOString()
      })
    }
  }

  addTransaction(input: {
    sender: string
    receiver: string
    amount: number
    channel: Transaction["channel"]
    timestamp?: string
  }): Transaction {
    const { riskScore, isSuspicious, reasons } = this.calculateRisk(input)

    const tx: Transaction = {
      id: `TXN-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      sender: input.sender,
      receiver: input.receiver,
      amount: input.amount,
      channel: input.channel,
      riskScore,
      isSuspicious,
      reasons,
      timestamp: input.timestamp || new Date().toISOString()
    }

    this.transactions.push(tx)
    this.updateAccount(tx.sender, tx.amount, 0, tx.receiver)
    this.updateAccount(tx.receiver, 0, tx.amount, tx.sender)
    this.updateNetwork(tx)

    return tx
  }

  private calculateRisk(input: { sender: string; amount: number; channel: string; timestamp?: string }): {
    riskScore: number
    isSuspicious: boolean
    reasons: string[]
  } {
    let score = 0
    const reasons: string[] = []

    // Amount-based
    if (input.amount > 80000) {
      score += 30
      reasons.push("Very high transaction amount (>80K)")
    }
    if (input.amount > 30000) {
      score += 40
      reasons.push("High transaction amount (>30K)")
    }

    // Channel-based
    if (input.channel === "UPI") {
      score += 10
      reasons.push("UPI channel (higher fraud risk)")
    }

    // Velocity: more than 3 transactions from sender in 5 minutes
    const fiveMinAgo = new Date(Date.now() - 300000).toISOString()
    const recentFromSender = this.transactions.filter(
      t => t.sender === input.sender && t.timestamp > fiveMinAgo
    )
    if (recentFromSender.length >= 3) {
      score += 25
      reasons.push(`Velocity alert: ${recentFromSender.length + 1} transactions in 5 minutes`)
    }

    // Multi-hop detection
    const senderAccount = this.accounts.get(input.sender)
    if (senderAccount && senderAccount.totalReceived > 50000 && senderAccount.connections.length > 2) {
      score += 30
      reasons.push("Multi-hop pattern detected (intermediary account)")
    }

    // Shared device/IP simulation
    if (input.sender.startsWith("MULE-") || input.sender.startsWith("ACC-30")) {
      score += 20
      reasons.push("Shared device/IP cluster detected")
    }

    score = Math.min(score, 100)

    return {
      riskScore: score,
      isSuspicious: score >= 50,
      reasons: reasons.length > 0 ? reasons : ["Low risk transaction"]
    }
  }

  private updateAccount(accountId: string, sent: number, received: number, connection: string) {
    const existing = this.accounts.get(accountId) || {
      accountId,
      totalSent: 0,
      totalReceived: 0,
      riskLevel: 0,
      connections: []
    }
    existing.totalSent += sent
    existing.totalReceived += received
    if (!existing.connections.includes(connection)) {
      existing.connections.push(connection)
    }

    // Update risk level based on activity
    const suspiciousTx = this.transactions.filter(
      t => (t.sender === accountId || t.receiver === accountId) && t.isSuspicious
    )
    existing.riskLevel = Math.min(100, suspiciousTx.length * 15 + (existing.connections.length > 5 ? 20 : 0))

    this.accounts.set(accountId, existing)
  }

  private updateNetwork(tx: Transaction) {
    // Update nodes
    for (const id of [tx.sender, tx.receiver]) {
      const existing = this.networkNodes.get(id)
      const relatedTx = this.transactions.filter(t => t.sender === id || t.receiver === id)
      const maxRisk = Math.max(...relatedTx.map(t => t.riskScore), 0)
      this.networkNodes.set(id, {
        id,
        riskScore: maxRisk,
        isSuspicious: maxRisk >= 50,
        totalTransfers: relatedTx.length
      })
    }

    // Update edges
    const edgeKey = `${tx.sender}->${tx.receiver}`
    const existing = this.networkEdges.get(edgeKey)
    if (existing) {
      existing.amount += tx.amount
      existing.count += 1
    } else {
      this.networkEdges.set(edgeKey, {
        source: tx.sender,
        target: tx.receiver,
        amount: tx.amount,
        count: 1
      })
    }
  }

  getTransactions(): Transaction[] {
    return [...this.transactions].sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }

  getSuspiciousTransactions(): Transaction[] {
    return this.getTransactions().filter(t => t.isSuspicious)
  }

  getAccounts(): Account[] {
    return Array.from(this.accounts.values())
  }

  getNetworkData(): { nodes: NetworkNode[]; edges: NetworkEdge[] } {
    return {
      nodes: Array.from(this.networkNodes.values()),
      edges: Array.from(this.networkEdges.values())
    }
  }

  getAnalytics() {
    const transactions = this.getTransactions()
    const total = transactions.length
    const suspicious = transactions.filter(t => t.isSuspicious).length

    // Risk distribution
    const riskBuckets = { low: 0, medium: 0, high: 0, critical: 0 }
    transactions.forEach(t => {
      if (t.riskScore < 25) riskBuckets.low++
      else if (t.riskScore < 50) riskBuckets.medium++
      else if (t.riskScore < 75) riskBuckets.high++
      else riskBuckets.critical++
    })

    // Channel breakdown
    const channelBreakdown: Record<string, { total: number; suspicious: number }> = {}
    transactions.forEach(t => {
      if (!channelBreakdown[t.channel]) {
        channelBreakdown[t.channel] = { total: 0, suspicious: 0 }
      }
      channelBreakdown[t.channel].total++
      if (t.isSuspicious) channelBreakdown[t.channel].suspicious++
    })

    // Time-series (last 24h, hourly buckets)
    const now = Date.now()
    const timeSeries: { hour: string; count: number; suspicious: number }[] = []
    for (let i = 23; i >= 0; i--) {
      const bucketStart = now - (i + 1) * 3600000
      const bucketEnd = now - i * 3600000
      const inBucket = transactions.filter(t => {
        const ts = new Date(t.timestamp).getTime()
        return ts >= bucketStart && ts < bucketEnd
      })
      timeSeries.push({
        hour: new Date(bucketEnd).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        count: inBucket.length,
        suspicious: inBucket.filter(t => t.isSuspicious).length
      })
    }

    // Total amount processed
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0)

    return {
      total,
      suspicious,
      suspiciousRatio: total > 0 ? ((suspicious / total) * 100).toFixed(1) : "0",
      riskBuckets,
      channelBreakdown,
      timeSeries,
      totalAmount
    }
  }

  generateSAR() {
    const suspicious = this.getSuspiciousTransactions()
    const network = this.getNetworkData()
    const suspiciousNodes = network.nodes.filter(n => n.isSuspicious)

    return {
      reportId: `SAR-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      confidenceScore: Math.min(98, 60 + suspiciousNodes.length * 5),
      summary: {
        totalSuspiciousTransactions: suspicious.length,
        totalSuspiciousAccounts: suspiciousNodes.length,
        highestRiskScore: Math.max(...suspicious.map(t => t.riskScore), 0),
        totalSuspiciousAmount: suspicious.reduce((s, t) => s + t.amount, 0),
        channelsInvolved: [...new Set(suspicious.map(t => t.channel))],
        dateRange: {
          from: suspicious.length > 0 ? suspicious[suspicious.length - 1].timestamp : null,
          to: suspicious.length > 0 ? suspicious[0].timestamp : null
        }
      },
      transactions: suspicious.slice(0, 20).map(t => ({
        id: t.id,
        sender: t.sender,
        receiver: t.receiver,
        amount: t.amount,
        channel: t.channel,
        riskScore: t.riskScore,
        reasons: t.reasons
      })),
      networkSummary: {
        totalNodes: network.nodes.length,
        suspiciousNodes: suspiciousNodes.length,
        totalEdges: network.edges.length,
        clusters: this.detectClusters()
      },
      recommendations: [
        "Immediate account freeze recommended for MULE-prefixed accounts",
        "Enhanced due diligence required for multi-hop transaction chains",
        "Cross-channel monitoring escalation for flagged accounts",
        "Regulatory filing under BSA/AML compliance framework"
      ]
    }
  }

  private detectClusters(): { clusterId: string; accounts: string[]; riskLevel: string }[] {
    const clusters: { clusterId: string; accounts: string[]; riskLevel: string }[] = []

    // Mule cluster
    const muleAccounts = Array.from(this.networkNodes.values())
      .filter(n => n.id.startsWith("MULE-"))
      .map(n => n.id)
    if (muleAccounts.length > 0) {
      clusters.push({
        clusterId: "CLU-MULE-001",
        accounts: muleAccounts,
        riskLevel: "CRITICAL"
      })
    }

    // High-risk cluster
    const highRisk = Array.from(this.networkNodes.values())
      .filter(n => n.riskScore >= 70 && !n.id.startsWith("MULE-"))
      .map(n => n.id)
    if (highRisk.length > 0) {
      clusters.push({
        clusterId: "CLU-HIGHRISK-001",
        accounts: highRisk,
        riskLevel: "HIGH"
      })
    }

    return clusters
  }
}

// Singleton
const globalStore = globalThis as unknown as { _fraudStore: DataStore }
if (!globalStore._fraudStore) {
  globalStore._fraudStore = new DataStore()
}
export const store = globalStore._fraudStore
