import { CircleAlert, CirclePlus, Construction, Gauge, HardHat, MessageSquareWarning, Wallet, PiggyBank } from "lucide-react"
import { GrievanceDesk } from "@/components/panchayat/GrievanceDesk"
import { ExpenditureForm, ReceiptForm } from "@/components/panchayat/AdminActionModals"
import { AdminSignIn } from "@/components/panchayat/AdminSignIn"
import { LedgerRecords } from "@/components/panchayat/LedgerRecords"
import { CARD } from "@/components/panchayat/theme"
import { currentSession, isAdminSession } from "@/lib/auth"
import { buildDashboard } from "@/lib/dashboard"
import { fyLabel, resolveFy } from "@/lib/fy"
import { getExpenditures, getGrievances, getReceipts } from "@/lib/store"
import { fmtDate, formatINR } from "@/lib/utils"

export const dynamic = "force-dynamic"
export const metadata = { title: "Admin | Pakkana Panchayat", robots: { index: false } }

const KPI_FOOT = "bg-surface-container-low px-space-md py-1.5 rounded-lg flex items-center justify-between text-on-surface-variant text-label-sm"

export default async function AdminPage() {
  if (!(await isAdminSession())) return <AdminSignIn signedInAs={(await currentSession())?.user?.email ?? null} />
  const [grievances, receipts, works] = await Promise.all([getGrievances(), getReceipts(), getExpenditures()])
  const fy = resolveFy(null)
  const d = buildDashboard(fy, receipts, works, grievances)
  const email = (await currentSession())?.user?.email ?? ""
  const open = grievances.filter((g) => g.status !== "RESOLVED").length
  const pending = grievances.filter((g) => g.status === "SUBMITTED").length
  const active = works.filter((w) => w.financialYear === fy && w.status === "IN_PROGRESS")

  const newest = <T,>(xs: T[], key: (x: T) => string) => [...xs].sort((a, b) => key(b).localeCompare(key(a)))[0]
  const lastReceipt = newest(receipts, (r) => r.receivedDate)
  const lastWork = newest(works, (w) => w.createdAt)
  const lastResolved = newest(grievances.filter((g) => g.status === "RESOLVED"), (g) => g.updatedAt)
  const activity = [
    lastReceipt && { tag: "Fund Receipt", title: `Credited ${formatINR(lastReceipt.amount)}`, text: `${lastReceipt.fundSource}, order ${lastReceipt.sanctionOrderNo}.`, when: fmtDate(lastReceipt.receivedDate) },
    lastWork && { tag: "Work Entry", title: `${formatINR(lastWork.spentAmount)} disbursed`, text: `${lastWork.projectTitle} (Ward ${lastWork.wardNumber}, ${lastWork.contractorName}).`, when: fmtDate(lastWork.createdAt) },
    lastResolved && { tag: "Grievance Closed", title: `Ticket ${lastResolved.ticketId}`, text: lastResolved.subject, when: fmtDate(lastResolved.updatedAt) },
  ].filter(Boolean) as { tag: string; title: string; text: string; when: string }[]

  return (
    <div className="flex flex-col w-full pb-16" id="top">
      <section className="py-space-md mb-space-sm">
        <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-space-md ${CARD} p-space-lg shadow-sm`}>
          <div className="flex flex-col gap-1 min-w-0">
            <span className="self-start px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm uppercase tracking-wider font-semibold">Active Ledger Console</span>
            <h1 className="font-display text-headline-md text-on-surface tracking-tight mt-1 break-words">Welcome back, <span className="text-primary">{email.split("@")[0]}</span></h1>
            <p className="text-body-md text-on-surface-variant">Record funds and works, and reply to citizen grievances • {fyLabel(fy)}</p>
          </div>
          <div className="flex items-center gap-space-sm flex-wrap shrink-0">
            <a href="#form-fund-receipt" className="flex items-center gap-1.5 px-space-md py-2.5 rounded-lg bg-primary text-on-primary text-label-md shadow-sm hover:bg-primary-container transition-all"><CirclePlus className="size-[18px]" /> Record New Fund Receipt</a>
            <a href="#form-log-expenditure" className="flex items-center gap-1.5 px-space-md py-2.5 rounded-lg bg-surface-container text-on-surface text-label-md hover:bg-surface-container-high transition-colors"><HardHat className="size-[18px]" /> Log Expenditure / Work</a>
            {pending > 0 && <a href="#grievance-resolution-desk" className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-error-container text-on-error-container text-label-sm hover:opacity-90"><CircleAlert className="size-4 text-error" /><span className="font-bold">Pending Reviews ({pending})</span></a>}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-desktop mb-space-xl [&>*]:min-w-0">
        <div className={`${CARD} p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow`}>
          <div className="flex items-start justify-between"><span className="text-label-sm text-on-surface-variant uppercase tracking-wider">Available Balance</span><span className="p-2 rounded-lg bg-secondary-container text-on-secondary-container"><PiggyBank className="size-5" /></span></div>
          <div className="my-space-md">
            <div className="text-metric-currency text-on-surface tabular-nums">{formatINR(d.balance)}</div>
            <p className="text-body-sm text-secondary font-medium mt-1">{d.receiptCount} receipts in {fyLabel(fy)}</p>
          </div>
          <div className={KPI_FOOT}><span>Received {formatINR(d.received)}</span></div>
        </div>
        <div className={`${CARD} p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow`}>
          <div className="flex items-start justify-between"><span className="text-label-sm text-on-surface-variant uppercase tracking-wider">Funds Utilised</span><span className="p-2 rounded-lg bg-surface-container text-primary"><Wallet className="size-5" /></span></div>
          <div className="my-space-md">
            <div className="text-metric-currency text-on-surface tabular-nums">{formatINR(d.utilized)}</div>
            <p className="text-body-sm text-on-surface-variant mt-1 tabular-nums">{d.utilizedPct}% of funds received</p>
          </div>
          <div className={KPI_FOOT}><span>{d.works} works logged</span></div>
        </div>
        <div className={`${CARD} p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow`}>
          <div className="flex items-start justify-between"><span className="text-label-sm text-on-surface-variant uppercase tracking-wider">Citizen Grievances</span><span className="p-2 rounded-lg bg-error-container text-on-error-container"><MessageSquareWarning className="size-5" /></span></div>
          <div className="my-space-md">
            <div className={`text-metric-currency tabular-nums ${open ? "text-error" : "text-on-surface"}`}>{open} Open</div>
            <p className="text-body-sm text-on-surface-variant mt-1 tabular-nums">{pending} awaiting first review</p>
          </div>
          <a href="#grievance-resolution-desk" className={`${KPI_FOOT} hover:bg-surface-container`}><span>Across {new Set(grievances.filter((g) => g.status !== "RESOLVED").map((g) => g.wardNumber)).size} wards</span><span className="font-bold text-primary">Open desk →</span></a>
        </div>
        <div className={`${CARD} p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow`}>
          <div className="flex items-start justify-between"><span className="text-label-sm text-on-surface-variant uppercase tracking-wider">Active Work Sites</span><span className="p-2 rounded-lg bg-primary-fixed text-on-primary-fixed"><Construction className="size-5" /></span></div>
          <div className="my-space-md">
            <div className="text-metric-currency text-on-surface tabular-nums">{active.length} Projects</div>
            <p className="text-body-sm text-secondary font-medium mt-1 flex items-center gap-1"><Gauge className="size-4" /> In progress this FY</p>
          </div>
          <a href="#ledger-records" className={`${KPI_FOOT} hover:bg-surface-container`}><span className="tabular-nums">{formatINR(d.ongoingSpent)} disbursed</span><span className="font-bold text-primary">Ledger →</span></a>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-desktop mb-space-xl items-start [&>*]:min-w-0">
        <ReceiptForm />
        <ExpenditureForm />
      </section>

      <div className="mb-space-xl"><GrievanceDesk grievances={grievances} /></div>
      <div className="mb-space-xl"><LedgerRecords receipts={receipts} works={works} /></div>

      {activity.length > 0 && (
        <section className={`${CARD} shadow-sm p-space-lg`}>
          <h2 className="font-display text-headline-sm text-on-surface mb-space-md">Recent Activity</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md [&>*]:min-w-0">
            {activity.map((a) => (
              <div key={a.tag} className="p-space-md bg-surface-container-low rounded-lg flex flex-col justify-between gap-space-sm">
                <div>
                  <span className="text-label-sm text-primary font-bold uppercase tracking-wider">{a.tag}</span>
                  <p className="text-body-md text-on-surface font-semibold mt-1 tabular-nums">{a.title}</p>
                  <p className="text-body-sm text-on-surface-variant mt-0.5">{a.text}</p>
                </div>
                <span className="text-label-sm text-on-surface-variant tabular-nums">{a.when}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
