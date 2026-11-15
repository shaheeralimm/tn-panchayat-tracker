import { GrievanceHub } from "@/components/panchayat/GrievanceHub"
import { ResolvedFeed } from "@/components/panchayat/ResolvedFeed"
import { getGrievances, toResolved } from "@/lib/store"

export const dynamic = "force-dynamic"
export const metadata = { title: "Citizen Grievances | Pakkana Panchayat" }

export default async function GrievancesPage() {
  const resolved = (await getGrievances())
    .filter((g) => g.status === "RESOLVED" && g.adminReply)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6)
    .map(toResolved)

  return (
    <div className="max-w-[1440px] mx-auto w-full px-margin md:px-margin-tablet lg:px-margin-desktop py-space-lg flex flex-col gap-space-lg">
      <div>
        <h1 className="font-display text-headline-md md:text-headline-lg text-on-surface">Citizen Grievance Hub</h1>
        <p className="text-body-md text-on-surface-variant mt-1 max-w-2xl">Raise a problem with your ward, get a ticket ID, and follow it until the panchayat replies.</p>
      </div>
      <GrievanceHub />
      <ResolvedFeed items={resolved} />
    </div>
  )
}
