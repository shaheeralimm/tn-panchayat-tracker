"use client"
import { useState } from "react"
import { CircleCheck, Clock } from "lucide-react"
import type { FeedTicket } from "@/lib/types"
import { cn, fmtDate } from "@/lib/utils"
import { wardName } from "@/lib/wards"
import { CARD } from "./theme"

const TABS = [["all", "All"], ["resolved", "Resolved"], ["progress", "In Progress"]] as const

export function GrievanceFeed({ items }: { items: FeedTicket[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("all")
  const shown = items.filter((g) => tab === "all" || (tab === "resolved") === (g.status === "RESOLVED"))
  return (
    <section aria-label="Recent public grievance feed" className={`${CARD} p-space-lg flex flex-col gap-space-md`}>
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div>
          <span className="text-label-sm text-primary uppercase font-bold tracking-wider">Social Audit Window</span>
          <h2 className="font-display text-headline-sm text-on-surface">Recent Public Grievance Feed</h2>
        </div>
        <div className="inline-flex p-1 bg-surface-container-low rounded-lg" role="tablist">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("px-2.5 py-1 rounded text-label-sm", tab === id ? "bg-surface-container-lowest text-primary font-bold shadow-xs" : "text-on-surface-variant hover:text-on-surface")}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {shown.length === 0 && <p className="text-body-md text-on-surface-variant">Nothing to show here yet.</p>}
      {shown.map((g) => {
        const done = g.status === "RESOLVED"
        return (
          <article key={g.ticketId} className="rounded-xl bg-surface-container-low p-space-md flex flex-col gap-space-sm">
            <div className="flex items-center justify-between gap-2">
              <span className={cn("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-label-sm font-bold", done ? "bg-secondary-container text-on-secondary-container" : "bg-tertiary-fixed text-tertiary")}>
                {done ? <CircleCheck className="size-3" /> : <Clock className="size-3" />} {done ? "Resolved" : g.status === "VERIFIED" ? "Verified" : "In Progress"}
              </span>
              <span className="text-label-sm text-on-surface-variant tabular-nums">{fmtDate(g.updatedAt)}</span>
            </div>
            <p className="text-label-sm text-on-surface-variant"><span className="font-display text-primary tabular-nums">{g.ticketId}</span> • Ward {g.wardNumber} ({wardName(g.wardNumber)}) • {g.category}</p>
            <p className="text-body-md text-on-surface">&ldquo;{g.description}&rdquo;</p>
            {g.adminReply && (
              <div className="rounded-lg bg-surface-container-lowest p-space-sm border-l-4 border-secondary">
                <span className="text-label-sm text-secondary uppercase font-bold tracking-wider">Official reply</span>
                <p className="text-body-md text-on-surface mt-1 whitespace-pre-line">{g.adminReply}</p>
              </div>
            )}
          </article>
        )
      })}
    </section>
  )
}
