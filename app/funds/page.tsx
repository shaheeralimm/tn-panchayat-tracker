import { FundsCharts } from "@/components/funds/FundsCharts"
import { StatCard } from "@/components/shared/StatCard"
import { Badge } from "@/components/ui/badge"
import { getExpenses, getFunds } from "@/lib/store"
import { summarise } from "@/lib/funds"
import { fmtDate, inr } from "@/lib/utils"
import { wardName } from "@/lib/wards"

export const dynamic = "force-dynamic"
export const metadata = { title: "Panchayat funds | Pakkana Panchayat" }

const TH = "text-left font-semibold px-3 py-2"
const TD = "px-3 py-2"

export default async function FundsPage() {
  const [funds, expenses] = await Promise.all([getFunds(), getExpenses()])
  const s = summarise(funds, expenses)
  const sorted = <T extends { date: string }>(xs: T[]) => [...xs].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="container mx-auto px-4 md:px-8 py-10 space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold mb-2">Panchayat funds</h1>
        <p className="text-muted-foreground">How much money came in, where it came from, and what it was spent on.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Received" value={inr(s.received)} tone="brand" />
        <StatCard label="Spent" value={inr(s.spent)} tone="good" />
        <StatCard label="Balance" value={inr(s.balance)} tone={s.balance < 0 ? "bad" : undefined} />
        <StatCard label="Utilisation" value={`${s.utilisation}%`} hint="of received funds spent" />
      </div>

      <FundsCharts s={s} />

      <section>
        <h2 className="font-display text-xl font-bold mb-3">Funds received</h2>
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50"><tr><th className={TH}>Date</th><th className={TH}>Source</th><th className={TH}>Scheme</th><th className={TH}>Ward</th><th className={`${TH} text-right`}>Amount</th></tr></thead>
            <tbody>
              {sorted(funds).map((f) => (
                <tr key={f.id} className="border-t"><td className={TD}>{fmtDate(f.date)}</td><td className={TD}>{f.source}</td><td className={TD}>{f.scheme || "-"}</td><td className={TD}>{wardName(f.wardId)}</td><td className={`${TD} text-right font-medium`}>{inr(f.amount)}</td></tr>
              ))}
              {funds.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">Nothing recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold mb-3">Expenses</h2>
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50"><tr><th className={TH}>Date</th><th className={TH}>Work</th><th className={TH}>Ward</th><th className={TH}>Status</th><th className={`${TH} text-right`}>Amount</th></tr></thead>
            <tbody>
              {sorted(expenses).map((e) => (
                <tr key={e.id} className="border-t"><td className={TD}>{fmtDate(e.date)}</td><td className={TD}>{e.work}</td><td className={TD}>{wardName(e.wardId)}</td><td className={TD}><Badge variant="outline" className="capitalize">{e.status}</Badge></td><td className={`${TD} text-right font-medium`}>{inr(e.amount)}</td></tr>
              ))}
              {expenses.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">Nothing recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
