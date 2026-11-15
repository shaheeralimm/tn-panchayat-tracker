import { FINANCIAL_YEARS, type FinancialYear } from "./types.ts"

/** "2026-27" -> "FY 2026–27" */
export const fyLabel = (fy: string) => `FY ${fy.slice(0, 4)}–${fy.slice(5)}`

/** Indian financial year (April to March) containing the given date. */
export function fyOfDate(d: Date | string): string {
  const dt = new Date(d)
  const start = dt.getMonth() >= 3 ? dt.getFullYear() : dt.getFullYear() - 1
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`
}

const isFy = (v: unknown): v is FinancialYear => (FINANCIAL_YEARS as readonly unknown[]).includes(v)

/** Valid FY from a URL param, else the current FY, else the latest one we track. */
export function resolveFy(raw?: string | null): FinancialYear {
  if (isFy(raw)) return raw
  const now = fyOfDate(new Date())
  return isFy(now) ? now : FINANCIAL_YEARS[FINANCIAL_YEARS.length - 1]
}
