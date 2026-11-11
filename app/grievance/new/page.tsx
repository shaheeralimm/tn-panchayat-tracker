import { GrievanceForm } from "@/components/grievance/GrievanceForm"

export const metadata = { title: "Raise a grievance | Pakkana Panchayat" }

export default function NewGrievancePage() {
  return (
    <div className="container mx-auto px-4 md:px-8 py-10 max-w-2xl">
      <h1 className="font-display text-3xl font-bold mb-2">Raise a grievance</h1>
      <p className="text-muted-foreground mb-8">Pick your ward and tell us the problem. The panchayat office will review it and reply here.</p>
      <GrievanceForm />
    </div>
  )
}
