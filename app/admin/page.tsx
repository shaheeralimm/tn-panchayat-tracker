import { AdminConsole } from "@/components/panchayat/AdminConsole"
import { AdminSignIn, SignOutButton } from "@/components/panchayat/AdminSignIn"
import { currentSession, isAdminSession } from "@/lib/auth"
import { getExpenditures, getGrievances, getReceipts } from "@/lib/store"

export const dynamic = "force-dynamic"
export const metadata = { title: "Admin | Pakkana Panchayat", robots: { index: false } }

export default async function AdminPage() {
  if (!(await isAdminSession())) {
    const session = await currentSession()
    return <AdminSignIn signedInAs={session?.user?.email ?? null} />
  }
  const [grievances, receipts, works] = await Promise.all([getGrievances(), getReceipts(), getExpenditures()])
  return (
    <div className="max-w-[1440px] mx-auto w-full px-margin md:px-margin-tablet lg:px-margin-desktop py-space-lg flex flex-col gap-space-lg">
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div>
          <h1 className="font-display text-headline-md md:text-headline-lg text-on-surface">Panchayat Admin Portal</h1>
          <p className="text-body-md text-on-surface-variant mt-1">Record funds and works, and reply to citizen grievances.</p>
        </div>
        <SignOutButton />
      </div>
      <AdminConsole grievances={grievances} receipts={receipts} works={works} />
    </div>
  )
}
