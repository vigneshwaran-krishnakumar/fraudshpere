import { NextResponse } from "next/server"
import { store } from "@/lib/store"

export async function GET() {
  const analytics = store.getAnalytics()
  return NextResponse.json(analytics)
}
