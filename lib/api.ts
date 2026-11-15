import { NextResponse } from "next/server"
import type { z } from "zod"
import { isAdminSession } from "@/lib/auth"
import { firstError } from "@/lib/schemas"

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status })

/** Run `fn` only for a signed-in, allow-listed admin; everyone else gets 403. */
export async function adminOnly(fn: () => Promise<Response>): Promise<Response> {
  if (!(await isAdminSession())) return fail("Forbidden", 403)
  return fn()
}

/** Parse a JSON request body against a zod schema. */
export async function parseJson<S extends z.ZodType>(req: Request, schema: S): Promise<{ data: z.output<S> } | { response: Response }> {
  const body = await req.json().catch(() => null)
  const r = schema.safeParse(body)
  return r.success ? { data: r.data } : { response: fail(firstError(r.error)) }
}
