import type { Metadata, Viewport } from "next"
import { Inter, Lora } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import AuthProvider from "@/components/auth/AuthProvider"
import { siteConfig } from "@/lib/config"

const inter = Inter({ subsets: ["latin"], variable: "--font-ui", display: "swap" })
const lora = Lora({ subsets: ["latin"], variable: "--font-display", display: "swap" })

export const metadata: Metadata = {
  title: `${siteConfig.siteName} | ${siteConfig.siteTagline}`,
  description: siteConfig.siteDescription,
  openGraph: { title: siteConfig.siteName, description: siteConfig.siteDescription, type: "website" },
}

export const viewport: Viewport = { width: "device-width", initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${lora.variable}`}>
      <body className="antialiased min-h-screen flex flex-col bg-background text-foreground font-ui">
        <AuthProvider>
          <Navbar />
          <main className="flex-grow bg-slate-50/30">{children}</main>
          <Footer />
          <Analytics />
        </AuthProvider>
      </body>
    </html>
  )
}
