import { kvGet, kvSet } from "./kv"
import type { Expense, FundReceived, Grievance, PublicGrievance } from "./types"

// Each collection is one JSON array under one key.
// ponytail: read-modify-write isn't atomic; fine for a village-scale site with 1-2 admins.
// Upgrade path: one key per record + an index list, or a real database.
const load = async <T>(key: string) => (await kvGet<T[]>(key)) ?? []

export const getGrievances = () => load<Grievance>("grievances")
export const getFunds = () => load<FundReceived>("funds")
export const getExpenses = () => load<Expense>("expenses")

export async function addGrievance(g: Grievance) {
  await kvSet("grievances", [g, ...(await getGrievances())])
}

export async function updateGrievance(id: string, patch: Pick<Grievance, "status" | "reply">) {
  const all = await getGrievances()
  const i = all.findIndex((g) => g.id === id)
  if (i < 0) return null
  all[i] = { ...all[i], ...patch, updatedAt: new Date().toISOString() }
  await kvSet("grievances", all)
  return all[i]
}

export function toPublic({ mobile: _mobile, ...rest }: Grievance): PublicGrievance {
  void _mobile
  return rest
}

export async function addFund(f: FundReceived) {
  await kvSet("funds", [f, ...(await getFunds())])
}
export async function removeFund(id: string) {
  await kvSet("funds", (await getFunds()).filter((f) => f.id !== id))
}
export async function addExpense(e: Expense) {
  await kvSet("expenses", [e, ...(await getExpenses())])
}
export async function removeExpense(id: string) {
  await kvSet("expenses", (await getExpenses()).filter((e) => e.id !== id))
}
