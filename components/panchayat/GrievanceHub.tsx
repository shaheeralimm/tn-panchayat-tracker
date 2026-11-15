"use client"
import { GrievanceForm } from "./GrievanceForm"
import { GrievanceTimeline, useTicketLookup } from "./GrievanceTimeline"

/** Form on the left; tracker and public feed (passed in, server-rendered) on the right. */
export function GrievanceHub({ feed }: { feed: React.ReactNode }) {
  const lookup = useTicketLookup()
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start [&>*]:min-w-0">
      <div id="lodge" className="lg:col-span-7 scroll-mt-24">
        <GrievanceForm
          onSubmitted={(ticketId) => {
            lookup.setQuery(ticketId)
            lookup.lookup(ticketId)
            document.getElementById("track")?.scrollIntoView({ behavior: "smooth" })
          }}
        />
      </div>
      <div className="lg:col-span-5 flex flex-col gap-gutter-desktop">
        <GrievanceTimeline lookup={lookup} />
        {feed}
      </div>
    </div>
  )
}
