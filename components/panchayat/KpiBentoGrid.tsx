import { BadgeCheck, CircleCheck, PiggyBank, Receipt, Wallet } from "lucide-react"
import type { Dashboard } from "@/lib/dashboard"
import { fyLabel } from "@/lib/fy"
import { formatINR, pct } from "@/lib/utils"
import { CARD } from "./theme"

const LABEL = "text-label-sm uppercase tracking-wider font-bold"
const FOOT = "bg-surface-container-low rounded-lg p-2 flex items-center justify-between text-on-surface-variant text-body-sm"

export function KpiBentoGrid({ d }: { d: Dashboard }) {
  const g = d.grievances
  return (
    <section aria-label="Fiscal performance metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-desktop [&>*]:min-w-0">
      <div className={`${CARD} p-space-md flex flex-col justify-between hover:shadow-md transition-shadow`}>
        <div className="flex flex-col gap-space-xs mb-space-md">
          <div className="flex items-center justify-between">
            <span className={`${LABEL} text-on-surface-variant`}>Total Funds Received</span>
            <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary"><Wallet className="size-[18px]" /></span>
          </div>
          <span className="text-metric-currency text-on-surface tabular-nums mt-1">{formatINR(d.received)}</span>
          <span className="inline-flex items-center gap-1 self-start px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm">
            <BadgeCheck className="size-3" /> Grants &amp; Local Tax
          </span>
        </div>
        <div className={FOOT}>
          <span className="flex items-center gap-1.5"><Receipt className="size-3.5 text-secondary" />{d.receiptCount} receipts recorded</span>
          <span className="font-semibold text-secondary">{fyLabel(d.fy)}</span>
        </div>
      </div>

      <div className={`${CARD} p-space-md flex flex-col justify-between hover:shadow-md transition-shadow`}>
        <div className="flex flex-col gap-space-xs mb-space-md">
          <span className={`${LABEL} text-on-surface-variant`}>Total Amount Utilized</span>
          <span className="text-metric-currency text-primary tabular-nums mt-1">{formatINR(d.utilized)}</span>
          <div className="flex flex-col gap-1 w-full mt-1">
            <div className="flex justify-between items-center text-label-sm">
              <span className="font-bold text-on-surface tabular-nums">{d.utilizedPct}% Disbursed</span>
              <span className="text-on-surface-variant">of funds received</span>
            </div>
            <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden flex" role="progressbar" aria-valuenow={d.utilizedPct} aria-valuemin={0} aria-valuemax={100}>
              <div className="bg-primary h-full" style={{ width: `${pct(d.completedSpent, d.received)}%` }} title={`Completed works: ${formatINR(d.completedSpent)}`} />
              <div className="bg-secondary-fixed-dim h-full" style={{ width: `${pct(d.ongoingSpent, d.received)}%` }} title={`Works in progress: ${formatINR(d.ongoingSpent)}`} />
            </div>
          </div>
        </div>
        <div className={FOOT}>
          <span className="truncate tabular-nums">{formatINR(d.completedSpent)} done • {formatINR(d.ongoingSpent)} ongoing</span>
          <span className="font-semibold text-primary shrink-0">{d.works} Works</span>
        </div>
      </div>

      <div className={`bg-secondary-container/20 rounded-xl p-space-md flex flex-col justify-between shadow-[0_1px_3px_0_rgba(15,23,42,0.04)] hover:shadow-md transition-shadow`}>
        <div className="flex flex-col gap-space-xs mb-space-md">
          <div className="flex items-center justify-between">
            <span className={`${LABEL} text-secondary`}>Available Liquid Balance</span>
            <span className="w-8 h-8 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container"><PiggyBank className="size-[18px]" /></span>
          </div>
          <span className="text-metric-currency text-secondary tabular-nums mt-1">{formatINR(d.balance)}</span>
          <span className="inline-flex items-center gap-1 self-start px-2 py-0.5 rounded-full bg-surface-container-lowest text-secondary text-label-sm tabular-nums">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />{d.balancePct}% Treasury Liquid
          </span>
        </div>
        <div className="bg-surface-container-lowest/80 rounded-lg p-2 text-body-sm text-on-surface-variant leading-tight">
          Funds received minus amount spent on works in {fyLabel(d.fy)}.
        </div>
      </div>

      <div className={`${CARD} p-space-md flex flex-col justify-between hover:shadow-md transition-shadow`}>
        <div className="flex flex-col gap-space-xs mb-space-md">
          <div className="flex items-center justify-between">
            <span className={`${LABEL} text-on-surface-variant`}>Public Grievances Resolved</span>
            <span className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface"><CircleCheck className="size-[18px]" /></span>
          </div>
          <div className="flex items-baseline justify-between mt-1 gap-2">
            <span className="text-metric-currency text-on-surface tabular-nums">
              {g.resolved} <span className="text-on-surface-variant text-metric-currency-sm font-normal">/ {g.total}</span>
            </span>
            <span className="inline-flex px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm font-bold tabular-nums">{g.resolvedPct}% Rate</span>
          </div>
          <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden mt-2" role="progressbar" aria-valuenow={g.resolvedPct} aria-valuemin={0} aria-valuemax={100}>
            <div className="bg-secondary h-full rounded-full" style={{ width: `${g.resolvedPct}%` }} />
          </div>
        </div>
        <div className={FOOT}>
          <span className="tabular-nums">{g.pending} Pending review</span>
          <span className="font-bold text-on-surface tabular-nums">{g.resolved ? `Avg ${g.avgDays} Days` : "No resolutions yet"}</span>
        </div>
      </div>
    </section>
  )
}
