import Link from "next/link"
import { ChevronRight, CirclePlus, ListFilter, ShieldCheck } from "lucide-react"
import { GrievanceFeed } from "@/components/panchayat/GrievanceFeed"
import { GrievanceHub } from "@/components/panchayat/GrievanceHub"
import { CARD } from "@/components/panchayat/theme"
import { buildDashboard } from "@/lib/dashboard"
import { fyLabel, resolveFy } from "@/lib/fy"
import { getGrievances, toFeed } from "@/lib/store"

export const dynamic = "force-dynamic"
export const metadata = { title: "Citizen Grievances | Pakkana Panchayat" }

function timeAgo(iso: string) {
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000)
  return days < 1 ? "today" : days === 1 ? "1 day ago" : days < 60 ? `${days} days ago` : `${Math.floor(days / 30)} months ago`
}

export default async function GrievancesPage() {
  const all = await getGrievances()
  const fy = resolveFy(null)
  const g = buildDashboard(fy, [], [], all).grievances
  const open = all.filter((x) => x.status !== "RESOLVED")
  // Public feed: only grievances an official has already reviewed (never raw submissions).
  const feed = all
    .filter((x) => x.status !== "SUBMITTED")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 8)
    .map((x) => ({ ...toFeed(x), ago: timeAgo(x.updatedAt) }))

  const stats = [
    { label: "Active Open Grievances", value: String(open.length), unit: "", note: `Across ${new Set(open.map((x) => x.wardNumber)).size} wards`, tone: "text-primary" },
    { label: "Avg. Redressal Time", value: g.resolved ? String(g.avgDays) : "–", unit: g.resolved ? "Days" : "", note: `Resolved cases, ${fyLabel(fy)}`, tone: "text-secondary" },
    { label: "Resolution Rate this FY", value: `${g.resolvedPct}%`, unit: "", note: `${g.resolved}/${g.total} closed`, tone: "text-on-surface" },
    { label: "Filed This FY", value: String(g.total), unit: "", note: `${g.pending} awaiting resolution`, tone: "text-on-surface" },
  ]

  return (
    <div className="flex flex-col w-full">
      <section className="max-w-[1440px] mx-auto w-full px-margin md:px-margin-tablet lg:px-margin-desktop py-space-md">
        <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-sm">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-on-surface-variant text-label-md">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="size-3" />
            <span className="text-on-surface font-semibold">Grievance Redressal</span>
            <ChevronRight className="size-3" />
            <span className="text-primary font-bold">Lodge &amp; Track Status</span>
          </nav>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-primary text-label-sm">
            <ShieldCheck className="size-3.5" /> Public Redressal Ledger
          </span>
        </div>

        <div className={`${CARD} p-space-md md:p-space-lg shadow-sm mb-space-md relative overflow-hidden`}>
          <div className="absolute right-0 top-0 w-80 h-80 bg-surface-container rounded-full blur-3xl opacity-40 -mr-20 -mt-20 pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
            <div className="max-w-3xl">
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary text-label-sm">Public Redressal</span>
              <h1 className="font-display text-headline-md md:text-headline-lg text-primary tracking-tight mt-2">Citizen Grievance Redressal &amp; Oversight</h1>
              <p className="text-body-md text-on-surface-variant mt-1">Raise a problem with your ward, get a ticket ID, and follow it until the panchayat replies. Reviewed grievances and official replies are public.</p>
            </div>
            <div className="flex items-center gap-space-sm shrink-0">
              <a href="#track" className="px-4 py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary text-label-md transition-colors inline-flex items-center gap-1.5">
                <ListFilter className="size-4" /> Check Grievance Status
              </a>
              <a href="#lodge-form" className="px-4 py-2.5 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-label-md transition-colors inline-flex items-center gap-1.5 shadow-sm">
                <CirclePlus className="size-4" /> File New Petition
              </a>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-space-sm mt-space-md bg-surface-container-low/60 rounded-lg p-space-sm [&>*]:min-w-0">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col p-2 bg-surface-container-lowest rounded-md">
                <span className="text-label-sm text-on-surface-variant">{s.label}</span>
                <span className="flex items-baseline gap-1 mt-0.5">
                  <span className={`text-metric-currency tabular-nums ${s.tone}`}>{s.value}</span>
                  {s.unit && <span className="text-label-sm text-secondary">{s.unit}</span>}
                </span>
                <span className="text-body-sm text-outline">{s.note}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto w-full px-margin md:px-margin-tablet lg:px-margin-desktop mb-space-xl">
        <GrievanceHub feed={<GrievanceFeed items={feed} />} />
      </section>
    </div>
  )
}
