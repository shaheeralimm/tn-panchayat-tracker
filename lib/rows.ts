import type { Expenditure, FundReceipt, Grievance, GrievanceStatus, WorkStatus } from "./types.ts"

const num = (v: number | string) => Number(v)
const day = (v: string) => String(v).slice(0, 10)

export type ReceiptRow = {
  id: string
  financial_year: string
  fund_source: string
  sanction_order_no: string
  amount: number | string
  received_date: string
  remarks: string
}

export type ExpenditureRow = {
  id: string
  financial_year: string
  fund_source: string
  project_title: string
  category: string
  ward_number: number | string
  contractor_name: string
  allocated_amount: number | string
  spent_amount: number | string
  status: WorkStatus
  voucher_or_photo_url: string
  created_at: string
}

export type GrievanceRow = {
  id: string
  ticket_id: string
  citizen_name: string
  mobile_number: string
  ward_number: number | string
  category: string
  subject: string
  description: string
  photo_url: string
  status: GrievanceStatus
  admin_reply: string | null
  created_at: string
  updated_at: string
}

export const receiptToRow = (r: FundReceipt): ReceiptRow => ({
  id: r.id,
  financial_year: r.financialYear,
  fund_source: r.fundSource,
  sanction_order_no: r.sanctionOrderNo,
  amount: r.amount,
  received_date: r.receivedDate,
  remarks: r.remarks,
})

export const receiptFromRow = (r: ReceiptRow): FundReceipt => ({
  id: r.id,
  financialYear: r.financial_year as FundReceipt["financialYear"],
  fundSource: r.fund_source as FundReceipt["fundSource"],
  sanctionOrderNo: r.sanction_order_no,
  amount: num(r.amount),
  receivedDate: day(r.received_date),
  remarks: r.remarks ?? "",
})

export const expenditureToRow = (e: Expenditure): ExpenditureRow => ({
  id: e.id,
  financial_year: e.financialYear,
  fund_source: e.fundSource,
  project_title: e.projectTitle,
  category: e.category,
  ward_number: e.wardNumber,
  contractor_name: e.contractorName,
  allocated_amount: e.allocatedAmount,
  spent_amount: e.spentAmount,
  status: e.status,
  voucher_or_photo_url: e.voucherOrPhotoUrl,
  created_at: e.createdAt,
})

export const expenditureFromRow = (e: ExpenditureRow): Expenditure => ({
  id: e.id,
  financialYear: e.financial_year as Expenditure["financialYear"],
  fundSource: e.fund_source as Expenditure["fundSource"],
  projectTitle: e.project_title,
  category: e.category as Expenditure["category"],
  wardNumber: num(e.ward_number),
  contractorName: e.contractor_name,
  allocatedAmount: num(e.allocated_amount),
  spentAmount: num(e.spent_amount),
  status: e.status,
  voucherOrPhotoUrl: e.voucher_or_photo_url ?? "",
  createdAt: e.created_at,
})

export const grievanceToRow = (g: Grievance): GrievanceRow => ({
  id: g.id,
  ticket_id: g.ticketId,
  citizen_name: g.citizenName,
  mobile_number: g.mobileNumber,
  ward_number: g.wardNumber,
  category: g.category,
  subject: g.subject,
  description: g.description,
  photo_url: g.photoUrl,
  status: g.status,
  admin_reply: g.adminReply,
  created_at: g.createdAt,
  updated_at: g.updatedAt,
})

export const grievanceFromRow = (g: GrievanceRow): Grievance => ({
  id: g.id,
  ticketId: g.ticket_id,
  citizenName: g.citizen_name,
  mobileNumber: g.mobile_number,
  wardNumber: num(g.ward_number),
  category: g.category,
  subject: g.subject,
  description: g.description,
  photoUrl: g.photo_url ?? "",
  status: g.status,
  adminReply: g.admin_reply,
  createdAt: g.created_at,
  updatedAt: g.updated_at,
})
