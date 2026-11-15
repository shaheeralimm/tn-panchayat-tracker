"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import type { Expenditure, FundReceipt } from "@/lib/types"
import { fyLabel } from "@/lib/fy"
import { fmtDate, formatINR } from "@/lib/utils"
import { WorkProgressModal } from "./AdminActionModals"
import { StatusChip } from "./ContractorLedgerTable"
import { CARD } from "./theme"

const TH = "py-3 px-space-md"
const TD = "py-space-sm px-space-md"
const HEAD = "bg-surface-container-low text-label-sm text-on-surface-variant uppercase tracking-wider"

export function LedgerRecords({ receipts, works }: { receipts: FundReceipt[]; works: Expenditure[] }) {
  const router = useRouter()
  const [editing, setEditing] = useState<Expenditure | null>(null)

  async function remove(url: string, id: string, what: string) {
    if (!confirm(`Delete this ${what}? This cannot be undone.`)) return
    const res = await fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) })
    if (res.ok) router.refresh()
    else alert((await res.json().catch(() => ({}))).error ?? "Could not delete.")
  }

  return (
    <section id="ledger-records" className="grid grid-cols-1 gap-gutter-desktop scroll-mt-24 [&>*]:min-w-0">
      <div className={`${CARD} shadow-sm p-space-lg flex flex-col gap-space-md`}>
        <h2 className="font-display text-headline-sm text-on-surface">Fund Receipts Ledger <span className="text-on-surface-variant text-body-md font-normal">({receipts.length})</span></h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-body-sm">
            <thead><tr className={HEAD}><th className={TH}>Received</th><th className={TH}>FY</th><th className={TH}>Source</th><th className={TH}>Sanction order</th><th className={`${TH} text-right`}>Amount</th><th className={TH} /></tr></thead>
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
              {!receipts.length && <tr><td colSpan={6} className="py-8 text-center text-on-surface-variant">No fund receipts recorded.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className={`${CARD} shadow-sm p-space-lg flex flex-col gap-space-md`}>
        <h2 className="font-display text-headline-sm text-on-surface">Works &amp; Expenditure Ledger <span className="text-on-surface-variant text-body-md font-normal">({works.length})</span></h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-body-sm">
            <thead><tr className={HEAD}><th className={TH}>Project</th><th className={TH}>FY / Source</th><th className={`${TH} text-right`}>Disbursed / Sanctioned</th><th className={TH}>Status</th><th className={TH} /></tr></thead>
            <tbody>
              {works.map((w) => (
                <tr key={w.id} className="hover:bg-surface-container-low/60">
                  <td className={TD}><div className="font-semibold">{w.projectTitle}</div><div className="text-on-surface-variant">Ward {w.wardNumber} • {w.contractorName}</div></td>
                  <td className={TD}><div>{fyLabel(w.financialYear)}</div><div className="text-on-surface-variant">{w.fundSource}</div></td>
                  <td className={`${TD} text-right tabular-nums whitespace-nowrap`}><div className="font-bold">{formatINR(w.spentAmount)}</div><div className="text-on-surface-variant">of {formatINR(w.allocatedAmount)}</div></td>
                  <td className={TD}><StatusChip status={w.status} /></td>
                  <td className={`${TD} text-right whitespace-nowrap`}>
                    <button type="button" onClick={() => setEditing(w)} className="text-label-sm font-semibold text-primary hover:underline">Update</button>
                    <button type="button" onClick={() => remove("/api/admin/expenditures", w.id, "work entry")} className="ml-3 text-label-sm font-semibold text-error hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
              {!works.length && <tr><td colSpan={5} className="py-8 text-center text-on-surface-variant">No expenditure logged.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {editing && <WorkProgressModal work={editing} onClose={() => setEditing(null)} />}
    </section>
  )
}
