import Link from "next/link"
import { Camera, Eye, Search } from "lucide-react"

export function OversightBanner() {
  return (
    <section aria-label="Public oversight and citizen grievance redressal" className="bg-primary text-on-primary rounded-xl p-space-lg shadow-md relative overflow-hidden">
      <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-primary-container/40 pointer-events-none" />
      <div className="absolute right-36 -top-12 w-48 h-48 rounded-full bg-surface-tint/20 pointer-events-none" />
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
        <div className="flex items-start gap-space-md max-w-2xl">
          <span className="w-12 h-12 rounded-xl bg-surface-container-lowest/10 backdrop-blur-md flex items-center justify-center shrink-0">
            <Eye className="size-6 text-secondary-container" />
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-label-sm uppercase tracking-wider text-secondary-container font-bold">Public Oversight &amp; Social Accountability</span>
            <h3 className="font-display text-headline-md text-on-primary">Spot an irregularity or delayed public work in your ward?</h3>
            <p className="text-body-md text-primary-fixed leading-relaxed">
              Every citizen can verify work quality. Submit a grievance with a photo and follow it with a ticket ID until the panchayat replies.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-space-sm shrink-0">
          <Link href="/grievances" className="inline-flex items-center justify-center gap-2 px-space-lg py-3 rounded-lg bg-secondary text-on-secondary text-label-lg font-bold shadow-sm hover:bg-secondary/90 transition-all">
            <Camera className="size-4" /> Lodge Photo Grievance
          </Link>
          <Link href="/grievances#track" className="inline-flex items-center justify-center gap-2 px-space-md py-3 rounded-lg bg-surface-container-lowest/15 backdrop-blur-md text-on-primary text-label-lg hover:bg-surface-container-lowest/25 transition-all">
            <Search className="size-4" /> Track via Ticket ID
          </Link>
        </div>
      </div>
    </section>
  )
}
