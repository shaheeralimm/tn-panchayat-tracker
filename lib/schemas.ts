import { z } from "zod"
import { validMobile, normMobile } from "./grievance.ts"
import { FINANCIAL_YEARS, FUND_SOURCES, GRIEVANCE_CATEGORIES, GRIEVANCE_STATUSES, WORK_CATEGORIES, WORK_STATUSES } from "./types.ts"
import { WARDS } from "./wards.ts"

const money = z.coerce.number("Enter a valid amount.").int("Amount must be a whole number of rupees.").positive("Amount must be more than zero.").max(1e10, "Amount is too large.")
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.")
const ward = z.coerce.number("Select a ward.").int().min(1, "Select a ward.").max(WARDS.length, "Select a ward.")
const financialYear = z.enum(FINANCIAL_YEARS, "Choose a financial year.")
const fundSource = z.enum(FUND_SOURCES, "Choose a fund source.")
const optionalUrl = z.union([z.literal(""), z.url({ protocol: /^https?$/, message: "Enter a full http(s) link." })]).default("")

export const receiptSchema = z.object({
  financialYear,
  fundSource,
  sanctionOrderNo: z.string().trim().min(1, "Enter the sanction order number.").max(60),
  amount: money,
  receivedDate: date,
  remarks: z.string().trim().max(300).default(""),
})

export const expenditureSchema = z
  .object({
    financialYear,
    fundSource,
    projectTitle: z.string().trim().min(3, "Enter the project title.").max(160),
    category: z.enum(WORK_CATEGORIES, "Choose a category."),
    wardNumber: ward,
    contractorName: z.string().trim().min(2, "Enter the contractor name.").max(120),
    allocatedAmount: money,
    spentAmount: z.coerce.number("Enter the amount spent.").int().min(0, "Spent amount cannot be negative.").max(1e10),
    status: z.enum(WORK_STATUSES, "Choose a status."),
    voucherOrPhotoUrl: optionalUrl,
  })
  .refine((e) => e.spentAmount <= e.allocatedAmount, { path: ["spentAmount"], message: "Spent amount cannot exceed the allocated amount." })

export const expenditurePatchSchema = z.object({
  id: z.string().min(1),
  spentAmount: z.coerce.number().int().min(0).max(1e10),
  status: z.enum(WORK_STATUSES),
  voucherOrPhotoUrl: optionalUrl,
})

export const idSchema = z.object({ id: z.string().min(1) })

export const grievanceSchema = z.object({
  citizenName: z.string().trim().min(2, "Enter your name.").max(80, "Name is too long."),
  mobileNumber: z.string().refine(validMobile, "Enter a valid 10-digit mobile number.").transform(normMobile),
  wardNumber: ward,
  category: z.enum(GRIEVANCE_CATEGORIES, "Select a category."),
  subject: z.string().trim().min(5, "Enter a short subject (5+ characters).").max(120, "Subject is too long (120 characters max)."),
  description: z.string().trim().min(10, "Describe the problem in at least 10 characters.").max(600, "Description is too long (600 characters max)."),
})

export const grievanceUpdateSchema = z
  .object({
    id: z.string().min(1),
    status: z.enum(GRIEVANCE_STATUSES),
    adminReply: z.string().trim().max(2000, "Reply is too long (2000 characters max).").default(""),
  })
  .refine((g) => g.status !== "RESOLVED" || g.adminReply.length > 0, { path: ["adminReply"], message: "Write an official reply before marking this resolved." })

export const trackSchema = z.object({ query: z.string().trim().min(3, "Enter a ticket ID or mobile number.").max(40) })

/** First human-readable message from a failed parse. */
export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Invalid input."
