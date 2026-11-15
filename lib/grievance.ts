export const MAX_PHOTO_BYTES = 4 * 1024 * 1024 // Vercel functions reject bodies over ~4.5 MB
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]

export const TICKET_RE = /^GRV-\d{4}-\d{3,}$/
/** GRV-2026-001 */
export const formatTicket = (year: number, n: number) => `GRV-${year}-${String(n).padStart(3, "0")}`
export const normTicket = (s: string) => s.trim().toUpperCase()

export const normMobile = (s: string) => s.replace(/[\s+-]/g, "").replace(/^(91|0)(?=\d{10}$)/, "")
export const validMobile = (s: string) => /^[6-9]\d{9}$/.test(normMobile(s))

/** Returns an error message, or null if the optional photo is acceptable. */
export function validatePhoto(file: { type: string; size: number } | null) {
  if (!file) return null
  if (!PHOTO_TYPES.includes(file.type)) return "Photo must be a JPG, PNG or WebP image."
  if (file.size > MAX_PHOTO_BYTES) return "Photo must be 4 MB or less."
  return null
}
