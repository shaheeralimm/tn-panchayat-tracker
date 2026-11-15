"use client"
import { useState } from "react"
import { Check, Loader2, Search } from "lucide-react"
import { GRIEVANCE_STATUSES, type GrievanceStatus, type TrackedTicket } from "@/lib/types"
import { fmtDate, cn } from "@/lib/utils"
import { wardName } from "@/lib/wards"
import { INPUT } from "./GrievanceForm"
import { CARD } from "./theme"

const STEP_LABEL: Record<GrievanceStatus, string> = { SUBMITTED: "Submitted", VERIFIED: "Verified", IN_PROGRESS: "In Progress", RESOLVED: "Resolved" }

/** Ticket lookup state shared between the form (auto-track after submit) and the tracker panel. */
export function useTicketLookup() {
  const [query, setQuery] = useState("")
  const [tickets, setTickets] = useState<TrackedTicket[] | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function lookup(q = query) {
    setError("")
    setBusy(true)
    try {
      const res = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: q }) })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setTickets(null)
        setError(json.error ?? "Something went wrong. Please try again.")
      } else setTickets(json.tickets)
    } catch {
      setTickets(null)
      setError("Network error. Please try again.")
    } finally {
      setBusy(false)
    }
  }
  return { query, setQuery, tickets, error, busy, lookup }
}

export function GrievanceTimeline({ lookup }: { lookup: ReturnType<typeof useTicketLookup> }) {
  const { query, setQuery, tickets, error, busy } = lookup
  return (
    <div id="track" className={`${CARD} p-space-lg flex flex-col gap-space-md scroll-mt-24`}>
      <div>
        <span className="text-label-sm text-secondary uppercase font-bold tracking-wider">Live Status</span>
        <h2 className="font-display text-headline-sm text-on-surface">Track Your Grievance</h2>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          lookup.lookup()
        }}
        className="flex gap-space-sm"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Ticket ID or mobile number"
          placeholder="GRV-2026-001 or mobile number"
          className={`${INPUT} tabular-nums`}
          required
        />
        <button type="submit" disabled={busy} className="h-11 px-space-md inline-flex items-center gap-2 rounded-lg bg-primary-container text-on-primary text-label-lg hover:bg-primary transition-colors disabled:opacity-60 shrink-0">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />} Track
        </button>
      </form>
      {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
      {tickets?.map((t) => <TicketCard key={t.ticketId} t={t} />)}
      {!tickets && !error && <p className="text-body-sm text-on-surface-variant">Enter the ticket ID you received (GRV-YYYY-NNN) or the mobile number you used to see the latest status and the panchayat&apos;s reply.</p>}
    </div>
  )
}

function TicketCard({ t }: { t: TrackedTicket }) {
  const at = GRIEVANCE_STATUSES.indexOf(t.status)
  return (
    <div className="rounded-xl bg-surface-container-low p-space-md flex flex-col gap-space-md">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-display text-title-md text-primary tabular-nums">{t.ticketId}</span>
        <span className="text-label-sm text-on-surface-variant">{t.category} • Ward {t.wardNumber} ({wardName(t.wardNumber)})</span>
      </div>
      <ol className="flex flex-col gap-space-md" aria-label="Grievance progress">
        {GRIEVANCE_STATUSES.map((s, i) => {
          const done = i < at || t.status === "RESOLVED"
          const current = i === at && t.status !== "RESOLVED"
          const when = i === 0 ? t.createdAt : i === at ? t.updatedAt : null
          return (
            <li key={s} className="flex gap-3 relative" aria-current={current ? "step" : undefined}>
              {i < GRIEVANCE_STATUSES.length - 1 && <span className={cn("absolute left-3.5 top-7 -bottom-4 w-0.5", i < at ? "bg-secondary" : "bg-outline-variant")} />}
              <span className={cn("relative z-10 w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-label-sm", done ? "bg-secondary text-on-secondary" : current ? "bg-tertiary-fixed text-tertiary ring-4 ring-tertiary-fixed-dim/40" : "bg-surface-container-highest text-on-surface-variant")}>
                {done ? <Check className="size-3.5" /> : i + 1}
              </span>
              <div className="flex flex-col">
                <span className={cn("text-label-lg", done || current ? "text-on-surface" : "text-on-surface-variant")}>
                  Stage {i + 1}: {STEP_LABEL[s]} {current && <span className="ml-1 text-label-sm text-tertiary">Current stage</span>}
                </span>
                <span className="text-body-sm text-on-surface-variant tabular-nums">{when && (done || current) ? fmtDate(when) : "Pending"}</span>
              </div>
            </li>
          )
        })}
      </ol>
      {t.adminReply ? (
        <div className="rounded-lg bg-surface-container-lowest p-space-sm border-l-4 border-secondary">
          <span className="text-label-sm text-secondary uppercase font-bold tracking-wider">Official reply</span>
          <p className="text-body-md text-on-surface mt-1 whitespace-pre-line">{t.adminReply}</p>
        </div>
      ) : (
        <p className="text-body-sm text-on-surface-variant">No official reply yet.</p>
      )}
    </div>
  )
}
