import { sb, supabaseCreds } from "./db.ts"

// ponytail: without Supabase the window is per server process and resets on restart. Production uses hit_rate().
const g = globalThis as unknown as { __rl?: Map<string, { n: number; reset: number }> }

/** Increment a counter that resets after `ttlSeconds`. Returns the count inside the current window. */
export async function hitRate(bucket: string, ttlSeconds: number): Promise<number> {
  if (supabaseCreds()) {
    return sb<number>("rpc/hit_rate", {
      method: "POST",
      body: JSON.stringify({ p_bucket: bucket, p_ttl: ttlSeconds }),
    })
  }
  const map = (g.__rl ??= new Map())
  const now = Date.now()
  const cur = map.get(bucket)
  if (!cur || cur.reset <= now) {
    map.set(bucket, { n: 1, reset: now + ttlSeconds * 1000 })
    return 1
  }
  cur.n += 1
  return cur.n
}
