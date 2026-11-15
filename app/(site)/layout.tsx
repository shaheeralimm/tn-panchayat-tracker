import { Suspense } from "react"
import { Navbar } from "@/components/panchayat/Navbar"
import { Footer } from "@/components/panchayat/Footer"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Navbar reads the ?fy= search param, which needs a Suspense boundary. */}
      <Suspense fallback={<div className="h-20" />}>
        <Navbar />
      </Suspense>
      <main className="flex-grow w-full pt-20">{children}</main>
      <Footer />
    </>
  )
}
