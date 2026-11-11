"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Landmark, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/lib/config"

const LINKS = [
  { href: "/funds", label: "Funds" },
  { href: "/wards", label: "Wards" },
  { href: "/grievance/track", label: "Track" },
  { href: "/about", label: "About" },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled || open ? "bg-white/80 backdrop-blur-md border-b border-border shadow-sm" : "bg-transparent border-transparent"
      }`}
    >
      <div className="container mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group" onClick={() => setOpen(false)}>
          <div className="bg-brand text-white p-1.5 rounded-md group-hover:bg-brand-dark transition-colors">
            <Landmark className="h-5 w-5" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight">{siteConfig.siteName}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-foreground transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/grievance/new">
            <Button className="bg-brand hover:bg-brand-dark text-white rounded-full px-5 shadow-sm">Raise Grievance</Button>
          </Link>
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 -mr-1.5 text-slate-600 hover:text-slate-900"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-white border-b border-border shadow-lg absolute top-16 left-0 w-full">
          <div className="px-6 py-4 flex flex-col text-base font-semibold text-slate-700">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 border-b border-slate-100 hover:text-brand">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
