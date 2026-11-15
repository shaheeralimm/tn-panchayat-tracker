"use client"
import { useMemo, useState } from "react"
import { ImageOff, Search } from "lucide-react"
import type { Grievance, GrievanceStatus } from "@/lib/types"
import { cn, fmtDate } from "@/lib/utils"
import { wardName } from "@/lib/wards"
import { GrievanceReplyPanel } from "./AdminActionModals"
import { CARD } from "./theme"

const STATUS_STYLE: Record<GrievanceStatus, string> = {
  SUBMITTED: "bg-error-container text-on-error-container",
  VERIFIED: "bg-primary-fixed text-on-primary-fixed-variant",
  IN_PROGRESS: "bg-surface-container-high text-primary",
  RESOLVED: "bg-secondary-container text-on-secondary-container",
}
const STATUS_TEXT: Record<GrievanceStatus, string> = { SUBMITTED: "Action Required", VERIFIED: "Verified", IN_PROGRESS: "In Progress", RESOLVED: "Resolved" }
const TABS = [
  ["all", "All Tickets", () => true],
  ["pending", "Pending Review", (g: Grievance) => g.status === "SUBMITTED"],
  ["progress", "In Progress", (g: Grievance) => g.status === "VERIFIED" || g.status === "IN_PROGRESS"],
  ["resolved", "Resolved & Closed", (g: Grievance) => g.status === "RESOLVED"],
] as const

export function GrievanceDesk({ grievances }: { grievances: Grievance[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("pending")
  const [q, setQ] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filter = TABS.find((t) => t[0] === tab)![2]
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return grievances.filter(filter).filter((g) => !needle || [g.ticketId, g.citizenName, g.mobileNumber, g.subject, g.category, `ward ${g.wardNumber}`, wardName(g.wardNumber)].some((s) => s.toLowerCase().includes(needle)))
  }, [grievances, filter, q])
  const selected = grievances.find((g) => g.id === selectedId) ?? null
  const pending = grievances.filter((g) => g.status === "SUBMITTED").length

  return (
    <section id="grievance-resolution-desk" className={`${CARD} shadow-sm p-space-lg flex flex-col gap-space-lg scroll-mt-24`}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-display text-headline-sm text-on-surface">Grievance Redressal Inbox &amp; Quick Resolution Desk</h2>
            {pending > 0 && <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container text-label-sm font-bold">{pending} Pending</span>}
          </div>
          <p className="text-body-md text-on-surface-variant">Citizen tickets lodged through the public portal</p>
        </div>
        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-3 size-4 text-on-surface-variant" />
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" aria-label="Search grievances" placeholder="Search ticket ID, citizen, phone, ward..." className="w-full h-10 pl-9 pr-3 bg-surface-container-low rounded-lg text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist">
        {TABS.map(([id, label, fn]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("px-3.5 py-1.5 rounded-lg text-label-sm whitespace-nowrap transition-colors", tab === id ? "bg-primary text-on-primary font-bold shadow-sm" : "bg-surface-container text-on-surface hover:bg-surface-container-high")}>
            {label} ({grievances.filter(fn).length})
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low text-on-surface-variant text-label-sm uppercase tracking-wider">
              <th className="py-3 px-space-md rounded-l-lg">Ticket ID</th>
              <th className="py-3 px-space-md">Citizen Details</th>
              <th className="py-3 px-space-md">Category &amp; Summary</th>
              <th className="py-3 px-space-md">Photo</th>
              <th className="py-3 px-space-md">Status</th>
              <th className="py-3 px-space-md rounded-r-lg text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container text-body-sm">
            {rows.map((g) => (
              <tr key={g.id} className={cn("transition-colors", g.id === selectedId ? "bg-surface-container-low/70" : "hover:bg-surface-container-low")}>
                <td className="py-4 px-space-md align-top tabular-nums">
                  <div className="font-bold text-primary text-metric-currency-sm">#{g.ticketId}</div>
                  <div className="text-on-surface-variant mt-0.5">{fmtDate(g.createdAt)}</div>
                </td>
                <td className="py-4 px-space-md align-top">
                  <div className="font-semibold text-on-surface">{g.citizenName}</div>
                  <div className="text-on-surface-variant tabular-nums">+91 {g.mobileNumber}</div>
                  <span className="inline-block mt-0.5 px-1.5 rounded bg-surface-container text-[10px] text-on-surface-variant">Ward {g.wardNumber} ({wardName(g.wardNumber)})</span>
                </td>
                <td className="py-4 px-space-md align-top max-w-xs">
                  <div className="font-semibold text-on-surface">{g.category}</div>
                  <div className="text-on-surface-variant line-clamp-2">{g.subject}: {g.description}</div>
                </td>
                <td className="py-4 px-space-md align-top">
                  {g.photoUrl ? (
                    <a href={g.photoUrl} target="_blank" rel="noopener noreferrer" className="block w-12 h-12 rounded-lg overflow-hidden bg-surface-container" aria-label="Open attached photo">
                      {/* eslint-disable-next-line @next/next/no-img-element -- blob URL on an external host */}
                      <img src={g.photoUrl} alt="" className="w-full h-full object-cover" />
                    </a>
                  ) : (
                    <span className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant" title="No photo attached"><ImageOff className="size-5" /></span>
                  )}
                </td>
                <td className="py-4 px-space-md align-top">
                  <span className={cn("px-2.5 py-1 rounded-full text-label-sm font-semibold inline-block", STATUS_STYLE[g.status])}>{STATUS_TEXT[g.status]}</span>
                </td>
                <td className="py-4 px-space-md align-top text-right">
                  <button type="button" onClick={() => { setSelectedId(g.id); setTimeout(() => document.getElementById("reply-panel")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50) }} className={cn("px-3 py-1.5 rounded-lg text-label-sm font-medium transition-colors", g.id === selectedId ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface hover:bg-surface-container-high")}>
                    {g.id === selectedId ? "Open in panel ↓" : g.status === "RESOLVED" ? "View / edit reply" : "Review & reply"}
                  </button>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="py-10 text-center text-on-surface-variant">{grievances.length ? "No tickets match this view." : "No grievances yet."}</td></tr>}
          </tbody>
        </table>
      </div>

      <div id="reply-panel">
        {selected ? <GrievanceReplyPanel g={selected} /> : <p className="text-body-sm text-on-surface-variant bg-surface-container-low rounded-lg p-space-md">Select &ldquo;Review &amp; reply&rdquo; on a ticket to set its status and post the official reply.</p>}
      </div>
    </section>
  )
}
