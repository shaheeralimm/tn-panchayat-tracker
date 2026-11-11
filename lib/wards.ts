import type { Ward } from "./types.ts"

// Pakkana panchayat: 8 wards (as listed in the official local-body table).
export const WARDS: Ward[] = [
  "Kariyasolai",
  "Kariyasolai Colony",
  "Pakkana",
  "Pazhaiyur",
  "Puthurvayal",
  "Rackwood Erumadu",
  "Rackwood Pearl",
  "School Mattam Pakkana",
].map((name, i) => ({ id: `w${i + 1}`, number: i + 1, name }))

export const wardName = (id: string | null) =>
  id ? (WARDS.find((w) => w.id === id)?.name ?? "Unknown") : "Whole panchayat"
