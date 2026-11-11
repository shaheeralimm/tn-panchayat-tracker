import Link from "next/link"
import { Landmark } from "lucide-react"
import { siteConfig } from "@/lib/config"

export function Footer() {
  return (
    <footer className="border-t border-border bg-white mt-auto">
      <div className="container mx-auto px-4 md:px-8 py-10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-6">
          <div className="flex items-center gap-2">
            <Landmark className="h-6 w-6 text-muted-foreground" />
            <span className="font-display font-semibold text-lg">{siteConfig.siteName}</span>
          </div>
          <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="/grievance/new" className="hover:text-foreground">Raise Grievance</Link>
            <Link href="/grievance/track" className="hover:text-foreground">Track</Link>
            <Link href="/funds" className="hover:text-foreground">Funds</Link>
            <Link href="/about" className="hover:text-foreground">About</Link>
            <Link href="/admin" className="hover:text-foreground">Admin</Link>
          </div>
        </div>
        <p className="text-xs text-slate-400 text-center pt-6 border-t border-border/50">
          © {new Date().getFullYear()} {siteConfig.siteName}. A citizen-run transparency initiative, not an official government website.
        </p>
      </div>
    </footer>
  )
}
