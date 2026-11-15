import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { GrievanceFeed } from "@/components/panchayat/GrievanceFeed"
import { GrievanceHub } from "@/components/panchayat/GrievanceHub"
import { CARD } from "@/components/panchayat/theme"
import { buildDashboard } from "@/lib/dashboard"
import { fyLabel, resolveFy } from "@/lib/fy"
import { getGrievances, toFeed } from "@/lib/store"

export const dynamic = "force-dynamic"
export const metadata = { title: "Citizen Grievances | Pakkana Panchayat" }

export default async function GrievancesPage() {
  const all = await getGrievances()
  const fy = resolveFy(null)
  const g = buildDashboard(fy, [], [], all).grievances
  const open = all.filter((x) => x.status !== "RESOLVED")
  // Public feed: only grievances an official has verified (never unreviewed submissions).
  const feed = all
    .filter((x) => x.status !== "SUBMITTED")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 8)
    .map(toFeed)

  const stats = [
    ["Active Open Grievances", String(open.length), `Across ${new Set(open.map((x) => x.wardNumber)).size} wards`],
    ["Avg. Redressal Time", g.resolved ? `${g.avgDays} Days` : "–", `${fyLabel(fy)}, resolved cases`],
    ["Resolution Rate", `${g.resolvedPct}%`, `${g.resolved} of ${g.total} in ${fyLabel(fy)}`],
    ["Filed This Year", String(g.total), `${g.pending} awaiting resolution`],
  ]

  return (
    <div className="max-w-[1440px] mx-auto w-full px-margin md:px-margin-tablet lg:px-margin-desktop py-space-lg flex flex-col gap-space-lg">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-label-sm text-on-surface-variant">
        <Link href="/" className="hover:text-primary">Home</Link><ChevronRight className="size-3" />
        <span>Grievance Redressal</span><ChevronRight className="size-3" />
        <span className="text-on-surface font-bold">Lodge &amp; Track Status</span>
      </nav>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div>
          <h1 className="font-display text-headline-md md:text-headline-lg text-on-surface">Citizen Grievance Redressal &amp; Oversight</h1>
          <p className="text-body-md text-on-surface-variant mt-1 max-w-2xl">Raise a problem with your ward, get a ticket ID, and follow it until the panchayat replies. Resolved cases and official replies are public.</p>
        </div>
        <div className="flex gap-space-sm shrink-0">
          <a href="#track" className="px-space-md py-2 rounded-lg bg-surface-container-low text-on-surface text-label-md hover:bg-surface-container transition-colors">Check Grievance Status</a>
          <a href="#lodge" className="px-space-md py-2 rounded-lg bg-primary-container text-on-primary text-label-md hover:bg-primary transition-colors">File New Petition</a>
        </div>
      </div>

      <section aria-label="Grievance statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-desktop [&>*]:min-w-0">
        {stats.map(([label, value, note]) => (
          <div key={label} className={`${CARD} p-space-md flex flex-col gap-1`}>
            <span className="text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">{label}</span>
            <span className="text-metric-currency text-on-surface tabular-nums">{value}</span>
            <span className="text-body-sm text-on-surface-variant">{note}</span>
          </div>
        ))}
      </section>

      <GrievanceHub feed={<GrievanceFeed items={feed} />} />
    </div>
  )
}
