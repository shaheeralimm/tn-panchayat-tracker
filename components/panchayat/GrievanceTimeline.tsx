"use client"
import { useState } from "react"
import { ArrowRight, CalendarDays, Check, Loader2, MapPin, Search, Target } from "lucide-react"
import { GRIEVANCE_STATUSES, type GrievanceStatus, type TrackedTicket } from "@/lib/types"
import { fmtDate, cn } from "@/lib/utils"
import { wardName } from "@/lib/wards"
import { CARD } from "./theme"

const STAGES: Record<GrievanceStatus, { title: string; done: string; text: string }> = {
  SUBMITTED: { title: "Grievance Lodged", done: "Done", text: "Registered through the citizen web portal." },
  VERIFIED: { title: "Official Verification", done: "Verified", text: "A panchayat official has reviewed and verified the grievance." },
  IN_PROGRESS: { title: "Work Assigned & In Progress", done: "Done", text: "Work has been assigned and is under way." },
  RESOLVED: { title: "Redressed & Closed", done: "Resolved", text: "The grievance has been redressed." },
}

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
    <div id="track" className={`${CARD} p-space-md md:p-space-lg shadow-sm scroll-mt-24`}>
      <div className="flex items-center justify-between gap-space-sm mb-space-md">
        <div>
          <span className="text-label-sm text-outline uppercase tracking-wider">Citizen Transparency Rail</span>
          <h2 className="font-display text-headline-md text-primary mt-0.5">Live Grievance Status Tracker</h2>
        </div>
        <span className="p-2 rounded-lg bg-surface-container text-primary"><Target className="size-5" /></span>
      </div>
      <form onSubmit={(e) => (e.preventDefault(), lookup.lookup())} className="flex gap-2 mb-space-md">
        <span className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-3 size-[18px] text-on-surface-variant" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Ticket ID or mobile number"
            placeholder="Enter Ticket ID (e.g. GRV-2026-004) or Mobile"
            required
            className="w-full h-11 pl-10 pr-3 rounded-lg bg-surface-container-low text-on-surface text-body-md focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all font-mono placeholder:font-sans placeholder:text-outline"
          />
        </span>
        <button type="submit" disabled={busy} className="h-11 px-5 rounded-lg bg-primary-container text-on-primary hover:bg-primary text-label-md font-semibold transition-colors flex items-center gap-1.5 shrink-0 disabled:opacity-60">
          Track {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
        </button>
      </form>
      {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
      {!tickets && !error && <p className="text-body-sm text-on-surface-variant">Enter the ticket ID you received (GRV-YYYY-NNN) or the mobile number you used, to see the latest status and the panchayat&apos;s reply.</p>}
      <div className="flex flex-col gap-space-md">{tickets?.map((t) => <TicketCard key={t.ticketId} t={t} />)}</div>
    </div>
  )
}

function TicketCard({ t }: { t: TrackedTicket }) {
  const at = GRIEVANCE_STATUSES.indexOf(t.status)
  const resolved = t.status === "RESOLVED"
  return (
    <div className="bg-surface-container-low rounded-xl p-space-md">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="px-2.5 py-0.5 rounded font-mono font-bold text-label-sm bg-primary text-on-primary tabular-nums">#{t.ticketId}</span>
        <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-label-sm font-semibold">Stage {at + 1}: {STAGES[t.status].title}</span>
      </div>
      <h3 className="font-display text-title-md text-on-surface mb-1">{t.subject || t.category}</h3>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-sm text-on-surface-variant mb-space-md">
        <span className="flex items-center gap-1 tabular-nums"><CalendarDays className="size-3" /> {fmtDate(t.createdAt)}</span>
        <span className="flex items-center gap-1"><MapPin className="size-3" /> Ward {t.wardNumber} ({wardName(t.wardNumber)})</span>
        <span className="text-primary font-semibold">{t.category}</span>
      </div>

      <ol className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-outline-variant" aria-label="Grievance progress">
        {GRIEVANCE_STATUSES.map((s, i) => {
          const done = i < at || resolved
          const current = i === at && !resolved
          const when = i === 0 ? t.createdAt : i === at ? t.updatedAt : null
          const st = STAGES[s]
          return (
            <li key={s} className="relative flex items-start gap-3" aria-current={current ? "step" : undefined}>
              <span className={cn("absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center shadow-sm", done ? "bg-secondary text-on-secondary" : current ? "bg-tertiary-container ring-4 ring-tertiary-fixed" : "bg-surface-container-highest")}>
                {done ? <Check className="size-3" strokeWidth={3} /> : current ? <span className="w-2 h-2 rounded-full bg-surface-bright animate-ping" /> : <span className="w-1.5 h-1.5 rounded-full bg-outline" />}
              </span>
              <div className={cn("flex-1", current && "bg-surface-container-lowest p-2.5 rounded-lg shadow-xs", !done && !current && "opacity-70")}>
                <div className="flex items-center justify-between gap-2">
                  <span className={cn("text-label-md", current ? "text-tertiary font-bold" : "text-on-surface font-semibold")}>Stage {i + 1}: {st.title}</span>
                  {current ? <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-label-sm font-semibold shrink-0">Current State</span>
                    : <span className={cn("text-label-sm font-semibold shrink-0", done ? "text-secondary" : "text-outline")}>{done ? st.done : "Pending"}</span>}
                </div>
                <p className="text-body-sm text-on-surface-variant mt-0.5 tabular-nums">{(done || current) && when ? `${fmtDate(when)} • ` : ""}{done || current ? st.text : "Awaiting the previous stage."}</p>
              </div>
            </li>
          )
        })}
      </ol>

      {t.adminReply ? (
        <div className="mt-space-md rounded-lg bg-surface-container-lowest p-space-sm shadow-xs border-l-4 border-secondary">
          <span className="text-label-sm text-secondary uppercase font-bold tracking-wider">Official reply</span>
          <p className="text-body-md text-on-surface mt-1 whitespace-pre-line">{t.adminReply}</p>
        </div>
      ) : (
        <p className="mt-space-md text-body-sm text-on-surface-variant">No official reply yet.</p>
      )}
    </div>
  )
}
