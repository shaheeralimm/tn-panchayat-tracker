import { sb, SbError, supabaseCreds } from "./db.ts"
import { formatTicket } from "./grievance.ts"
import {
  expenditureFromRow, expenditureToRow, grievanceFromRow, grievanceToRow, receiptFromRow, receiptToRow,
  type ExpenditureRow, type GrievanceRow, type ReceiptRow,
} from "./rows.ts"
import { seedExpenditures, seedGrievances, seedReceipts } from "./seed.ts"
import type { Expenditure, FundReceipt, Grievance, GrievanceStatus, FeedTicket, TrackedTicket } from "./types.ts"

// Supabase when both env vars are set. Otherwise one in-memory store for local preview.
// ponytail: PostgREST returns at most the project's max rows (1000 on Supabase). Raise that cap if a table passes it.

type Mem = { receipts?: FundReceipt[]; expenditures?: Expenditure[]; grievances?: Grievance[]; seq?: Map<string, number> }
const g = globalThis as unknown as { __panchayat?: Mem }
const mem = () => (g.__panchayat ??= {})

function loadMem<T>(key: "receipts" | "expenditures" | "grievances", seed: () => T[]): T[] {
  const bag = mem()
  return (bag[key] ??= seed() as never) as T[]
}

const remote = () => supabaseCreds() !== null

let seedTask: Promise<void> | undefined
function ready() {
  if (!remote() || process.env.SEED_SAMPLE_DATA !== "true") return Promise.resolve()
  return (seedTask ??= seedRemote())
}

async function seedRemote() {
  const existing = await sb<Pick<ReceiptRow, "id">[]>("fund_receipts?select=id&limit=1")
  if (existing.length) return
  const prefer = { Prefer: "resolution=ignore-duplicates,return=minimal" }
  await sb("fund_receipts?on_conflict=id", { method: "POST", headers: prefer, body: JSON.stringify(seedReceipts().map(receiptToRow)) })
  await sb("expenditures?on_conflict=id", { method: "POST", headers: prefer, body: JSON.stringify(seedExpenditures().map(expenditureToRow)) })
  await sb("grievances?on_conflict=id", { method: "POST", headers: prefer, body: JSON.stringify(seedGrievances().map(grievanceToRow)) })
  const counters = new Map<number, number>()
  for (const row of seedGrievances()) {
    const year = Number(row.ticketId.slice(4, 8))
    const n = Number(row.ticketId.slice(9))
    counters.set(year, Math.max(counters.get(year) ?? 0, n))
  }
  const body = [...counters].map(([year, n]) => ({ year, n }))
  await sb("ticket_counters?on_conflict=year", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(body) })
}

export async function getReceipts() {
  if (!remote()) return loadMem("receipts", seedReceipts)
  await ready()
  return (await sb<ReceiptRow[]>("fund_receipts?select=*&order=received_date.desc,id.desc&limit=1000")).map(receiptFromRow)
}

export async function getExpenditures() {
  if (!remote()) return loadMem("expenditures", seedExpenditures)
  await ready()
  return (await sb<ExpenditureRow[]>("expenditures?select=*&order=created_at.desc,id.desc&limit=1000")).map(expenditureFromRow)
}

export async function getGrievances() {
  if (!remote()) return loadMem("grievances", seedGrievances)
  await ready()
  return (await sb<GrievanceRow[]>("grievances?select=*&order=created_at.desc,id.desc&limit=1000")).map(grievanceFromRow)
}

export async function addReceipt(r: FundReceipt) {
  if (!remote()) {
    loadMem("receipts", seedReceipts).unshift(r)
    return
  }
  await ready()
  await sb("fund_receipts", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(receiptToRow(r)) })
}

export async function removeReceipt(id: string) {
  if (!remote()) {
    const all = loadMem("receipts", seedReceipts)
    mem().receipts = all.filter((r) => r.id !== id)
    return
  }
  await ready()
  await sb(`fund_receipts?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } })
}

export async function addExpenditure(e: Expenditure) {
  if (!remote()) {
    loadMem("expenditures", seedExpenditures).unshift(e)
    return
  }
  await ready()
  await sb("expenditures", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(expenditureToRow(e)) })
}

export async function removeExpenditure(id: string) {
  if (!remote()) {
    mem().expenditures = loadMem("expenditures", seedExpenditures).filter((e) => e.id !== id)
    return
  }
  await ready()
  await sb(`expenditures?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } })
}

