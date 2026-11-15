import { kvGet, kvIncr, kvSet } from "./kv.ts"
import { formatTicket } from "./grievance.ts"
import { seedExpenditures, seedGrievances, seedReceipts } from "./seed.ts"
import type { Expenditure, FundReceipt, Grievance, GrievanceStatus, FeedTicket, TrackedTicket } from "./types.ts"

// Each collection is one JSON array under one key.
// ponytail: read-modify-write isn't atomic; fine for a village-scale site with 1-2 admins.
// Upgrade path: one key per record + an index list, or a real database.

// Sample data only for the local in-memory store, or when explicitly asked for on a real one.
const seeding = () => !process.env.KV_REST_API_URL || process.env.SEED_SAMPLE_DATA === "true"

async function load<T>(key: string, seed: () => T[]): Promise<T[]> {
  const stored = await kvGet<T[]>(key)
  if (stored) return stored
  if (!seeding()) return []
  const rows = seed()
  await kvSet(key, rows)
  return rows
}

export const getReceipts = () => load<FundReceipt>("receipts:v2", seedReceipts)
export const getExpenditures = () => load<Expenditure>("expenditures:v2", seedExpenditures)
export const getGrievances = () => load<Grievance>("grievances:v2", seedGrievances)

export async function addReceipt(r: FundReceipt) {
  await kvSet("receipts:v2", [r, ...(await getReceipts())])
}
export async function removeReceipt(id: string) {
  await kvSet("receipts:v2", (await getReceipts()).filter((r) => r.id !== id))
}

export async function addExpenditure(e: Expenditure) {
  await kvSet("expenditures:v2", [e, ...(await getExpenditures())])
}
export async function removeExpenditure(id: string) {
  await kvSet("expenditures:v2", (await getExpenditures()).filter((e) => e.id !== id))
}
/** Returns the updated row, null if missing, or a string error. */
export async function updateExpenditure(id: string, patch: Pick<Expenditure, "spentAmount" | "status" | "voucherOrPhotoUrl">) {
  const all = await getExpenditures()
  const i = all.findIndex((e) => e.id === id)
  if (i < 0) return null
  if (patch.spentAmount > all[i].allocatedAmount) return "Spent amount cannot exceed the allocated amount."
  all[i] = { ...all[i], ...patch }
  await kvSet("expenditures:v2", all)
  return all[i]
}

/** Creates a grievance with the next GRV-<year>-<nnn> ticket for the current calendar year. */
export async function createGrievance(input: Pick<Grievance, "citizenName" | "mobileNumber" | "wardNumber" | "category" | "subject" | "description" | "photoUrl">) {
  const all = await getGrievances()
  const now = new Date()
  const year = now.getFullYear()
  let ticketId: string
  // The loop also skips numbers already taken by seeded or imported rows.
  do ticketId = formatTicket(year, await kvIncr(`seq:grv:${year}`))
  while (all.some((g) => g.ticketId === ticketId))
  const iso = now.toISOString()
  const g: Grievance = { ...input, id: crypto.randomUUID(), ticketId, status: "SUBMITTED", adminReply: null, createdAt: iso, updatedAt: iso }
  await kvSet("grievances:v2", [g, ...all])
  return g
}

export async function updateGrievance(id: string, patch: { status: GrievanceStatus; adminReply: string }) {
  const all = await getGrievances()
  const i = all.findIndex((g) => g.id === id)
  if (i < 0) return null
  all[i] = { ...all[i], status: patch.status, adminReply: patch.adminReply || null, updatedAt: new Date().toISOString() }
  await kvSet("grievances:v2", all)
  return all[i]
}

// The subject is withheld until an official has reviewed the grievance (ticket IDs are guessable).
export const toTracked = ({ ticketId, subject, category, wardNumber, status, adminReply, createdAt, updatedAt }: Grievance): TrackedTicket => ({
  ticketId, subject: status === "SUBMITTED" ? "" : subject, category, wardNumber, status, adminReply, createdAt, updatedAt,
})
export const toFeed = (g: Grievance): FeedTicket => ({ ...toTracked(g), description: g.description })
