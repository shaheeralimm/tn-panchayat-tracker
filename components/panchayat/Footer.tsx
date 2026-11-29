import Link from "next/link"
import { Phone, ShieldCheck } from "lucide-react"
import { siteConfig } from "@/lib/config"
import { Logo } from "./Logo"

export function Footer() {
  return (
    <footer className="w-full bg-surface-container-low border-t border-outline-variant mt-space-xl no-print">
      <div className="max-w-[1440px] mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop py-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-lg mb-space-lg">
          <div className="flex flex-col gap-space-xs">
            <div className="flex items-center gap-2">
              <Logo size={32} />
              <span className="font-display text-title-md text-primary">{siteConfig.siteName}</span>
            </div>
            <p className="text-body-sm text-on-surface-variant leading-relaxed">
              A citizen transparency portal for panchayat funds, public works and grievances. It is an independent initiative and not an official government website.
            </p>
          </div>
          <div className="flex flex-col gap-space-xs">
            <span className="text-label-sm text-outline uppercase tracking-wider">Disclosure</span>
            <p className="text-body-sm text-on-surface-variant">
              Fund receipts, expenditure and contractor details are entered by the panchayat admin from official records and published here for public scrutiny.
            </p>
          </div>
          <div className="flex flex-col gap-space-xs">
            <span className="text-label-sm text-outline uppercase tracking-wider">Public Grievance Helpdesk</span>
            <div className="flex items-center gap-2 text-on-surface font-display text-title-md">
              <Phone className="size-4 text-secondary shrink-0" />
              <a href={`tel:${siteConfig.contact.replace(/[^\d+]/g, "")}`} className="hover:text-primary transition-colors">
                {siteConfig.contact}
              </a>
            </div>
            <p className="text-body-sm text-on-surface-variant">
              <Link href="/grievances" className="text-primary font-semibold hover:underline">Raise or track a grievance</Link> online. You get a ticket ID to follow every update.
            </p>
          </div>
          <div className="flex flex-col gap-space-xs">
            <span className="text-label-sm text-outline uppercase tracking-wider">Ledger Integrity</span>
            <div className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded bg-surface-container text-on-surface text-label-sm border border-outline-variant">
              <ShieldCheck className="size-3.5 text-secondary" />
              Admin-verified records only
            </div>
            <p className="text-body-sm text-on-surface-variant mt-1">Only signed-in panchayat officials can add or change financial records.</p>
          </div>
        </div>
        <div className="pt-space-md border-t border-outline-variant/60 flex flex-col sm:flex-row items-center justify-between gap-space-sm text-label-sm text-on-surface-variant">
          <span>© {new Date().getFullYear()} {siteConfig.siteName}. Public digital good.</span>
          <div className="flex items-center gap-space-md">
            <Link href="/grievances" className="hover:text-primary transition-colors">Grievances</Link>
            <Link href="/admin" className="hover:text-primary transition-colors">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
