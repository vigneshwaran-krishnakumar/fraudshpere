import { NextResponse } from "next/server"
import { store } from "@/lib/store"

// Simulates adding a new transaction for real-time updates
export async function POST() {
  const senders = [
    "ACC-1001", "ACC-1002", "ACC-1003", "ACC-1004", "ACC-1005",
    "ACC-2001", "ACC-2002", "ACC-2003", "MULE-4001", "MULE-4002",
  ]
  const receivers = [
    "ACC-3001", "ACC-3002", "ACC-3003", "ACC-3004", "ACC-3005",
    "MULE-4003", "MULE-4004", "MULE-4005",
  ]
  const channels: ("UPI" | "ATM" | "NetBanking" | "Wallet")[] = ["UPI", "ATM", "NetBanking", "Wallet"]

  const sender = senders[Math.floor(Math.random() * senders.length)]
  let receiver = receivers[Math.floor(Math.random() * receivers.length)]
  if (receiver === sender) receiver = "ACC-3005"
  const amount = Math.floor(Math.random() * 90000) + 1000
  const channel = channels[Math.floor(Math.random() * channels.length)]

  const transaction = store.addTransaction({ sender, receiver, amount, channel })

  return NextResponse.json(transaction, { status: 201 })
}
