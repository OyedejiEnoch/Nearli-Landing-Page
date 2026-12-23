// Businesses near a point, for the chooser on ahiver.com/join. POST, so a
// visitor's position never lands in a URL or a log line; it is rounded to about
// 100 m before it is used and it is not stored.
import { NextResponse, type NextRequest } from "next/server"

import { getNear, GROUPS, type Group } from "@/lib/join/near"

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { lat?: unknown; lng?: unknown; group?: unknown } | null
  const lat = body?.lat
  const lng = body?.lng
  const group = GROUPS.find((g) => g.id === body?.group)?.id as Group | undefined
  // Nigeria, with a little room at the edges.
  const ok =
    typeof lat === "number" && typeof lng === "number" && lat >= 4 && lat <= 14 && lng >= 2.5 && lng <= 15
  if (!group || typeof lat !== "number" || typeof lng !== "number") return NextResponse.json({ error: "bad_request" }, { status: 400 })
  if (!ok) return NextResponse.json({ total: 0, radiusKm: 20, items: [] })
  const near = await getNear(Math.round(lat * 1000) / 1000, Math.round(lng * 1000) / 1000, group)
  if (!near) return NextResponse.json({ error: "unavailable" }, { status: 503 })
  return NextResponse.json(near, { headers: { "Cache-Control": "no-store" } })
}
