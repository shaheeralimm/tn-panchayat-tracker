"use client"
import { useState } from "react"
import { ShieldCheck } from "lucide-react"
import type { SourceRow } from "@/lib/dashboard"
import { formatINR } from "@/lib/utils"
import { cn } from "@/lib/utils"
import { CARD, SOURCE_STYLE } from "./theme"

const TABS = [
  { id: "all", label: "All Sources" },
  { id: "central", label: "Central/State" },
  { id: "local", label: "Local Tax" },
] as const

export function FundBreakdownChart({ sources, totalReceived }: { sources: SourceRow[]; totalReceived: number }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all")
  const rows = sources.filter((s) => tab === "all" || (tab === "local") === SOURCE_STYLE[s.source].local)

  return (
    <div className={`lg:col-span-7 ${CARD} p-space-lg flex flex-col justify-between`}>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-md gap-space-sm">
          <div>
            <span className="text-label-sm text-primary uppercase font-bold tracking-wider">Sanctioned Disbursal Channels</span>
            <h2 className="font-display text-headline-sm text-on-surface">Fund Source Allocation &amp; Utilization</h2>
          </div>
          <div className="inline-flex p-1 bg-surface-container-low rounded-lg self-start sm:self-auto" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn("px-2.5 py-1 rounded text-label-sm", tab === t.id ? "bg-surface-container-lowest text-primary font-bold shadow-xs" : "text-on-surface-variant hover:text-on-surface")}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-space-md mt-space-sm">
          {rows.map((s) => {
            const st = SOURCE_STYLE[s.source]
            return (
              <div key={s.source} className="p-space-sm rounded-lg hover:bg-surface-container-low transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-x-3 text-body-md mb-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${st.dot}`} />
                    <span className="font-bold text-on-surface">{s.source}</span>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className={`font-bold ${st.text}`}>{formatINR(s.spent)}</span>
                    <span className="text-on-surface-variant text-body-sm"> / {formatINR(s.received)}</span>
                    <span className={`font-semibold ${st.text} text-label-sm ml-1.5`}>({s.usedPct}%)</span>
                  </div>
                </div>
                <div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden" role="progressbar" aria-valuenow={s.usedPct} aria-valuemin={0} aria-valuemax={100} aria-label={`${s.source} utilised`}>
                  <div className={`${st.bar} h-full rounded-full transition-all duration-500`} style={{ width: `${Math.min(s.usedPct, 100)}%` }} />
                </div>
                <div className="flex justify-between items-center text-on-surface-variant text-label-sm mt-1 tabular-nums">
                  <span>{s.sanctionOrderNo ? `Sanction: ${s.sanctionOrderNo}` : "No receipt recorded"}</span>
                  <span>Unspent: {formatINR(s.unspent)}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="mt-space-md p-space-sm bg-surface-container-low rounded-lg flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-secondary" />
          <span className="text-label-md text-on-surface">Total Statutory Allocations: <strong className="tabular-nums">{formatINR(totalReceived)}</strong></span>
        </div>
      </div>
    </div>
  )
}
