import { NextResponse } from "next/server"
import { store } from "@/lib/store"

export async function GET() {
  const network = store.getNetworkData()
  return NextResponse.json(network)
}
