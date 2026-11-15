// Upstash REST helpers. Values are stored as JSON. No fetch is ever cached.
// Without KV_REST_API_URL (local dev) an in-memory Map is used instead.
// ponytail: the memory fallback resets on restart and is per-process; dev only.

// On globalThis so dev hot-reload and separate route bundles share one store.
const g = globalThis as unknown as { __mem?: Map<string, unknown>; __ctr?: Map<string, number> }
const mem = (g.__mem ??= new Map<string, unknown>())
const counters = (g.__ctr ??= new Map<string, number>())

function creds() {
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  if (!url || !token) return null
  return { url, token }
}

export async function kvGet<T>(key: string): Promise<T | null> {
  const c = creds()
  if (!c) return (mem.get(key) as T | undefined) ?? null
  const res = await fetch(`${c.url}/get/${key}`, {
    headers: { Authorization: `Bearer ${c.token}` },
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`KV read failed (${key}): ${res.statusText}`)
  const { result } = await res.json()
  if (!result) return null
  return typeof result === "string" ? JSON.parse(result) : result
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  const c = creds()
  if (!c) {
    mem.set(key, value)
    return
  }
  const res = await fetch(`${c.url}/set/${key}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(value),
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`KV write failed (${key}): ${res.statusText}`)
}

/** Increment a counter that expires after `ttlSeconds` (set on first hit). Returns the new count. */
export async function kvIncrWindow(key: string, ttlSeconds: number): Promise<number> {
  const c = creds()
  if (!c) {
    const n = (counters.get(key) ?? 0) + 1
    counters.set(key, n)
    return n
  }
  const res = await fetch(`${c.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
    body: JSON.stringify([["INCR", key], ["EXPIRE", key, ttlSeconds, "NX"]]),
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`KV incr failed (${key}): ${res.statusText}`)
  const [{ result }] = await res.json()
  return Number(result)
}

/** Increment a counter that never expires. Returns the new value (1 on first use). */
export async function kvIncr(key: string): Promise<number> {
  const c = creds()
  if (!c) {
    const n = (counters.get(key) ?? 0) + 1
    counters.set(key, n)
    return n
  }
  const res = await fetch(`${c.url}/incr/${key}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}` },
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`KV incr failed (${key}): ${res.statusText}`)
  return Number((await res.json()).result)
}
