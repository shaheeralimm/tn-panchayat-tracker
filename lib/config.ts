const DEFAULT_HELPDESK = "+91 9487027437"

/** Public helpdesk phone. Override with NEXT_PUBLIC_CONTACT in Vercel. An email or blank value keeps the default. */
function helpdeskContact() {
  const raw = (process.env.NEXT_PUBLIC_CONTACT ?? "").trim()
  return raw && !raw.includes("@") && /\d/.test(raw) ? raw : DEFAULT_HELPDESK
}

export const siteConfig = {
  siteName: process.env.NEXT_PUBLIC_SITE_NAME ?? "Pakkana Panchayat",
  siteTagline: "Grievances & Funds Tracker",
  siteDescription:
    "Raise a grievance with your ward and see how Pakkana panchayat funds are received and spent.",
  contact: helpdeskContact(),
} as const

/** Server-only. Empty ADMIN_EMAILS means nobody is admin (fails closed). */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return admins.includes(email.toLowerCase())
}
