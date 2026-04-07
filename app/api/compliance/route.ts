import { NextResponse } from "next/server"
import { store } from "@/lib/store"

export async function GET() {
  const sar = store.generateSAR()
  return NextResponse.json(sar)
}
