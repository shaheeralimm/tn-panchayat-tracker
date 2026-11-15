import { NextResponse } from "next/server"
import { fail, parseJson } from "@/lib/api"
import { kvIncrWindow } from "@/lib/kv"
import { normMobile, normTicket, TICKET_RE, validMobile } from "@/lib/grievance"
import { trackSchema } from "@/lib/schemas"
import { getGrievances, toTracked } from "@/lib/store"

// Look up by ticket ID (GRV-2026-001) or by mobile number (all tickets from that number).
export async function POST(req: Request) {
  const p = await parseJson(req, trackSchema)
  if ("response" in p) return p.response
  const q = p.data.query
  const ticket = normTicket(q)
  const byTicket = TICKET_RE.test(ticket)
  if (!byTicket && !validMobile(q)) return fail("Enter a ticket ID like GRV-2026-001 or a 10-digit mobile number.")

  // Throttle guessing: 20 lookups per hour per IP.
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim()
  if ((await kvIncrWindow(`rl:track:${ip}`, 3600)) > 20) return fail("Too many attempts. Try again later.", 429)

  const mobile = normMobile(q)
  const found = (await getGrievances()).filter((g) => (byTicket ? g.ticketId === ticket : g.mobileNumber === mobile))
  if (!found.length) return fail("No grievance found for that ticket ID or mobile number.", 404)
  return NextResponse.json({ tickets: found.slice(0, 10).map(toTracked) })
}
