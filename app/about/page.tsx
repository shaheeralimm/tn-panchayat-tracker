import { siteConfig } from "@/lib/config"

export const metadata = { title: "About | Pakkana Panchayat" }

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 md:px-8 py-10 max-w-2xl space-y-5">
      <h1 className="font-display text-3xl font-bold">About</h1>
      <p>
        This site helps the people of Pakkana panchayat raise problems with their ward and see how panchayat funds are received and spent.
      </p>
      <h2 className="font-display text-xl font-bold pt-2">How grievances work</h2>
      <ul className="list-disc pl-5 space-y-1 text-slate-700">
        <li>Submit a grievance with your ward, mobile number and optional photos or PDFs.</li>
        <li>You get a reference ID. Grievances are private and are not listed publicly.</li>
        <li>The panchayat admin reviews it, updates the status and writes a reply.</li>
        <li>Use the reference ID and your mobile number on the Track page to read the reply.</li>
      </ul>
      <h2 className="font-display text-xl font-bold pt-2">About the funds data</h2>
      <p className="text-slate-700">
        Fund entries are added by the panchayat admin from official records. This is an independent transparency initiative and is not an official government website.
      </p>
      {siteConfig.contact && <p className="text-slate-700">Contact: {siteConfig.contact}</p>}
    </div>
  )
}
