import { randomInt } from "node:crypto"
import { CATEGORIES } from "./types.ts"
import { WARDS } from "./wards.ts"

export const MAX_FILES = 3
export const MAX_TOTAL_BYTES = 4 * 1024 * 1024 // Vercel functions reject bodies over ~4.5 MB
export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"]

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ" // no 0/O/1/I/L

export const newRef = () => "PKN-" + Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")

export const normMobile = (s: string) => s.replace(/[\s+-]/g, "").replace(/^(91|0)(?=\d{10}$)/, "")
export const validMobile = (s: string) => /^[6-9]\d{9}$/.test(normMobile(s))

export const normRef = (s: string) => s.trim().toUpperCase()

/** Returns an error message, or null if the text fields are valid. */
export function validateGrievance(f: { name: string; mobile: string; wardId: string; category: string; description: string }) {
  if (f.name.trim().length < 2 || f.name.length > 80) return "Enter your name."
  if (!validMobile(f.mobile)) return "Enter a valid 10-digit mobile number."
  if (!WARDS.some((w) => w.id === f.wardId)) return "Select your ward."
  if (!(CATEGORIES as readonly string[]).includes(f.category)) return "Select a category."
  const d = f.description.trim().length
  if (d < 10 || d > 2000) return "Describe the problem in 10 to 2000 characters."
  return null
}

/** Returns an error message, or null if the files are acceptable. */
export function validateFiles(files: { type: string; size: number }[]) {
  if (files.length > MAX_FILES) return `Attach at most ${MAX_FILES} files.`
  if (files.some((f) => !ALLOWED_TYPES.includes(f.type))) return "Only JPG, PNG, WebP or PDF files are allowed."
  if (files.reduce((n, f) => n + f.size, 0) > MAX_TOTAL_BYTES) return "Attachments must total 4 MB or less."
  return null
}
