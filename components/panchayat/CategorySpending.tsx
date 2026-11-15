import { PieChart } from "lucide-react"
import type { CategoryRow } from "@/lib/dashboard"
import { formatINR } from "@/lib/utils"
import { CARD, CATEGORY_ICON } from "./theme"

export function CategorySpending({ categories }: { categories: CategoryRow[] }) {
  const sorted = [...categories].sort((a, b) => b.spent - a.spent)
  return (
    <div className={`lg:col-span-5 ${CARD} p-space-lg flex flex-col`}>
      <div className="flex items-center justify-between pb-space-md">
        <div>
          <span className="text-label-sm text-secondary uppercase font-bold tracking-wider">Asset Creation Matrix</span>
          <h2 className="font-display text-headline-sm text-on-surface">Sector &amp; Infrastructure Spending</h2>
        </div>
        <span className="p-2 rounded-lg bg-surface-container text-primary"><PieChart className="size-5" /></span>
      </div>
      <div className="flex flex-col gap-space-sm">
        {sorted.map((c) => {
          const { Icon, color } = CATEGORY_ICON[c.category]
          return (
            <div key={c.category} className="p-space-sm rounded-lg bg-surface-container-low flex flex-col gap-1">
              <div className="flex justify-between items-center gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className={`size-4 shrink-0 ${color}`} />
                  <span className="font-display text-title-md text-on-surface truncate">{c.category}</span>
                </div>
                <span className="text-metric-currency-sm text-primary tabular-nums shrink-0">{formatINR(c.spent)}</span>
              </div>
              <div className="flex justify-between items-center text-body-sm text-on-surface-variant">
                <span>{c.completed} completed • {c.ongoing} ongoing</span>
                <span className="font-bold text-on-surface tabular-nums">{c.share}% share</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
