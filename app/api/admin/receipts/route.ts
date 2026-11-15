import { NextResponse } from "next/server"
import { adminOnly, parseJson } from "@/lib/api"
import { receiptSchema, idSchema } from "@/lib/schemas"
import { addReceipt, removeReceipt } from "@/lib/store"

export const POST = (req: Request) =>
  adminOnly(async () => {
    const p = await parseJson(req, receiptSchema)
    if ("response" in p) return p.response
    await addReceipt({ id: crypto.randomUUID(), ...p.data })
    return NextResponse.json({ ok: true })
  })

export const DELETE = (req: Request) =>
  adminOnly(async () => {
    const p = await parseJson(req, idSchema)
    if ("response" in p) return p.response
    await removeReceipt(p.data.id)
    return NextResponse.json({ ok: true })
  })
