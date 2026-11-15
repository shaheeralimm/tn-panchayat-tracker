import { NextResponse } from "next/server"
import { adminOnly, fail, parseJson } from "@/lib/api"
import { grievanceUpdateSchema } from "@/lib/schemas"
import { updateGrievance } from "@/lib/store"

export const PATCH = (req: Request) =>
  adminOnly(async () => {
    const p = await parseJson(req, grievanceUpdateSchema)
    if ("response" in p) return p.response
    const { id, ...patch } = p.data
    return (await updateGrievance(id, patch)) ? NextResponse.json({ ok: true }) : fail("Not found.", 404)
  })
