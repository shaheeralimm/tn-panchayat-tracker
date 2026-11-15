"use client"
import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { CircleCheck, Loader2, Banknote, HardHat, MessageSquareReply } from "lucide-react"
import { FINANCIAL_YEARS, FUND_SOURCES, GRIEVANCE_STATUSES, WORK_CATEGORIES, type Expenditure, type Grievance } from "@/lib/types"
import { fyLabel, resolveFy } from "@/lib/fy"
import { WARDS, wardName } from "@/lib/wards"
import { fmtDate, formatINR } from "@/lib/utils"
import { Field, INPUT } from "./GrievanceForm"
import { Modal } from "./Modal"
import { CARD } from "./theme"

const STATUS_LABEL = { SUBMITTED: "Submitted", VERIFIED: "Verified", IN_PROGRESS: "In Progress", RESOLVED: "Resolved" } as const
const today = () => new Date().toISOString().slice(0, 10)
const toObject = (form: HTMLFormElement) => Object.fromEntries(new FormData(form))

/** Calls an admin API, then refreshes server data and runs `onDone` on success. */
export function useAdminAction(onDone: () => void) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [ok, setOk] = useState(false)
  async function run(method: "POST" | "PATCH" | "DELETE", url: string, body: unknown) {
    setBusy(true)
    setError("")
    setOk(false)
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) return setError(json.error ?? "Something went wrong. Please try again.")
      setOk(true)
      router.refresh()
      onDone()
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, ok, run }
}

function Status({ error, ok, okText }: { error: string; ok: boolean; okText: string }) {
  if (error) return <p role="alert" className="text-body-sm text-error">{error}</p>
  return ok ? <p role="status" className="text-body-sm text-secondary font-semibold flex items-center gap-1"><CircleCheck className="size-4" /> {okText}</p> : null
}

const FySelect = () => (
  <Field label="Financial year">
    <select name="financialYear" defaultValue={resolveFy(null)} className={INPUT}>
      {FINANCIAL_YEARS.map((y) => <option key={y} value={y}>{fyLabel(y)}</option>)}
    </select>
  </Field>
)
const SourceSelect = ({ label = "Fund source" }: { label?: string }) => (
  <Field label={label}>
    <select name="fundSource" required defaultValue="" className={INPUT}>
      <option value="" disabled>Select a source</option>
      {FUND_SOURCES.map((s) => <option key={s}>{s}</option>)}
    </select>
  </Field>
)
const Rupee = ({ name, label, defaultValue, min = 1 }: { name: string; label: string; defaultValue?: number; min?: number }) => (
  <Field label={label}>
    <span className="relative flex items-center">
      <span className="absolute left-3 font-bold text-on-surface-variant">₹</span>
      <input name={name} type="number" required min={min} step={1} defaultValue={defaultValue} inputMode="numeric" className={`${INPUT} pl-8 text-metric-currency-sm tabular-nums`} />
    </span>
  </Field>
)

