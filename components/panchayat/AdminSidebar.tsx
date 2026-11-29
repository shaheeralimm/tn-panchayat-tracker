import Link from "next/link"
import { ArrowLeft, Banknote, HardHat, LayoutDashboard, Library, MessageSquareReply } from "lucide-react"
import { siteConfig } from "@/lib/config"
import { Logo } from "./Logo"
import { SignOutButton } from "./AdminSignIn"

const NAV = [
  { href: "/admin", label: "Overview / Summary", short: "Overview", Icon: LayoutDashboard, active: true },
  { href: "/admin#form-fund-receipt", label: "Add Fund Receipt", short: "Receipts", Icon: Banknote },
  { href: "/admin#form-log-expenditure", label: "Log Expenditure & Works", short: "Expenditure", Icon: HardHat },
  { href: "/admin#grievance-resolution-desk", label: "Grievances & Redressal", short: "Grievances", Icon: MessageSquareReply, badge: true },
  { href: "/admin#ledger-records", label: "Ledger Records", short: "Ledger", Icon: Library },
]

export function AdminSidebar({ pending, email }: { pending: number; email: string }) {
  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-full w-72 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex-col justify-between">
      <div className="flex flex-col">
        <div className="h-16 px-space-lg flex items-center gap-space-sm bg-surface-container-low">
          <Logo size={36} />
          <div className="flex flex-col min-w-0">
            <span className="font-display text-title-md text-on-surface truncate leading-tight">{siteConfig.siteName}</span>
            <span className="text-label-sm text-on-surface-variant uppercase tracking-wider">Admin Console</span>
          </div>
        </div>
        <div className="px-space-md py-space-sm">
          <div className="px-space-sm py-space-xs mb-space-xs text-label-sm text-on-surface-variant uppercase tracking-wider">Panchayat Core</div>
          <nav className="flex flex-col gap-1">
            {NAV.map(({ href, label, Icon, active, badge }) => (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={active ? "flex items-center gap-space-sm px-space-md py-2.5 bg-primary-container text-on-primary font-bold rounded-lg shadow-sm" : "flex items-center gap-space-sm px-space-md py-2.5 rounded-lg text-body-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"}>
                <Icon className="size-5" />
                <span className="flex-1">{label}</span>
                {badge && pending > 0 && <span className="px-1.5 py-0.5 rounded-full bg-error-container text-on-error-container text-label-sm">{pending}</span>}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="p-space-md bg-surface-container-low m-space-md rounded-xl flex flex-col gap-space-sm">
        <span className="text-label-sm text-on-surface-variant uppercase tracking-wider">Signed in</span>
        <span className="text-label-md text-on-surface truncate" title={email}>{email}</span>
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="inline-flex items-center gap-1 text-label-sm text-primary font-semibold hover:underline"><ArrowLeft className="size-3" /> Public site</Link>
          <SignOutButton />
        </div>
      </div>
    </aside>
  )
}

/** Same links as the sidebar. The sidebar is desktop-only; this strip is the nav below 1024px. */
export function AdminMobileNav({ pending }: { pending: number }) {
  return (
    <nav aria-label="Admin sections" className="lg:hidden fixed top-16 inset-x-0 z-30 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] overflow-x-auto">
      <div className="flex gap-1 px-margin py-2 w-max">
        {NAV.map(({ href, short, badge }) => (
          <Link key={href} href={href} className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container text-label-md text-on-surface">
            {short}
            {badge && pending > 0 && <span className="px-1.5 py-0.5 rounded-full bg-error-container text-on-error-container text-label-sm">{pending}</span>}
          </Link>
        ))}
      </div>
    </nav>
  )
}
