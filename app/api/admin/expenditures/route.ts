import { NextResponse } from "next/server"
import { adminOnly, fail, parseJson } from "@/lib/api"
import { expenditurePatchSchema, expenditureSchema, idSchema } from "@/lib/schemas"
import { addExpenditure, removeExpenditure, updateExpenditure } from "@/lib/store"

export const POST = (req: Request) =>
  adminOnly(async () => {
    const p = await parseJson(req, expenditureSchema)
    if ("response" in p) return p.response
    await addExpenditure({ id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...p.data })
    return NextResponse.json({ ok: true })
  })

// Progress update on an existing work: amount spent, status, proof link.
export const PATCH = (req: Request) =>
  adminOnly(async () => {
    const p = await parseJson(req, expenditurePatchSchema)
    if ("response" in p) return p.response
    const { id, ...patch } = p.data
    const r = await updateExpenditure(id, patch)
    if (r === null) return fail("Not found.", 404)
    if (typeof r === "string") return fail(r)
    return NextResponse.json({ ok: true })
  })

export const DELETE = (req: Request) =>
  adminOnly(async () => {
    const p = await parseJson(req, idSchema)
    if ("response" in p) return p.response
    await removeExpenditure(p.data.id)
    return NextResponse.json({ ok: true })
  })
