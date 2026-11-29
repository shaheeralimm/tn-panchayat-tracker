import type { Expenditure, FundReceipt, Grievance } from "./types.ts"

// Sample data so a fresh in-memory store is not empty. Loaded into Supabase only when
// SEED_SAMPLE_DATA=true and fund_receipts is empty (see lib/store.ts).

export const seedReceipts = (): FundReceipt[] => [
  { id: "r1", financialYear: "2026-27", fundSource: "15th Finance Commission", sanctionOrderNo: "MoPR/15FC/2026/PKN-01", amount: 5200000, receivedDate: "2026-04-18", remarks: "First instalment, tied and untied" },
  { id: "r2", financialYear: "2026-27", fundSource: "MGNREGA", sanctionOrderNo: "NREGA/TN/2026/PKN-07", amount: 3800000, receivedDate: "2026-05-06", remarks: "Labour and material component" },
  { id: "r3", financialYear: "2026-27", fundSource: "State Finance Grant", sanctionOrderNo: "SFC-BL-2026-09", amount: 2400000, receivedDate: "2026-06-12", remarks: "" },
  { id: "r4", financialYear: "2026-27", fundSource: "Swachh Bharat", sanctionOrderNo: "SBM-G/2026/CL-22", amount: 1800000, receivedDate: "2026-07-02", remarks: "Solid and liquid waste management" },
  { id: "r5", financialYear: "2026-27", fundSource: "Own Tax Revenue", sanctionOrderNo: "GP-OWN/2026/Q1-Q2", amount: 1300000, receivedDate: "2026-09-30", remarks: "House, market and water tax collected" },
  { id: "r6", financialYear: "2025-26", fundSource: "15th Finance Commission", sanctionOrderNo: "MoPR/15FC/2025/PKN-02", amount: 4600000, receivedDate: "2025-05-20", remarks: "" },
  { id: "r7", financialYear: "2025-26", fundSource: "MGNREGA", sanctionOrderNo: "NREGA/TN/2025/PKN-03", amount: 3300000, receivedDate: "2025-06-10", remarks: "" },
  { id: "r8", financialYear: "2025-26", fundSource: "State Finance Grant", sanctionOrderNo: "SFC-BL-2025-04", amount: 2100000, receivedDate: "2025-08-22", remarks: "" },
  { id: "r9", financialYear: "2025-26", fundSource: "Own Tax Revenue", sanctionOrderNo: "GP-OWN/2025/FY", amount: 1150000, receivedDate: "2026-03-15", remarks: "" },
]

type E = Omit<Expenditure, "id" | "createdAt" | "voucherOrPhotoUrl"> & { n: number }
const works: E[] = [
  { n: 1, financialYear: "2026-27", fundSource: "15th Finance Commission", projectTitle: "CC road laying and covered stormwater drain", category: "Roads & Drainage", wardNumber: 3, contractorName: "Sri Balaji Infrastructure Ltd.", allocatedAmount: 1450000, spentAmount: 1450000, status: "COMPLETED" },
  { n: 2, financialYear: "2026-27", fundSource: "State Finance Grant", projectTitle: "Overhead water tank (50,000 L) and chlorination unit", category: "Drinking Water", wardNumber: 1, contractorName: "Ganga Civic Works & Suppliers", allocatedAmount: 1820000, spentAmount: 1200000, status: "IN_PROGRESS" },
  { n: 3, financialYear: "2026-27", fundSource: "Own Tax Revenue", projectTitle: "Solar high-mast streetlights (18 units)", category: "Streetlights", wardNumber: 4, contractorName: "Rural Solar Tech Solutions", allocatedAmount: 680000, spentAmount: 680000, status: "COMPLETED" },
  { n: 4, financialYear: "2026-27", fundSource: "Swachh Bharat", projectTitle: "Waste segregation shed and vermicomposting pit", category: "Sanitation", wardNumber: 8, contractorName: "Gram Swachhta Mahila SHG", allocatedAmount: 940000, spentAmount: 940000, status: "COMPLETED" },
  { n: 5, financialYear: "2026-27", fundSource: "15th Finance Commission", projectTitle: "Anganwadi child-friendly toilet and handwashing unit", category: "School/Anganwadi", wardNumber: 5, contractorName: "Panchayat Direct Labor Society", allocatedAmount: 340000, spentAmount: 180000, status: "IN_PROGRESS" },
  { n: 6, financialYear: "2026-27", fundSource: "MGNREGA", projectTitle: "Village link road earthwork and culverts", category: "Roads & Drainage", wardNumber: 6, contractorName: "Panchayat Direct Labor Society", allocatedAmount: 1250000, spentAmount: 1020000, status: "IN_PROGRESS" },
  { n: 7, financialYear: "2026-27", fundSource: "MGNREGA", projectTitle: "Open drain desilting and repair", category: "Roads & Drainage", wardNumber: 2, contractorName: "Kariyasolai Labour Cooperative", allocatedAmount: 560000, spentAmount: 560000, status: "COMPLETED" },
  { n: 8, financialYear: "2026-27", fundSource: "State Finance Grant", projectTitle: "Solar borewell and public tap stand", category: "Drinking Water", wardNumber: 7, contractorName: "Aqua Rural Engineers", allocatedAmount: 760000, spentAmount: 760000, status: "COMPLETED" },
  { n: 9, financialYear: "2025-26", fundSource: "15th Finance Commission", projectTitle: "Panchayat office roof repair and ramp", category: "School/Anganwadi", wardNumber: 3, contractorName: "Sri Balaji Infrastructure Ltd.", allocatedAmount: 820000, spentAmount: 820000, status: "COMPLETED" },
  { n: 10, financialYear: "2025-26", fundSource: "MGNREGA", projectTitle: "Farm pond and bund strengthening", category: "Drinking Water", wardNumber: 4, contractorName: "Pazhaiyur Labour Cooperative", allocatedAmount: 970000, spentAmount: 970000, status: "COMPLETED" },
  { n: 11, financialYear: "2025-26", fundSource: "Own Tax Revenue", projectTitle: "LED street light replacement", category: "Streetlights", wardNumber: 5, contractorName: "Rural Solar Tech Solutions", allocatedAmount: 410000, spentAmount: 410000, status: "COMPLETED" },
  { n: 12, financialYear: "2025-26", fundSource: "State Finance Grant", projectTitle: "Stormwater drain, school street", category: "Roads & Drainage", wardNumber: 8, contractorName: "Sri Balaji Infrastructure Ltd.", allocatedAmount: 1300000, spentAmount: 1150000, status: "IN_PROGRESS" },
]

