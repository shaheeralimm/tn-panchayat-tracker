"use client"
import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ChevronDown, Landmark, Lock, Menu, X } from "lucide-react"
import { siteConfig } from "@/lib/config"
import { fyLabel, resolveFy } from "@/lib/fy"
import { FINANCIAL_YEARS } from "@/lib/types"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/", label: "Funds & Expenditure" },
  { href: "/grievances", label: "Submit / Track Grievance" },
  { href: "/#ledger", label: "Public Works Ledger" },
]

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const params = useSearchParams()
  const [open, setOpen] = useState(false)
  const fy = resolveFy(params.get("fy"))

  const fySwitcher = (
    <div className="relative">
      <select
        aria-label="Financial year"
        value={fy}
        onChange={(e) => router.replace(`/?fy=${e.target.value}`, { scroll: false })}
        className="appearance-none bg-surface-container-low text-on-surface text-label-sm rounded-lg pl-3 pr-8 py-2 border border-outline-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      >
        {FINANCIAL_YEARS.map((y) => (
          <option key={y} value={y}>{fyLabel(y)}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-2.5 size-4 text-on-surface-variant pointer-events-none" />
    </div>
  )

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 max-w-[1440px] mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex items-center justify-between gap-space-md">
        <Link href="/" className="flex items-center gap-space-sm min-w-0" onClick={() => setOpen(false)}>
          <span className="p-space-sm bg-primary-container text-on-primary rounded-lg shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]">
            <Landmark className="size-5" />
          </span>
          <span className="flex flex-col min-w-0">
            <span className="flex items-center gap-space-sm">
              <span className="font-display text-title-md text-primary tracking-tight truncate">Gram Panchayat Transparency Portal</span>
              <span className="hidden xl:inline-flex items-center gap-space-xs px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm border border-secondary-fixed-dim">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                Live Audit Mode
              </span>
            </span>
            <span className="text-label-sm text-on-surface-variant truncate">{siteConfig.siteName}</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-space-xs px-space-xs py-1 rounded-xl bg-surface-container-low">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "px-space-md py-1.5 rounded-lg text-label-md transition-colors",
                pathname === l.href ? "bg-primary-container text-on-primary font-bold shadow-sm" : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-space-sm">
          {pathname === "/" && <div className="hidden sm:block">{fySwitcher}</div>}
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-high transition-colors text-label-sm shadow-[0_1px_2px_-1px_rgba(15,23,42,0.04)]"
          >
            <Lock className="size-3.5 text-primary" />
            Admin
          </Link>
          <button type="button" onClick={() => setOpen(!open)} className="lg:hidden p-2 -mr-2 text-on-surface-variant" aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-surface border-t border-outline-variant/60 px-margin py-space-sm flex flex-col">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-label-lg text-on-surface border-b border-outline-variant/40">
              {l.label}
            </Link>
          ))}
          {pathname === "/" && <div className="sm:hidden py-3">{fySwitcher}</div>}
        </div>
      )}
    </header>
  )
}
