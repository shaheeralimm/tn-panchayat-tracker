import { pct } from "./utils.ts"
import {
  FUND_SOURCES, WORK_CATEGORIES,
  type Expenditure, type FinancialYear, type FundReceipt, type FundSource, type Grievance, type WorkCategory,
} from "./types.ts"
import { fyOfDate } from "./fy.ts"

export type SourceRow = { source: FundSource; received: number; spent: number; unspent: number; usedPct: number; sanctionOrderNo: string }
export type CategoryRow = { category: WorkCategory; spent: number; share: number; completed: number; ongoing: number }
export type Dashboard = {
  fy: FinancialYear
  received: number
  receiptCount: number
  utilized: number
  utilizedPct: number
  completedSpent: number
  ongoingSpent: number
  works: number
  balance: number
  balancePct: number
  grievances: { total: number; resolved: number; pending: number; resolvedPct: number; avgDays: number }
  sources: SourceRow[]
  categories: CategoryRow[]
  lastUpdated: string | null
}

const sum = (xs: number[]) => xs.reduce((n, x) => n + x, 0)

/** Everything the public dashboard shows for one financial year. */
export function buildDashboard(fy: FinancialYear, allReceipts: FundReceipt[], allWorks: Expenditure[], allGrievances: Grievance[]): Dashboard {
  const receipts = allReceipts.filter((r) => r.financialYear === fy)
  const works = allWorks.filter((w) => w.financialYear === fy)
  const grievances = allGrievances.filter((g) => fyOfDate(g.createdAt) === fy)

  const received = sum(receipts.map((r) => r.amount))
  const utilized = sum(works.map((w) => w.spentAmount))
  const spentOn = (status: Expenditure["status"]) => sum(works.filter((w) => w.status === status).map((w) => w.spentAmount))

  const resolved = grievances.filter((g) => g.status === "RESOLVED")
  const days = resolved.map((g) => (Date.parse(g.updatedAt) - Date.parse(g.createdAt)) / 86_400_000)

  const latest = [...receipts.map((r) => r.receivedDate), ...works.map((w) => w.createdAt), ...grievances.map((g) => g.updatedAt)].sort().at(-1)

  return {
    fy,
    received,
    receiptCount: receipts.length,
    utilized,
    utilizedPct: pct(utilized, received),
    completedSpent: spentOn("COMPLETED"),
    ongoingSpent: spentOn("IN_PROGRESS"),
    works: works.length,
    balance: received - utilized,
    balancePct: pct(received - utilized, received),
    grievances: {
      total: grievances.length,
      resolved: resolved.length,
      pending: grievances.length - resolved.length,
      resolvedPct: pct(resolved.length, grievances.length),
      avgDays: days.length ? Math.round((sum(days) / days.length) * 10) / 10 : 0,
    },
    sources: FUND_SOURCES.map((source) => {
      const mine = receipts.filter((r) => r.fundSource === source)
      const rec = sum(mine.map((r) => r.amount))
      const spent = sum(works.filter((w) => w.fundSource === source).map((w) => w.spentAmount))
      const newest = [...mine].sort((a, b) => b.receivedDate.localeCompare(a.receivedDate))[0]
      return { source, received: rec, spent, unspent: rec - spent, usedPct: pct(spent, rec), sanctionOrderNo: newest?.sanctionOrderNo ?? "" }
    }),
    categories: WORK_CATEGORIES.map((category) => {
      const mine = works.filter((w) => w.category === category)
      const spent = sum(mine.map((w) => w.spentAmount))
      return {
        category,
        spent,
        share: pct(spent, utilized),
        completed: mine.filter((w) => w.status === "COMPLETED").length,
        ongoing: mine.filter((w) => w.status === "IN_PROGRESS").length,
      }
    }),
    lastUpdated: latest ?? null,
  }
}
