import Link from "next/link"
import { currentSession, isAdminSession } from "@/lib/auth"
import { getExpenses, getFunds, getGrievances } from "@/lib/store"
import { AdminAuth } from "@/components/admin/AdminAuth"
import { AdminGrievances } from "@/components/admin/AdminGrievances"
import { AdminFunds } from "@/components/admin/AdminFunds"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"
export const metadata = { title: "Admin | Pakkana Panchayat", robots: { index: false } }

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if (!(await isAdminSession())) {
    const session = await currentSession()
    return <AdminAuth signedInAs={session?.user?.email ?? null} />
  }

  const tab = (await searchParams).tab === "funds" ? "funds" : "grievances"
  const [grievances, funds, expenses] = await Promise.all([getGrievances(), getFunds(), getExpenses()])
  const tabCls = (on: boolean) => cn("px-4 py-2 text-sm font-semibold rounded-full", on ? "bg-brand text-white" : "text-muted-foreground hover:bg-slate-100")

  return (
    <div className="container mx-auto px-4 md:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Admin</h1>
        <div className="flex gap-2">
          <Link href="/admin" className={tabCls(tab === "grievances")}>Grievances ({grievances.length})</Link>
          <Link href="/admin?tab=funds" className={tabCls(tab === "funds")}>Funds</Link>
          <AdminAuth signOutOnly />
        </div>
      </div>
      {tab === "grievances" ? <AdminGrievances items={grievances} /> : <AdminFunds funds={funds} expenses={expenses} />}
    </div>
  )
}
