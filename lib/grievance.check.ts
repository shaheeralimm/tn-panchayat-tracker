import assert from "node:assert/strict"
import { formatTicket, normMobile, normTicket, TICKET_RE, validMobile, validatePhoto } from "./grievance.ts"
import { fyOfDate, resolveFy } from "./fy.ts"
import { grievanceSchema, expenditureSchema, grievanceUpdateSchema } from "./schemas.ts"
import { buildDashboard } from "./dashboard.ts"
import { expenditureFromRow, expenditureToRow, grievanceFromRow, grievanceToRow, receiptFromRow, receiptToRow } from "./rows.ts"
import { seedExpenditures, seedGrievances, seedReceipts } from "./seed.ts"

assert.equal(formatTicket(2026, 1), "GRV-2026-001")
assert.equal(formatTicket(2026, 1234), "GRV-2026-1234")
assert.ok(TICKET_RE.test(normTicket(" grv-2026-007 ")))
assert.ok(!TICKET_RE.test("PKN-ABC123"))
assert.equal(normMobile("+91 98765-43210"), "9876543210")
assert.ok(validMobile("09876543210"))
assert.ok(!validMobile("12345"))
assert.ok(!validMobile("5876543210"))
assert.equal(validatePhoto(null), null)
assert.ok(validatePhoto({ type: "application/pdf", size: 10 }))
assert.ok(validatePhoto({ type: "image/png", size: 5 * 1024 * 1024 }))

assert.equal(fyOfDate("2026-03-31"), "2025-26")
assert.equal(fyOfDate("2026-04-01"), "2026-27")
assert.equal(resolveFy("2025-26"), "2025-26")
assert.ok(["2025-26", "2026-27"].includes(resolveFy("bogus")))

const ok = { citizenName: "Ravi", mobileNumber: "98765 43210", wardNumber: "3", category: "Jal Jeevan Water", subject: "No water supply", description: "No water for a week." }
assert.equal(grievanceSchema.parse(ok).mobileNumber, "9876543210")
assert.ok(!grievanceSchema.safeParse({ ...ok, wardNumber: "99" }).success)
assert.ok(!grievanceSchema.safeParse({ ...ok, description: "short" }).success)

const work = { financialYear: "2026-27", fundSource: "MGNREGA", projectTitle: "Road", category: "Roads & Drainage", wardNumber: "2", contractorName: "ABC", allocatedAmount: "1000", spentAmount: "500", status: "IN_PROGRESS" }
assert.ok(expenditureSchema.safeParse(work).success)
assert.ok(!expenditureSchema.safeParse({ ...work, spentAmount: "2000" }).success)
assert.ok(!expenditureSchema.safeParse({ ...work, voucherOrPhotoUrl: "javascript:alert(1)" }).success)
assert.ok(!grievanceUpdateSchema.safeParse({ id: "x", status: "RESOLVED", adminReply: "" }).success)

const receipt = seedReceipts()[0]
const receiptRow = receiptToRow(receipt)
assert.deepEqual(receiptFromRow(receiptRow), receipt)
assert.equal(receiptFromRow({ ...receiptRow, amount: "5200000" }).amount, 5200000)
const workRow = seedExpenditures()[0]
assert.deepEqual(expenditureFromRow(expenditureToRow(workRow)), workRow)
const grievanceRow = seedGrievances()[0]
assert.deepEqual(grievanceFromRow(grievanceToRow(grievanceRow)), grievanceRow)

const d = buildDashboard("2026-27", seedReceipts(), seedExpenditures(), seedGrievances())
assert.equal(d.received, 14500000) // matches the Stitch mock: ₹1,45,00,000
assert.equal(d.utilized, d.sources.reduce((n, s) => n + s.spent, 0))
assert.equal(d.utilized, d.categories.reduce((n, c) => n + c.spent, 0))
assert.equal(d.balance, d.received - d.utilized)
assert.notEqual(d.received, buildDashboard("2025-26", seedReceipts(), seedExpenditures(), seedGrievances()).received)
console.log("checks passed")
