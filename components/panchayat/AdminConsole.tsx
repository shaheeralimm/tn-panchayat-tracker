"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import type { Expenditure, FundReceipt, Grievance, GrievanceStatus } from "@/lib/types"
import { fyLabel } from "@/lib/fy"
import { fmtDate, formatINR, cn } from "@/lib/utils"
import { ExpenditureModal, GrievanceReplyModal, ReceiptModal, WorkProgressModal } from "./AdminActionModals"
import { StatusChip } from "./ContractorLedgerTable"
import { CARD } from "./theme"

const TH = "py-3 px-space-md"
const TD = "py-space-sm px-space-md"
const LINK = "text-label-sm font-semibold text-primary hover:underline"
const STATUS_STYLE: Record<GrievanceStatus, string> = {
  SUBMITTED: "bg-surface-variant text-on-surface-variant",
  VERIFIED: "bg-primary-fixed text-on-primary-fixed-variant",
  IN_PROGRESS: "bg-tertiary-fixed text-tertiary",
  RESOLVED: "bg-secondary-container text-on-secondary-container",
}
const STATUS_TEXT: Record<GrievanceStatus, string> = { SUBMITTED: "Submitted", VERIFIED: "Verified", IN_PROGRESS: "In Progress", RESOLVED: "Resolved" }

type Tab = "grievances" | "receipts" | "works"
type Modal = null | { kind: "receipt" } | { kind: "work" } | { kind: "progress"; work: Expenditure } | { kind: "reply"; g: Grievance }

