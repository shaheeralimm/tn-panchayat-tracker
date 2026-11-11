import Link from "next/link"
import { FilePlus, Search, MessageSquareReply, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { StatCard } from "@/components/shared/StatCard"
import { getExpenses, getFunds, getGrievances } from "@/lib/store"
import { summarise } from "@/lib/funds"
import { inr } from "@/lib/utils"
import { siteConfig } from "@/lib/config"

export const dynamic = "force-dynamic"

const STEPS = [
  { Icon: FilePlus, title: "Raise it", text: "Choose your ward, describe the problem, attach photos or a PDF." },
  { Icon: MessageSquareReply, title: "Panchayat replies", text: "The admin reviews, updates the status and writes back." },
  { Icon: Search, title: "Track it", text: "Use your reference ID and mobile number to see the reply." },
]

export default async function Home() {
  const [gs, funds, expenses] = await Promise.all([getGrievances(), getFunds(), getExpenses()])
  const s = summarise(funds, expenses)
  const resolved = gs.filter((g) => g.status === "resolved").length

  return (
    <div className="flex flex-col w-full">
      <section className="bg-gradient-to-b from-brand-bg to-transparent">
        <div className="container mx-auto px-4 md:px-8 py-16 md:py-24 max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand mb-3">{siteConfig.siteName}</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight">Your ward. Your voice. Public funds, in the open.</h1>
          <p className="mt-5 text-lg text-muted-foreground">
            Raise a grievance from your phone and see what the panchayat receives and spends.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/grievance/new">
              <Button size="lg" className="bg-brand hover:bg-brand-dark text-white">Raise a grievance <ArrowRight /></Button>
            </Link>
            <Link href="/funds"><Button size="lg" variant="outline">See the funds</Button></Link>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-8 py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Funds received" value={inr(s.received)} tone="brand" />
          <StatCard label="Funds spent" value={inr(s.spent)} tone="good" hint={`${s.utilisation}% utilised`} />
          <StatCard label="Grievances" value={String(gs.length)} />
          <StatCard label="Resolved" value={String(resolved)} tone="good" />
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-8 pb-16">
        <h2 className="font-display text-2xl font-bold mb-5">How it works</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {STEPS.map(({ Icon, title, text }) => (
            <Card key={title} className="p-6">
              <span className="inline-flex bg-brand-bg text-brand p-2 rounded-md mb-3"><Icon className="h-5 w-5" /></span>
              <h3 className="font-semibold mb-1">{title}</h3>
              <p className="text-sm text-muted-foreground">{text}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
