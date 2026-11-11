import type { Expense, FundReceived } from "./types"
import { WARDS } from "./wards"

export type FundsSummary = {
  received: number
  spent: number
  balance: number
  utilisation: number // percent of received that has been spent
  bySource: { name: string; value: number }[]
  byWard: { name: string; received: number; spent: number }[]
  byYear: { year: string; received: number; spent: number }[]
}

const sum = (xs: { amount: number }[]) => xs.reduce((n, x) => n + x.amount, 0)

export function summarise(funds: FundReceived[], expenses: Expense[]): FundsSummary {
  const received = sum(funds)
  const spent = sum(expenses)

  const src = new Map<string, number>()
  for (const f of funds) src.set(f.source, (src.get(f.source) ?? 0) + f.amount)

  const years = new Map<string, { received: number; spent: number }>()
  const y = (d: string) => years.get(d.slice(0, 4)) ?? years.set(d.slice(0, 4), { received: 0, spent: 0 }).get(d.slice(0, 4))!
  for (const f of funds) y(f.date).received += f.amount
  for (const e of expenses) y(e.date).spent += e.amount

  return {
    received,
    spent,
    balance: received - spent,
    utilisation: received ? Math.round((spent / received) * 100) : 0,
    bySource: [...src].map(([name, value]) => ({ name, value })),
    byWard: WARDS.map((w) => ({
      name: w.name,
      received: sum(funds.filter((f) => f.wardId === w.id)),
      spent: sum(expenses.filter((e) => e.wardId === w.id)),
    })),
    byYear: [...years].sort(([a], [b]) => a.localeCompare(b)).map(([year, v]) => ({ year, ...v })),
  }
}
