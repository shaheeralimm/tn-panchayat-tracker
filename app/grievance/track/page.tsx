import { TrackForm } from "@/components/grievance/TrackForm"

export const metadata = { title: "Track a grievance | Pakkana Panchayat" }

export default function TrackPage() {
  return (
    <div className="container mx-auto px-4 md:px-8 py-10 max-w-2xl">
      <h1 className="font-display text-3xl font-bold mb-2">Track your grievance</h1>
      <p className="text-muted-foreground mb-8">Grievances are private. Enter the reference ID you received and your mobile number.</p>
      <TrackForm />
    </div>
  )
}