function FormCard({ id, icon, iconCls, title, sub, chip, children }: { id: string; icon: React.ReactNode; iconCls: string; title: string; sub: string; chip: string; children: React.ReactNode }) {
  return (
    <div id={id} className={`${CARD} p-space-lg shadow-sm scroll-mt-24`}>
      <div className="flex items-center justify-between gap-2 pb-space-sm mb-space-md">
        <div className="flex items-center gap-space-sm min-w-0">
          <span className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconCls}`}>{icon}</span>
          <div className="min-w-0">
            <h2 className="font-display text-headline-sm text-on-surface">{title}</h2>
            <p className="text-body-sm text-on-surface-variant">{sub}</p>
          </div>
        </div>
        <span className="hidden sm:inline px-2.5 py-1 rounded bg-surface-container text-label-sm text-on-surface-variant uppercase shrink-0">{chip}</span>
      </div>
      {children}
    </div>
  )
}

export function ReceiptForm() {
  const ref = useRef<HTMLFormElement>(null)
  const { busy, error, ok, run } = useAdminAction(() => ref.current?.reset())
  return (
    <FormCard id="form-fund-receipt" icon={<Banknote className="size-[22px]" />} iconCls="bg-primary text-on-primary" title="Record New Fund Receipt" sub="Treasury credit entry into the panchayat general ledger" chip="Receipt Desk">
      <form ref={ref} onSubmit={(e) => (e.preventDefault(), run("POST", "/api/admin/receipts", toObject(e.currentTarget)))} className="flex flex-col gap-space-md">
        <div className="grid sm:grid-cols-2 gap-space-md">
          <FySelect />
          <SourceSelect label="Fund source name" />
          <Field label="Sanction order / G.O. number"><input name="sanctionOrderNo" required maxLength={60} placeholder="e.g. G.O. MS No. 44/PR" className={INPUT} /></Field>
          <Rupee name="amount" label="Amount received (₹)" />
          <Field label="Date of treasury credit"><input name="receivedDate" type="date" required defaultValue={today()} className={INPUT} /></Field>
          <Field label="Remarks / expenditure intent"><input name="remarks" maxLength={300} placeholder="Provide allocation note..." className={INPUT} /></Field>
        </div>
        <Status error={error} ok={ok} okText="Receipt committed to the ledger." />
        <button type="submit" disabled={busy} className="w-full py-3 rounded-lg bg-primary text-on-primary text-label-lg shadow-sm hover:bg-primary-container transition-all flex items-center justify-center gap-2 disabled:opacity-60">
          {busy ? <Loader2 className="size-5 animate-spin" /> : <Banknote className="size-5" />} Commit Fund Receipt to Ledger
        </button>
      </form>
    </FormCard>
  )
}

export function ExpenditureForm() {
  const ref = useRef<HTMLFormElement>(null)
  const { busy, error, ok, run } = useAdminAction(() => ref.current?.reset())
  return (
    <FormCard id="form-log-expenditure" icon={<HardHat className="size-[22px]" />} iconCls="bg-secondary text-on-secondary" title="Log Expenditure / Work Entry" sub="Record spending against a panchayat public work" chip="Works Desk">
      <form ref={ref} onSubmit={(e) => (e.preventDefault(), run("POST", "/api/admin/expenditures", toObject(e.currentTarget)))} className="flex flex-col gap-space-md">
        <div className="grid sm:grid-cols-2 gap-space-md">
          <div className="sm:col-span-2"><Field label="Project title"><input name="projectTitle" required minLength={3} maxLength={160} placeholder="e.g. CC road laying & stormwater drain" className={INPUT} /></Field></div>
          <FySelect />
          <SourceSelect label="Debit fund source" />
          <Field label="Category">
            <select name="category" required defaultValue="" className={INPUT}>
              <option value="" disabled>Select a category</option>
              {WORK_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Ward jurisdiction">
            <select name="wardNumber" required defaultValue="" className={INPUT}>
              <option value="" disabled>Select a ward</option>
              {WARDS.map((w) => <option key={w.number} value={w.number}>Ward {w.number} - {w.name}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2"><Field label="Contractor / agency name"><input name="contractorName" required minLength={2} maxLength={120} className={INPUT} /></Field></div>
          <Rupee name="allocatedAmount" label="Sanctioned amount (₹)" />
          <Rupee name="spentAmount" label="Amount disbursed (₹)" min={0} defaultValue={0} />
        </div>
        <fieldset className="flex flex-col gap-1">
          <legend className="text-label-md text-on-surface mb-1">Execution phase</legend>
          <div className="grid grid-cols-2 gap-2">
            {([["IN_PROGRESS", "In Progress"], ["COMPLETED", "Completed & Signed"]] as const).map(([v, label]) => (
              <label key={v} className="cursor-pointer">
                <input type="radio" name="status" value={v} defaultChecked={v === "IN_PROGRESS"} className="peer sr-only" />
                <span className="flex items-center justify-center p-2 rounded-lg bg-surface-container text-on-surface-variant text-label-sm hover:bg-surface-container-high transition-colors peer-checked:bg-secondary-container peer-checked:text-on-secondary-container peer-checked:font-bold peer-checked:ring-2 peer-checked:ring-secondary">{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Voucher / measurement book / photo link (optional)"><input name="voucherOrPhotoUrl" type="url" placeholder="https://" className={INPUT} /></Field>
        <Status error={error} ok={ok} okText="Expenditure posted." />
        <button type="submit" disabled={busy} className="w-full py-3 rounded-lg bg-secondary text-on-secondary text-label-lg shadow-sm hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
          {busy ? <Loader2 className="size-5 animate-spin" /> : <HardHat className="size-5" />} Post Expenditure
        </button>
      </form>
    </FormCard>
  )
}

export function GrievanceReplyPanel({ g }: { g: Grievance }) {
  const { busy, error, ok, run } = useAdminAction(() => {})
  return (
    <div className="bg-surface-container p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
      <div className="flex items-center gap-space-sm">
        <span className="p-2 rounded-lg bg-primary text-on-primary"><MessageSquareReply className="size-5" /></span>
        <div>
          <h3 className="font-display text-title-md text-on-surface">Official Redressal Action • Ticket #{g.ticketId}</h3>
          <p className="text-body-sm text-on-surface-variant">Citizen: {g.citizenName} • Ward {g.wardNumber} ({wardName(g.wardNumber)}) • Filed {fmtDate(g.createdAt)}</p>
        </div>
      </div>
      <div className="bg-surface-container-lowest rounded-lg p-space-sm text-body-md">
        <p className="font-display text-title-md text-on-surface">{g.subject}</p>
        <p className="text-on-surface-variant whitespace-pre-line mt-1">{g.description}</p>
        {g.photoUrl && <a href={g.photoUrl} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold hover:underline text-body-sm mt-1 inline-block">View attached photo ↗</a>}
      </div>
      <form key={g.id + g.updatedAt} onSubmit={(e) => (e.preventDefault(), run("PATCH", "/api/admin/grievances", { id: g.id, ...toObject(e.currentTarget) }))} className="flex flex-col gap-space-md">
        <Field label="Update redressal state">
          <select name="status" defaultValue={g.status} className={`${INPUT} bg-surface-container-lowest`}>
            {GRIEVANCE_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </Field>
        <Field label="Official reply to citizen" hint="Visible to the citizen when they track the ticket, and on the public feed once reviewed. Required to mark Resolved.">
          <textarea name="adminReply" rows={3} maxLength={2000} defaultValue={g.adminReply ?? ""} className="w-full p-3 rounded-lg bg-surface-container-lowest text-on-surface text-body-md focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
        </Field>
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <Status error={error} ok={ok} okText="Reply and status saved." />
          <button type="submit" disabled={busy} className="ml-auto py-2.5 px-space-lg rounded-lg bg-primary text-on-primary text-label-md shadow-sm hover:bg-primary-container transition-all flex items-center gap-2 disabled:opacity-60">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <CircleCheck className="size-4" />} Publish Official Reply &amp; Save
          </button>
        </div>
      </form>
    </div>
  )
}

export function WorkProgressModal({ work, onClose }: { work: Expenditure; onClose: () => void }) {
  const { busy, error, run } = useAdminAction(onClose)
  return (
    <Modal title={work.projectTitle} onClose={onClose}>
      <form onSubmit={(e) => (e.preventDefault(), run("PATCH", "/api/admin/expenditures", { id: work.id, ...toObject(e.currentTarget) }))}>
        <div className="p-space-lg grid sm:grid-cols-2 gap-space-md">
          <p className="sm:col-span-2 text-body-sm text-on-surface-variant">Sanctioned <strong className="tabular-nums text-on-surface">{formatINR(work.allocatedAmount)}</strong> to {work.contractorName}.</p>
          <Rupee name="spentAmount" label="Amount disbursed (₹)" min={0} defaultValue={work.spentAmount} />
          <Field label="Status">
            <select name="status" defaultValue={work.status} className={INPUT}>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </Field>
          <div className="sm:col-span-2"><Field label="Voucher / photo link"><input name="voucherOrPhotoUrl" type="url" placeholder="https://" defaultValue={work.voucherOrPhotoUrl} className={INPUT} /></Field></div>
        </div>
        <div className="p-space-md bg-surface-container-low flex flex-col gap-space-sm">
          {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
          <div className="flex justify-end gap-space-sm">
            <button type="button" onClick={onClose} className="px-space-md py-2 rounded-lg border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-high transition-colors">Cancel</button>
            <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-primary-container text-on-primary text-label-md hover:bg-primary transition-colors disabled:opacity-60">
              {busy && <Loader2 className="size-4 animate-spin" />} Update work
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
