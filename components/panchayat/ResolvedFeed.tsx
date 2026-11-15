import { CircleCheck } from "lucide-react"
import type { ResolvedTicket } from "@/lib/types"
import { fmtDate } from "@/lib/utils"
import { wardName } from "@/lib/wards"
import { CARD } from "./theme"

export function ResolvedFeed({ items }: { items: ResolvedTicket[] }) {
  return (
    <section aria-label="Resolved grievances" className="flex flex-col gap-space-md">
      <div>
        <span className="text-label-sm text-secondary uppercase font-bold tracking-wider">Public Accountability</span>
        <h2 className="font-display text-headline-md text-on-surface">Recently Resolved Grievances</h2>
      </div>
      {items.length === 0 ? (
        <p className={`${CARD} p-space-lg text-body-md text-on-surface-variant`}>No grievances have been resolved yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-desktop [&>*]:min-w-0">
          {items.map((g) => (
            <article key={g.ticketId} className={`${CARD} p-space-md flex flex-col gap-space-sm`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-title-md text-primary tabular-nums">{g.ticketId}</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm font-bold">
                  <CircleCheck className="size-3" /> Resolved
                </span>
              </div>
              <p className="text-label-sm text-on-surface-variant">{g.category} • Ward {g.wardNumber} ({wardName(g.wardNumber)}) • {fmtDate(g.updatedAt)}</p>
              <p className="text-body-md text-on-surface">{g.description}</p>
              <div className="rounded-lg bg-surface-container-low p-space-sm border-l-4 border-secondary">
                <span className="text-label-sm text-secondary uppercase font-bold tracking-wider">Official reply</span>
                <p className="text-body-md text-on-surface mt-1 whitespace-pre-line">{g.adminReply}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