export const seedExpenditures = (): Expenditure[] =>
  works.map(({ n, ...w }) => ({
    ...w,
    id: `e${n}`,
    voucherOrPhotoUrl: "",
    createdAt: new Date(Date.UTC(w.financialYear === "2026-27" ? 2026 : 2025, w.financialYear === "2026-27" ? 3 + Math.min(n, 7) : 5 + (n % 6), 10)).toISOString(),
  }))

const g = (n: number, y: number, mo: number, d: number, o: Partial<Grievance> & Pick<Grievance, "citizenName" | "wardNumber" | "category" | "description" | "status">): Grievance => ({
  id: `g${y}${n}`,
  ticketId: `GRV-${y}-${String(n).padStart(3, "0")}`,
  mobileNumber: "9876543210",
  photoUrl: "",
  subject: o.description.split(/[.!?]/)[0].slice(0, 100),
  adminReply: null,
  createdAt: new Date(Date.UTC(y, mo - 1, d, 5)).toISOString(),
  updatedAt: new Date(Date.UTC(y, mo - 1, d + 3, 5)).toISOString(),
  ...o,
})

export const seedGrievances = (): Grievance[] => [
  g(1, 2026, 5, 4, { citizenName: "Ravi K", wardNumber: 1, category: "Jal Jeevan Water", description: "No water in the street tap for six days.", status: "RESOLVED", adminReply: "Pump motor was replaced on 8 May and supply is restored. Thank you for reporting." }),
  g(2, 2026, 6, 14, { citizenName: "Meena S", wardNumber: 3, category: "Streetlights & Solar", description: "Four street lights near the bus stop have not worked for two weeks.", status: "RESOLVED", adminReply: "All four fittings were replaced with LED units on 20 June." }),
  g(3, 2026, 8, 2, { citizenName: "Anand P", wardNumber: 6, category: "Roads & Drainage", description: "Drain behind the market is blocked and overflowing onto the road.", status: "RESOLVED", adminReply: "Drain desilted by the labour cooperative. Please report again if it recurs." }),
  g(4, 2026, 9, 21, { citizenName: "Latha R", wardNumber: 2, category: "Roads & Drainage", description: "Large potholes on the Colony main road.", status: "IN_PROGRESS" }),
  g(5, 2026, 10, 8, { citizenName: "Suresh M", wardNumber: 5, category: "Waste & SBM", description: "Garbage is not collected from our lane for a week.", status: "VERIFIED" }),
  g(6, 2026, 11, 10, { citizenName: "Divya T", wardNumber: 8, category: "Jal Jeevan Water", description: "Low pressure in the tap water every morning.", status: "SUBMITTED" }),
  g(1, 2025, 6, 11, { citizenName: "Karthik V", wardNumber: 4, category: "Roads & Drainage", description: "Broken culvert slab near the school gate.", status: "RESOLVED", adminReply: "Slab rebuilt and school gate path cleared." }),
  g(2, 2025, 11, 3, { citizenName: "Bharathi N", wardNumber: 7, category: "Other Civic Issue", description: "Transformer hums loudly and sparks at night.", status: "RESOLVED", adminReply: "Forwarded to TNEB; transformer serviced on 9 November." }),
]
