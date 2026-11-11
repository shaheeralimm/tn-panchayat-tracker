export type Ward = { id: string; number: number; name: string }

export const GRIEVANCE_STATUSES = ["received", "in-progress", "resolved", "rejected"] as const
export type GrievanceStatus = (typeof GRIEVANCE_STATUSES)[number]

export const CATEGORIES = [
  "Water supply",
  "Roads & streets",
  "Street lights",
  "Drainage & sanitation",
  "Waste & cleanliness",
  "Electricity",
  "Health",
  "Education",
  "Housing & schemes",
  "Other",
] as const

export type Attachment = { url: string; name: string; type: string; size: number }

export type Grievance = {
  id: string // reference ID shown to the citizen, e.g. PKN-7K3M9Q
  name: string
  mobile: string // never sent to public pages
  wardId: string
  category: string
  description: string
  attachments: Attachment[]
  status: GrievanceStatus
  reply: string
  createdAt: string
  updatedAt: string
}

/** What a citizen sees when tracking (no mobile). */
export type PublicGrievance = Omit<Grievance, "mobile">

export const FUND_SOURCES = ["Central Government", "State Government", "Finance Commission", "Own Revenue", "Other"] as const

export type FundReceived = {
  id: string
  date: string // YYYY-MM-DD
  source: string
  scheme: string
  amount: number
  wardId: string | null // null = whole panchayat
  note: string
}

export type Expense = {
  id: string
  date: string
  work: string
  amount: number
  wardId: string | null
  status: "planned" | "ongoing" | "completed"
  note: string
}
