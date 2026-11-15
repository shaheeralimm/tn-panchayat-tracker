"use client"
import { GrievanceForm } from "./GrievanceForm"
import { GrievanceTimeline, useTicketLookup } from "./GrievanceTimeline"

/** Form and tracker side by side; submitting a grievance can jump straight into tracking it. */
export function GrievanceHub() {
  const lookup = useTicketLookup()
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start [&>*]:min-w-0">
      <div className="lg:col-span-7">
        <GrievanceForm
          onSubmitted={(ticketId) => {
            lookup.setQuery(ticketId)
            lookup.lookup(ticketId)
            document.getElementById("track")?.scrollIntoView({ behavior: "smooth" })
          }}
        />
      </div>
      <div className="lg:col-span-5">
        <GrievanceTimeline lookup={lookup} />
      </div>
    </div>
  )
}
