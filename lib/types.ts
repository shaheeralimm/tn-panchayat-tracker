export const FINANCIAL_YEARS = ["2025-26", "2026-27"] as const
export type FinancialYear = (typeof FINANCIAL_YEARS)[number]

export const FUND_SOURCES = [
  "15th Finance Commission",
  "MGNREGA",
  "State Finance Grant",
  "Swachh Bharat",
  "Own Tax Revenue",
] as const
export type FundSource = (typeof FUND_SOURCES)[number]

export const WORK_CATEGORIES = ["Roads & Drainage", "Streetlights", "Drinking Water", "Sanitation", "School/Anganwadi"] as const
export type WorkCategory = (typeof WORK_CATEGORIES)[number]

export const WORK_STATUSES = ["IN_PROGRESS", "COMPLETED"] as const
export type WorkStatus = (typeof WORK_STATUSES)[number]

export const GRIEVANCE_STATUSES = ["SUBMITTED", "VERIFIED", "IN_PROGRESS", "RESOLVED"] as const
export type GrievanceStatus = (typeof GRIEVANCE_STATUSES)[number]

export const GRIEVANCE_CATEGORIES = [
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

export type FundReceipt = {
  id: string
  financialYear: FinancialYear
  fundSource: FundSource
  sanctionOrderNo: string
  amount: number
  receivedDate: string // YYYY-MM-DD
  remarks: string
}

export type Expenditure = {
  id: string
  financialYear: FinancialYear
  fundSource: FundSource
  projectTitle: string
  category: WorkCategory
  wardNumber: number
  contractorName: string
  allocatedAmount: number
  spentAmount: number
  status: WorkStatus
  voucherOrPhotoUrl: string // "" when none
  createdAt: string
}

export type Grievance = {
  id: string
  ticketId: string // GRV-2026-001
  citizenName: string
  mobileNumber: string // admin only; never sent to public pages
  wardNumber: number
  category: string
  description: string
  photoUrl: string // "" when none
  status: GrievanceStatus
  adminReply: string | null
  updatedAt: string
  createdAt: string
}

/** What the public tracker shows: no name, mobile, description or photo. */
export type TrackedTicket = Pick<Grievance, "ticketId" | "category" | "wardNumber" | "status" | "adminReply" | "createdAt" | "updatedAt">

/** What the public "resolved" feed shows: no name or mobile. */
export type ResolvedTicket = TrackedTicket & Pick<Grievance, "description">
