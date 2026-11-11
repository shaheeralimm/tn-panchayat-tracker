export const siteConfig = {
  siteName: process.env.NEXT_PUBLIC_SITE_NAME ?? "Pakkana Panchayat",
  siteTagline: "Grievances & Funds Tracker",
  siteDescription:
    "Raise a grievance with your ward and see how Pakkana panchayat funds are received and spent.",
  contact: process.env.NEXT_PUBLIC_CONTACT ?? "",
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
