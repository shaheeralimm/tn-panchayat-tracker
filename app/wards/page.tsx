import Link from "next/link"
import { MapPin } from "lucide-react"
import { Card } from "@/components/ui/card"
import { getExpenses, getFunds, getGrievances } from "@/lib/store"
import { WARDS } from "@/lib/wards"
import { inr } from "@/lib/utils"

export const dynamic = "force-dynamic"
export const metadata = { title: "Wards | Pakkana Panchayat" }

export default async function WardsPage() {
  const [gs, funds, expenses] = await Promise.all([getGrievances(), getFunds(), getExpenses()])
  const sum = (xs: { amount: number; wardId: string | null }[], id: string) => xs.filter((x) => x.wardId === id).reduce((n, x) => n + x.amount, 0)

  return (
    <div className="container mx-auto px-4 md:px-8 py-10">
      <h1 className="font-display text-3xl font-bold mb-2">Wards</h1>
      <p className="text-muted-foreground mb-8">Pakkana panchayat has {WARDS.length} wards. Counts show grievances and ward-specific funds.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {WARDS.map((w) => {
          const mine = gs.filter((g) => g.wardId === w.id)
          const resolved = mine.filter((g) => g.status === "resolved").length
          return (
            <Card key={w.id} className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="bg-brand-bg text-brand p-1.5 rounded-md"><MapPin className="h-4 w-4" /></span>
                <div>
                  <p className="text-xs text-muted-foreground">Ward {w.number}</p>
                  <p className="font-semibold leading-tight">{w.name}</p>
                </div>
              </div>
              <dl className="text-sm space-y-1">
                <div className="flex justify-between"><dt className="text-muted-foreground">Grievances</dt><dd>{mine.length} ({resolved} resolved)</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Funds</dt><dd>{inr(sum(funds, w.id))}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Spent</dt><dd>{inr(sum(expenses, w.id))}</dd></div>
              </dl>
              <Link href="/grievance/new" className="text-sm text-brand hover:underline">Raise a grievance</Link>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