export function AdminConsole({ grievances, receipts, works }: { grievances: Grievance[]; receipts: FundReceipt[]; works: Expenditure[] }) {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>("grievances")
  const [modal, setModal] = useState<Modal>(null)
  const close = () => setModal(null)
  const open = grievances.filter((g) => g.status !== "RESOLVED").length

  async function remove(url: string, id: string, what: string) {
    if (!confirm(`Delete this ${what}? This cannot be undone.`)) return
    const res = await fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) })
    if (res.ok) router.refresh()
    else alert((await res.json().catch(() => ({}))).error ?? "Could not delete.")
  }

  const tabs: [Tab, string][] = [["grievances", `Grievances (${open} open)`], ["receipts", `Fund Receipts (${receipts.length})`], ["works", `Expenditures (${works.length})`]]

  return (
    <div className="flex flex-col gap-space-md">
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div role="tablist" className="inline-flex p-1 bg-surface-container-low rounded-xl">
          {tabs.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("px-space-md py-1.5 rounded-lg text-label-md", tab === id ? "bg-primary-container text-on-primary font-bold shadow-sm" : "text-on-surface-variant hover:bg-surface-container-high")}>
              {label}
            </button>
          ))}
        </div>
        {tab !== "grievances" && (
          <button type="button" onClick={() => setModal({ kind: tab === "receipts" ? "receipt" : "work" })} className="inline-flex items-center gap-1.5 px-space-md py-2 rounded-lg bg-secondary text-on-secondary text-label-md hover:bg-secondary/90 transition-colors">
            <Plus className="size-4" /> {tab === "receipts" ? "Record Fund Receipt" : "Log Expenditure"}
          </button>
        )}
      </div>

      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full text-left border-collapse text-body-sm">
          {tab === "grievances" && (
            <>
              <thead><tr className="bg-surface-container-low text-label-sm text-on-surface-variant uppercase tracking-wider"><th className={TH}>Ticket</th><th className={TH}>Citizen</th><th className={TH}>Ward / Category</th><th className={TH}>Status</th><th className={TH}>Reply</th><th className={TH} /></tr></thead>
              <tbody>
                {grievances.map((g) => (
                  <tr key={g.id} className="hover:bg-surface-container-low/60">
                    <td className={`${TD} tabular-nums`}><div className="font-semibold text-primary">{g.ticketId}</div><div className="text-on-surface-variant">{fmtDate(g.createdAt)}</div></td>
                    <td className={`${TD} tabular-nums`}><div className="font-semibold">{g.citizenName}</div><div className="text-on-surface-variant">{g.mobileNumber}</div></td>
                    <td className={TD}><div>Ward {g.wardNumber}</div><div className="text-on-surface-variant">{g.category}</div></td>
                    <td className={TD}><span className={cn("inline-flex px-2.5 py-1 rounded-full text-label-sm font-bold", STATUS_STYLE[g.status])}>{STATUS_TEXT[g.status]}</span></td>
                    <td className={`${TD} max-w-xs truncate text-on-surface-variant`}>{g.adminReply ?? "—"}</td>
                    <td className={`${TD} text-right`}><button type="button" onClick={() => setModal({ kind: "reply", g })} className={LINK}>Review &amp; reply</button></td>
                  </tr>
                ))}
                {!grievances.length && <Empty cols={6} text="No grievances yet." />}
              </tbody>
            </>
          )}
          {tab === "receipts" && (
            <>
              <thead><tr className="bg-surface-container-low text-label-sm text-on-surface-variant uppercase tracking-wider"><th className={TH}>Received</th><th className={TH}>FY</th><th className={TH}>Source</th><th className={TH}>Sanction order</th><th className={`${TH} text-right`}>Amount</th><th className={TH} /></tr></thead>
              <tbody>
                {receipts.map((r) => (
                  <tr key={r.id} className="hover:bg-surface-container-low/60">
                    <td className={`${TD} tabular-nums`}>{fmtDate(r.receivedDate)}</td>
                    <td className={TD}>{fyLabel(r.financialYear)}</td>
                    <td className={`${TD} font-semibold`}>{r.fundSource}</td>
                    <td className={`${TD} tabular-nums`}>{r.sanctionOrderNo}</td>
                    <td className={`${TD} text-right font-bold tabular-nums`}>{formatINR(r.amount)}</td>
                    <td className={`${TD} text-right`}><button type="button" onClick={() => remove("/api/admin/receipts", r.id, "receipt")} className="text-label-sm font-semibold text-error hover:underline">Delete</button></td>
                  </tr>
                ))}
                {!receipts.length && <Empty cols={6} text="No fund receipts recorded." />}
              </tbody>
            </>
          )}
          {tab === "works" && (
            <>
              <thead><tr className="bg-surface-container-low text-label-sm text-on-surface-variant uppercase tracking-wider"><th className={TH}>Project</th><th className={TH}>FY / Source</th><th className={`${TH} text-right`}>Spent / Allocated</th><th className={TH}>Status</th><th className={TH} /></tr></thead>
              <tbody>
                {works.map((w) => (
                  <tr key={w.id} className="hover:bg-surface-container-low/60">
                    <td className={TD}><div className="font-semibold">{w.projectTitle}</div><div className="text-on-surface-variant">Ward {w.wardNumber} • {w.contractorName}</div></td>
                    <td className={TD}><div>{fyLabel(w.financialYear)}</div><div className="text-on-surface-variant">{w.fundSource}</div></td>
                    <td className={`${TD} text-right tabular-nums whitespace-nowrap`}><div className="font-bold">{formatINR(w.spentAmount)}</div><div className="text-on-surface-variant">of {formatINR(w.allocatedAmount)}</div></td>
                    <td className={TD}><StatusChip status={w.status} /></td>
                    <td className={`${TD} text-right whitespace-nowrap`}>
                      <button type="button" onClick={() => setModal({ kind: "progress", work: w })} className={LINK}>Update</button>
                      <button type="button" onClick={() => remove("/api/admin/expenditures", w.id, "work entry")} className="ml-3 text-label-sm font-semibold text-error hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
                {!works.length && <Empty cols={5} text="No expenditure logged." />}
              </tbody>
            </>
          )}
        </table>
      </div>

      {modal?.kind === "receipt" && <ReceiptModal onClose={close} />}
      {modal?.kind === "work" && <ExpenditureModal onClose={close} />}
      {modal?.kind === "progress" && <WorkProgressModal work={modal.work} onClose={close} />}
      {modal?.kind === "reply" && <GrievanceReplyModal g={modal.g} onClose={close} />}
    </div>
  )
}

const Empty = ({ cols, text }: { cols: number; text: string }) => (
  <tr><td colSpan={cols} className="py-10 text-center text-on-surface-variant">{text}</td></tr>
)
