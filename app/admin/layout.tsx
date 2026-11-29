import { AdminMobileNav, AdminSidebar } from "@/components/panchayat/AdminSidebar"
import { Logo } from "@/components/panchayat/Logo"
import { currentSession, isAdminSession } from "@/lib/auth"
import { siteConfig } from "@/lib/config"
import { fyLabel, resolveFy } from "@/lib/fy"
import { getGrievances } from "@/lib/store"

export const dynamic = "force-dynamic"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Signed-out visitors get the bare sign-in card from the page, without the console chrome.
  if (!(await isAdminSession())) return <main className="flex-grow">{children}</main>
  const session = await currentSession()
  const email = session?.user?.email ?? ""
  const pending = (await getGrievances()).filter((g) => g.status === "SUBMITTED").length
  return (
    <div className="lg:pl-72 flex-grow flex flex-col">
      <AdminSidebar pending={pending} email={email} />
      <AdminMobileNav pending={pending} />
      <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 px-margin lg:px-gutter-desktop flex items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-md min-w-0">
          <span className="lg:hidden"><Logo size={32} /></span>
          <div className="flex flex-col min-w-0">
            <span className="font-display text-title-md text-on-surface truncate">{siteConfig.siteName}</span>
            <span className="text-body-sm text-on-surface-variant truncate">Administrative Operations</span>
          </div>
          <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-label-sm text-on-surface">{fyLabel(resolveFy(null))}</span>
        </div>
        <div className="flex items-center gap-space-sm min-w-0">
          <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-label-md shrink-0 uppercase">{email[0] ?? "A"}</span>
          <span className="hidden sm:block text-label-md text-on-surface truncate max-w-48">{email}</span>
        </div>
      </header>
      <main className="w-full pt-28 lg:pt-16 px-margin md:px-margin-tablet lg:px-gutter-desktop flex-grow">{children}</main>
    </div>
  )
}
