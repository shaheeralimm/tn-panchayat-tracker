import { CircleCheck, RefreshCw } from "lucide-react"
import { ContractorLedgerTable } from "@/components/panchayat/ContractorLedgerTable"
import { CategorySpending } from "@/components/panchayat/CategorySpending"
import { FundBreakdownChart } from "@/components/panchayat/FundBreakdownChart"
import { KpiBentoGrid } from "@/components/panchayat/KpiBentoGrid"
import { OversightBanner } from "@/components/panchayat/OversightBanner"
import { buildDashboard } from "@/lib/dashboard"
import { fmtDate } from "@/lib/utils"
import { fyLabel, resolveFy } from "@/lib/fy"
import { getExpenditures, getGrievances, getReceipts } from "@/lib/store"

export const dynamic = "force-dynamic"

export default async function Home({ searchParams }: { searchParams: Promise<{ fy?: string }> }) {
  const fy = resolveFy((await searchParams).fy)
  const [receipts, works, grievances] = await Promise.all([getReceipts(), getExpenditures(), getGrievances()])
  const d = buildDashboard(fy, receipts, works, grievances)

  return (
    <div className="flex flex-col w-full">
      <div className="w-full bg-surface-container-low shadow-sm">
        <div className="max-w-[1440px] mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop py-space-sm flex flex-col md:flex-row md:items-center gap-space-sm">
          <span className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-secondary text-on-secondary text-label-sm uppercase tracking-wide">
            <CircleCheck className="size-3" /> Open Ledger
          </span>
          <span className="text-label-md text-on-surface">Public Fund Audit &amp; Proactive Disclosures for {fyLabel(fy)}</span>
          {d.lastUpdated && (
            <span className="inline-flex items-center gap-1.5 text-label-sm text-on-surface-variant bg-surface-container px-2.5 py-0.5 rounded-md">
              <RefreshCw className="size-3 text-secondary" /> Last record: <strong className="text-on-surface">{fmtDate(d.lastUpdated)}</strong>
            </span>
          )}
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto w-full px-margin md:px-margin-tablet lg:px-margin-desktop py-space-lg flex flex-col gap-space-lg">
        <KpiBentoGrid d={d} />
        <section aria-label="Budgetary allocation and sector expenditure" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-stretch [&>*]:min-w-0">
          <FundBreakdownChart sources={d.sources} totalReceived={d.received} />
          <CategorySpending categories={d.categories} />
        </section>
        <ContractorLedgerTable key={fy} rows={works.filter((w) => w.financialYear === fy)} fy={fy} />
        <OversightBanner />
      </div>
    </div>
  )
}
