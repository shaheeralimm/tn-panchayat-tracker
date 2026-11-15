export type Ward = { number: number; name: string }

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
].map((name, i) => ({ number: i + 1, name }))

export const wardName = (n: number) => WARDS.find((w) => w.number === n)?.name ?? "Unknown"
