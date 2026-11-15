import type { Metadata, Viewport } from "next"
import { Suspense } from "react"
import { Inter, Plus_Jakarta_Sans } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Navbar } from "@/components/panchayat/Navbar"
import { Footer } from "@/components/panchayat/Footer"
import AuthProvider from "@/components/panchayat/AuthProvider"
import { siteConfig } from "@/lib/config"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-jakarta", display: "swap" })

export const metadata: Metadata = {
  title: `${siteConfig.siteName} | ${siteConfig.siteTagline}`,
  description: siteConfig.siteDescription,
  openGraph: { title: siteConfig.siteName, description: siteConfig.siteDescription, type: "website" },
}
export const viewport: Viewport = { width: "device-width", initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          {/* Navbar reads the ?fy= search param, which needs a Suspense boundary. */}
          <Suspense fallback={<div className="h-20" />}>
            <Navbar />
          </Suspense>
          <main className="flex-grow w-full pt-20">{children}</main>
          <Footer />
          <Analytics />
        </AuthProvider>
      </body>
    </html>
  )
}
