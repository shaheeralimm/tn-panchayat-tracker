"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { FINANCIAL_YEARS, FUND_SOURCES, GRIEVANCE_STATUSES, WORK_CATEGORIES, WORK_STATUSES, type Expenditure, type Grievance } from "@/lib/types"
import { fyLabel, resolveFy } from "@/lib/fy"
import { WARDS, wardName } from "@/lib/wards"
import { fmtDate, formatINR } from "@/lib/utils"
import { Field, INPUT } from "./GrievanceForm"
import { Modal } from "./Modal"

const STATUS_LABEL = { SUBMITTED: "Submitted", VERIFIED: "Verified", IN_PROGRESS: "In Progress", RESOLVED: "Resolved" } as const
const today = () => new Date().toISOString().slice(0, 10)
const toObject = (form: HTMLFormElement) => Object.fromEntries(new FormData(form))

/** Calls an admin API, then refreshes server data and closes the modal on success. */
export function useAdminAction(onClose: () => void) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  async function run(method: "POST" | "PATCH" | "DELETE", url: string, body: unknown) {
    setBusy(true)
    setError("")
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) return setError(json.error ?? "Something went wrong. Please try again.")
      router.refresh()
      onClose()
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, run }
}

function Footer({ busy, error, label, onClose }: { busy: boolean; error: string; label: string; onClose: () => void }) {
  return (
    <div className="p-space-md bg-surface-container-low flex flex-col gap-space-sm">
      {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
      <div className="flex justify-end gap-space-sm">
        <button type="button" onClick={onClose} className="px-space-md py-2 rounded-lg border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-high transition-colors">Cancel</button>
        <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-primary-container text-on-primary text-label-md hover:bg-primary transition-colors disabled:opacity-60">
          {busy && <Loader2 className="size-4 animate-spin" />} {label}
        </button>
      </div>
    </div>
  )
}

const FySelect = () => (
  <Field label="Financial year">
    <select name="financialYear" defaultValue={resolveFy(null)} className={INPUT}>
      {FINANCIAL_YEARS.map((y) => <option key={y} value={y}>{fyLabel(y)}</option>)}
    </select>
  </Field>
)
const SourceSelect = () => (
  <Field label="Fund source">
    <select name="fundSource" required defaultValue="" className={INPUT}>
      <option value="" disabled>Select a source</option>
      {FUND_SOURCES.map((s) => <option key={s}>{s}</option>)}
    </select>
  </Field>
)
const Rupee = ({ name, label, defaultValue, min = 1 }: { name: string; label: string; defaultValue?: number; min?: number }) => (
  <Field label={label}>
    <div className="flex">
      <span className="h-11 px-3 flex items-center rounded-l-lg bg-surface-container text-on-surface-variant border border-r-0 border-outline-variant">₹</span>
      <input name={name} type="number" required min={min} step={1} defaultValue={defaultValue} inputMode="numeric" className={`${INPUT} rounded-l-none tabular-nums`} />
    </div>
  </Field>
)

export function ReceiptModal({ onClose }: { onClose: () => void }) {
  const { busy, error, run } = useAdminAction(onClose)
  return (
    <Modal title="Record New Fund Receipt" onClose={onClose}>
      <form onSubmit={(e) => (e.preventDefault(), run("POST", "/api/admin/receipts", toObject(e.currentTarget)))}>
        <div className="p-space-lg grid sm:grid-cols-2 gap-space-md">
          <FySelect />
          <SourceSelect />
          <Field label="Sanction order no."><input name="sanctionOrderNo" required maxLength={60} className={INPUT} /></Field>
          <Field label="Received on"><input name="receivedDate" type="date" required defaultValue={today()} className={INPUT} /></Field>
          <Rupee name="amount" label="Amount" />
          <Field label="Remarks (optional)"><input name="remarks" maxLength={300} className={INPUT} /></Field>
        </div>
        <Footer busy={busy} error={error} label="Save receipt" onClose={onClose} />
      </form>
    </Modal>
  )
}

export function ExpenditureModal({ onClose }: { onClose: () => void }) {
  const { busy, error, run } = useAdminAction(onClose)
  return (
    <Modal title="Log Expenditure & Contractor Work" onClose={onClose} wide>
      <form onSubmit={(e) => (e.preventDefault(), run("POST", "/api/admin/expenditures", toObject(e.currentTarget)))}>
        <div className="p-space-lg grid sm:grid-cols-2 gap-space-md">
          <div className="sm:col-span-2"><Field label="Project title"><input name="projectTitle" required minLength={3} maxLength={160} className={INPUT} /></Field></div>
          <FySelect />
          <SourceSelect />
          <Field label="Category">
            <select name="category" required defaultValue="" className={INPUT}>
              <option value="" disabled>Select a category</option>
              {WORK_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Ward">
            <select name="wardNumber" required defaultValue="" className={INPUT}>
              <option value="" disabled>Select a ward</option>
              {WARDS.map((w) => <option key={w.number} value={w.number}>Ward {w.number} · {w.name}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2"><Field label="Contractor / agency"><input name="contractorName" required minLength={2} maxLength={120} className={INPUT} /></Field></div>
          <Rupee name="allocatedAmount" label="Allocated (sanctioned)" />
          <Rupee name="spentAmount" label="Spent so far" min={0} defaultValue={0} />
          <Field label="Status">
            <select name="status" defaultValue="IN_PROGRESS" className={INPUT}>
              {WORK_STATUSES.map((s) => <option key={s} value={s}>{s === "COMPLETED" ? "Completed" : "In Progress"}</option>)}
            </select>
          </Field>
          <Field label="Voucher / photo link (optional)"><input name="voucherOrPhotoUrl" type="url" placeholder="https://" className={INPUT} /></Field>
        </div>
        <Footer busy={busy} error={error} label="Save work" onClose={onClose} />
      </form>
    </Modal>
  )
}

export function WorkProgressModal({ work, onClose }: { work: Expenditure; onClose: () => void }) {
  const { busy, error, run } = useAdminAction(onClose)
  return (
    <Modal title={work.projectTitle} onClose={onClose}>
      <form onSubmit={(e) => (e.preventDefault(), run("PATCH", "/api/admin/expenditures", { id: work.id, ...toObject(e.currentTarget) }))}>
        <div className="p-space-lg grid sm:grid-cols-2 gap-space-md">
          <p className="sm:col-span-2 text-body-sm text-on-surface-variant">Sanctioned <strong className="tabular-nums text-on-surface">{formatINR(work.allocatedAmount)}</strong> to {work.contractorName}.</p>
          <Rupee name="spentAmount" label="Spent so far" min={0} defaultValue={work.spentAmount} />
          <Field label="Status">
            <select name="status" defaultValue={work.status} className={INPUT}>
              {WORK_STATUSES.map((s) => <option key={s} value={s}>{s === "COMPLETED" ? "Completed" : "In Progress"}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2"><Field label="Voucher / photo link"><input name="voucherOrPhotoUrl" type="url" placeholder="https://" defaultValue={work.voucherOrPhotoUrl} className={INPUT} /></Field></div>
        </div>
        <Footer busy={busy} error={error} label="Update work" onClose={onClose} />
      </form>
    </Modal>
  )
}

export function GrievanceReplyModal({ g, onClose }: { g: Grievance; onClose: () => void }) {
  const { busy, error, run } = useAdminAction(onClose)
  return (
    <Modal title={`${g.ticketId} · ${g.category}`} onClose={onClose} wide>
      <form onSubmit={(e) => (e.preventDefault(), run("PATCH", "/api/admin/grievances", { id: g.id, ...toObject(e.currentTarget) }))}>
        <div className="p-space-lg flex flex-col gap-space-md">
          <div className="bg-surface-container-low rounded-lg p-space-sm text-body-sm grid sm:grid-cols-2 gap-space-xs">
            <span><span className="text-outline">Citizen: </span><strong>{g.citizenName}</strong></span>
            <span className="tabular-nums"><span className="text-outline">Mobile: </span><strong>{g.mobileNumber}</strong></span>
            <span><span className="text-outline">Ward: </span><strong>{g.wardNumber} · {wardName(g.wardNumber)}</strong></span>
            <span className="tabular-nums"><span className="text-outline">Filed: </span><strong>{fmtDate(g.createdAt)}</strong></span>
          </div>
          <p className="font-display text-title-md text-on-surface">{g.subject}</p>
          <p className="text-body-md text-on-surface whitespace-pre-line">{g.description}</p>
          {g.photoUrl && <a href={g.photoUrl} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold hover:underline">View attached photo ↗</a>}
          <Field label="Status">
            <select name="status" defaultValue={g.status} className={INPUT}>
              {GRIEVANCE_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </Field>
          <Field label="Official reply" hint="Shown to the citizen, and publicly once the grievance is resolved.">
            <textarea name="adminReply" rows={4} maxLength={2000} defaultValue={g.adminReply ?? ""} className={`${INPUT} h-auto py-2.5 resize-y`} />
          </Field>
        </div>
        <Footer busy={busy} error={error} label="Save reply & status" onClose={onClose} />
      </form>
    </Modal>
  )
}