/** Returns the updated row, null if missing, or a string error. */
export async function updateExpenditure(id: string, patch: Pick<Expenditure, "spentAmount" | "status" | "voucherOrPhotoUrl">) {
  if (!remote()) {
    const all = loadMem("expenditures", seedExpenditures)
    const i = all.findIndex((e) => e.id === id)
    if (i < 0) return null
    if (patch.spentAmount > all[i].allocatedAmount) return "Spent amount cannot exceed the allocated amount."
    all[i] = { ...all[i], ...patch }
    return all[i]
  }
  await ready()
  const rows = await sb<Pick<ExpenditureRow, "allocated_amount">[]>(`expenditures?id=eq.${encodeURIComponent(id)}&select=allocated_amount`)
  if (!rows.length) return null
  if (patch.spentAmount > Number(rows[0].allocated_amount)) return "Spent amount cannot exceed the allocated amount."
  const updated = await sb<ExpenditureRow[]>(`expenditures?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ spent_amount: patch.spentAmount, status: patch.status, voucher_or_photo_url: patch.voucherOrPhotoUrl }),
  })
  return updated[0] ? expenditureFromRow(updated[0]) : null
}

/** Creates a grievance with the next GRV-<year>-<nnn> ticket for the current calendar year. */
export async function createGrievance(input: Pick<Grievance, "citizenName" | "mobileNumber" | "wardNumber" | "category" | "subject" | "description" | "photoUrl">) {
  const now = new Date()
  const year = now.getFullYear()
  const iso = now.toISOString()
  if (!remote()) {
    const all = loadMem("grievances", seedGrievances)
    const seq = (mem().seq ??= new Map())
    const key = String(year)
    let n = seq.get(key) ?? 0
    let ticketId = ""
    do {
      n += 1
      ticketId = formatTicket(year, n)
    } while (all.some((row) => row.ticketId === ticketId))
    seq.set(key, n)
    const row: Grievance = { ...input, id: crypto.randomUUID(), ticketId, status: "SUBMITTED", adminReply: null, createdAt: iso, updatedAt: iso }
    all.unshift(row)
    return row
  }
  await ready()
  for (let attempt = 0; attempt < 5; attempt++) {
    const ticketId = await sb<string>("rpc/next_ticket", { method: "POST", body: JSON.stringify({ p_year: year }) })
    if (typeof ticketId !== "string") throw new SbError("Ticket counter returned an unexpected value.", 500)
    const row: Grievance = { ...input, id: crypto.randomUUID(), ticketId, status: "SUBMITTED", adminReply: null, createdAt: iso, updatedAt: iso }
    try {
      await sb("grievances", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(grievanceToRow(row)) })
      return row
    } catch (e) {
      if (!(e instanceof SbError) || e.code !== "23505") throw e
    }
  }
  throw new SbError("Could not allocate a ticket id.", 500)
}

export async function updateGrievance(id: string, patch: { status: GrievanceStatus; adminReply: string }) {
  const updatedAt = new Date().toISOString()
  const adminReply = patch.adminReply || null
  if (!remote()) {
    const all = loadMem("grievances", seedGrievances)
    const i = all.findIndex((row) => row.id === id)
    if (i < 0) return null
    all[i] = { ...all[i], status: patch.status, adminReply, updatedAt }
    return all[i]
  }
  await ready()
  const updated = await sb<GrievanceRow[]>(`grievances?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ status: patch.status, admin_reply: adminReply, updated_at: updatedAt }),
  })
  return updated[0] ? grievanceFromRow(updated[0]) : null
}

// The subject is withheld until an official has reviewed the grievance (ticket IDs are guessable).
export const toTracked = ({ ticketId, subject, category, wardNumber, status, adminReply, createdAt, updatedAt }: Grievance): TrackedTicket => ({
  ticketId, subject: status === "SUBMITTED" ? "" : subject, category, wardNumber, status, adminReply, createdAt, updatedAt,
})
export const toFeed = (g: Grievance): FeedTicket => ({ ...toTracked(g), description: g.description })
