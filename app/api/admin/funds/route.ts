import { NextResponse } from "next/server"
import { randomUUID } from "node:crypto"
import { isAdminSession } from "@/lib/auth"
import { addExpense, addFund, removeExpense, removeFund } from "@/lib/store"
import { WARDS } from "@/lib/wards"

// One route for both ledgers: body.kind is "fund" (money received) or "expense" (money spent).
const forbidden = () => NextResponse.json({ error: "Forbidden" }, { status: 403 })
const bad = (error: string) => NextResponse.json({ error }, { status: 400 })
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "")

export async function POST(req: Request) {
  if (!(await isAdminSession())) return forbidden()
  const b = await req.json().catch(() => ({}))

  const amount = Number(b.amount)
  const date = str(b.date, 10)
  const wardId = b.wardId ? String(b.wardId) : null
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e10) return bad("Enter a valid amount.")
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return bad("Enter a valid date.")
  if (wardId && !WARDS.some((w) => w.id === wardId)) return bad("Unknown ward.")
  const base = { id: randomUUID(), date, amount: Math.round(amount), wardId, note: str(b.note, 300) }

  if (b.kind === "fund") {
    const source = str(b.source, 60)
    if (!source) return bad("Choose a source.")
    await addFund({ ...base, source, scheme: str(b.scheme, 120) })
  } else if (b.kind === "expense") {
    const work = str(b.work, 160)
    if (!work) return bad("Describe the work.")
    const status = ["planned", "ongoing", "completed"].includes(b.status) ? b.status : "completed"
    await addExpense({ ...base, work, status })
  } else return bad("Unknown kind.")
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  if (!(await isAdminSession())) return forbidden()
  const { kind, id } = await req.json().catch(() => ({}))
  if (typeof id !== "string") return bad("Invalid input.")
  if (kind === "fund") await removeFund(id)
  else if (kind === "expense") await removeExpense(id)
  else return bad("Unknown kind.")
  return NextResponse.json({ ok: true })
}
