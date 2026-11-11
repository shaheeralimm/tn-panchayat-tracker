import { NextResponse } from "next/server"
import { isAdminSession } from "@/lib/auth"
import { updateGrievance } from "@/lib/store"
import { GRIEVANCE_STATUSES, type GrievanceStatus } from "@/lib/types"

export async function PATCH(req: Request) {
  if (!(await isAdminSession())) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const { id, status, reply } = await req.json().catch(() => ({}))
  if (typeof id !== "string" || !GRIEVANCE_STATUSES.includes(status) || typeof reply !== "string" || reply.length > 2000)
    return NextResponse.json({ error: "Invalid input." }, { status: 400 })
  const g = await updateGrievance(id, { status: status as GrievanceStatus, reply: reply.trim() })
  return g ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found." }, { status: 404 })
}
