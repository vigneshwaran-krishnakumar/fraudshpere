import { NextResponse } from "next/server"
import { store } from "@/lib/store"

export async function GET() {
  const transactions = store.getTransactions()
  const analytics = store.getAnalytics()
  return NextResponse.json({ transactions, analytics })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { sender, receiver, amount, channel } = body

    if (!sender || !receiver || !amount || !channel) {
      return NextResponse.json(
        { error: "Missing required fields: sender, receiver, amount, channel" },
        { status: 400 }
      )
    }

    if (!["UPI", "ATM", "NetBanking", "Wallet"].includes(channel)) {
      return NextResponse.json(
        { error: "Invalid channel. Must be UPI, ATM, NetBanking, or Wallet" },
        { status: 400 }
      )
    }

    const transaction = store.addTransaction({
      sender,
      receiver,
      amount: Number(amount),
      channel,
    })

    return NextResponse.json(transaction, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    )
  }
}
