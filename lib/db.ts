// Server only. The service role bypasses row level security. Never import this from a client component.

export class SbError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message)
  }
}

export function supabaseCreds() {
  // SUPABASE_URL is read at runtime. NEXT_PUBLIC_SUPABASE_URL is inlined at build, so it is only the fallback.
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)?.replace(/\/$/, "")
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return { url, key }
}

export async function sb<T>(path: string, init: RequestInit = {}): Promise<T> {
  const c = supabaseCreds()
  if (!c) throw new SbError("Supabase is not configured.", 500)
  const headers = new Headers(init.headers)
  headers.set("apikey", c.key)
  headers.set("Accept", "application/json")
  // Legacy service_role keys are JWTs and must also be sent as Bearer.
  // sb_secret keys are not JWTs; a Bearer header makes the gateway reject them.
  if (c.key.startsWith("eyJ")) headers.set("Authorization", `Bearer ${c.key}`)
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json")
  const res = await fetch(`${c.url}/rest/v1/${path}`, { ...init, headers, cache: "no-store" })
  const text = await res.text()
  if (!res.ok) {
    let code: string | undefined
    try {
      code = JSON.parse(text).code
    } catch {
      code = undefined
    }
    throw new SbError(`Supabase ${init.method ?? "GET"} ${path.split("?")[0]} failed (${res.status})`, res.status, code)
  }
  return (text ? JSON.parse(text) : undefined) as T
}
