import { NextResponse } from "next/server"
import { getGrievances, toPublic } from "@/lib/store"
import { kvIncrWindow } from "@/lib/kv"
import { normMobile, normRef } from "@/lib/grievance"

export async function POST(req: Request) {
  const { ref, mobile } = await req.json().catch(() => ({}))
  if (typeof ref !== "string" || typeof mobile !== "string") return NextResponse.json({ error: "Enter both fields." }, { status: 400 })

  // Throttle guessing: 20 lookups per hour per IP.
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim()
  if ((await kvIncrWindow(`rl:track:${ip}`, 3600)) > 20)
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 })

  const g = (await getGrievances()).find((x) => x.id === normRef(ref) && x.mobile === normMobile(mobile))
  // Same message for wrong ref and wrong mobile, so IDs can't be probed.
  if (!g) return NextResponse.json({ error: "No grievance found for this reference ID and mobile number." }, { status: 404 })
  return NextResponse.json({ grievance: toPublic(g) })
}
