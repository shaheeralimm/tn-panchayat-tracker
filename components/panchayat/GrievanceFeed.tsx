"use client"
import { useState } from "react"
import { CircleCheck, ClipboardCheck } from "lucide-react"
import type { FeedTicket } from "@/lib/types"
import { cn } from "@/lib/utils"
import { CARD } from "./theme"

export type FeedItem = FeedTicket & { ago: string }
const TABS = [["all", "All"], ["resolved", "Resolved"], ["progress", "In Progress"]] as const

export function GrievanceFeed({ items }: { items: FeedItem[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("all")
  const shown = items.filter((g) => tab === "all" || (tab === "resolved") === (g.status === "RESOLVED"))
  return (
    <section aria-label="Recent public grievance feed" className={`${CARD} p-space-md md:p-space-lg shadow-sm`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
        <div>
          <span className="text-label-sm text-outline uppercase tracking-wider">Social Audit Window</span>
          <h2 className="font-display text-headline-md text-primary">Recent Public Grievance Feed</h2>
        </div>
        <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg self-start" role="tablist">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("px-2.5 py-1 rounded text-label-sm transition-colors", tab === id ? "bg-surface-container-lowest text-primary font-bold shadow-xs" : "text-on-surface-variant hover:text-on-surface")}>
              {label}{id === "all" && ` (${items.length})`}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-space-md">
        {shown.length === 0 && <p className="text-body-md text-on-surface-variant">Nothing to show here yet.</p>}
        {shown.map((g) => {
          const done = g.status === "RESOLVED"
          return (
            <article key={g.ticketId} className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-2 transition-all hover:bg-surface-container/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("px-2 py-0.5 rounded-full text-label-sm font-bold flex items-center gap-1 uppercase", done ? "bg-secondary-container text-on-secondary-container" : "bg-tertiary-fixed text-on-tertiary-fixed")}>
                    {done ? <CircleCheck className="size-3" /> : <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />}
                    {done ? "Resolved" : g.status === "VERIFIED" ? "Verified" : "In Progress"}
                  </span>
                  <span className="text-label-sm text-on-surface font-semibold">Ward {g.wardNumber}</span>
                  <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">#{g.ticketId}</span>
                </div>
                <span className="text-label-sm text-on-surface-variant">{done ? "Resolved" : "Updated"} {g.ago}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-label-sm text-outline">Citizen Petition • {g.category}</span>
                <p className="text-body-md text-on-surface">&ldquo;{g.description}&rdquo;</p>
              </div>
              {g.adminReply && (
                <div className="p-space-sm rounded-lg bg-surface-container-lowest text-on-surface flex flex-col gap-1 shadow-xs mt-1">
                  <div className={cn("flex items-center gap-1.5 text-label-sm font-semibold", done ? "text-secondary" : "text-tertiary")}>
                    <ClipboardCheck className="size-3.5" />
                    <span>Official Action &amp; Panchayat Reply</span>
                  </div>
                  <p className="text-body-sm text-on-surface-variant whitespace-pre-line">{g.adminReply}</p>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
