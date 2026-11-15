"use client"
import { useMemo, useState } from "react"
import { CheckCircle2, Download, ImageIcon, MapPin, Printer, Search, Camera } from "lucide-react"
import { FUND_SOURCES, type Expenditure, type FundSource, type WorkStatus } from "@/lib/types"
import { WARDS, wardName } from "@/lib/wards"
import { fmtDate, formatINR, pct, cn } from "@/lib/utils"
import { Modal } from "./Modal"
import { CARD, SOURCE_STYLE } from "./theme"

const PAGE_SIZE = 5
const PILL = "px-3 py-1.5 rounded-lg text-label-sm whitespace-nowrap"
const PILL_ON = "bg-primary text-on-primary font-bold shadow-xs"
const PILL_OFF = "bg-surface-container-lowest text-on-surface-variant hover:text-on-surface"
const IMG = /\.(png|jpe?g|webp|gif)(\?.*)?$/i

// Spreadsheet apps run cells starting with = + - @ as formulas; prefix them so they stay text.
const csvCell = (v: string | number) => {
  const s = String(v)
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`
}

export function StatusChip({ status }: { status: WorkStatus }) {
  return status === "COMPLETED" ? (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-label-sm font-bold">
      <CheckCircle2 className="size-3" /> Completed
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tertiary-fixed text-tertiary text-label-sm font-bold">
      <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container animate-pulse" /> In Progress
    </span>
  )
}

export function ContractorLedgerTable({ rows, fy }: { rows: Expenditure[]; fy: string }) {
  const [q, setQ] = useState("")
  const [status, setStatus] = useState<WorkStatus | "ALL">("ALL")
  const [source, setSource] = useState<FundSource | "ALL">("ALL")
  const [ward, setWard] = useState(0)
  const [page, setPage] = useState(1)
  const [proof, setProof] = useState<Expenditure | null>(null)

  const sorted = useMemo(() => [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [rows])
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return sorted.filter(
      (w) =>
        (status === "ALL" || w.status === status) &&
        (source === "ALL" || w.fundSource === source) &&
        (!ward || w.wardNumber === ward) &&
        (!needle || [w.projectTitle, w.contractorName, w.category, `ward ${w.wardNumber}`, wardName(w.wardNumber), w.voucherOrPhotoUrl].some((t) => t.toLowerCase().includes(needle))),
    )
  }, [sorted, q, status, source, ward])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const cur = Math.min(page, pages)
  const shown = filtered.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE)
  const count = (s: WorkStatus) => rows.filter((w) => w.status === s).length
  // Any filter change returns to the first page.
  const set = <T,>(fn: (v: T) => void) => (v: T) => (fn(v), setPage(1))

  function exportCsv() {
    const head = ["Project", "Ward", "Category", "Fund source", "Allocated (INR)", "Spent (INR)", "Contractor", "Status", "Voucher / photo"]
    const body = filtered.map((w) => [w.projectTitle, w.wardNumber, w.category, w.fundSource, w.allocatedAmount, w.spentAmount, w.contractorName, w.status, w.voucherOrPhotoUrl])
    const csv = [head, ...body].map((r) => r.map(csvCell).join(",")).join("\r\n")
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }))
    a.download = `panchayat-works-ledger-${fy}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <section id="ledger" aria-label="Public expenditure ledger" className={`${CARD} overflow-hidden scroll-mt-24`}>
      <div className="p-space-lg flex flex-col gap-space-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-headline-sm text-on-surface">Public Works &amp; Expenditure Ledger</h2>
              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm tabular-nums">{rows.length} Total Works</span>
            </div>
            <p className="text-body-sm text-on-surface-variant mt-0.5">Every rupee spent, with the assigned contractor, fund source and proof of work.</p>
          </div>
          <div className="flex items-center gap-space-sm no-print">
            <button type="button" onClick={exportCsv} disabled={!filtered.length} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container text-label-sm transition-colors disabled:opacity-50">
              <Download className="size-3.5" /> Export CSV
            </button>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container text-label-sm transition-colors">
              <Printer className="size-3.5" /> Print Ledger
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-space-sm bg-surface-container-low p-2.5 rounded-xl no-print">
          <div className="flex flex-col sm:flex-row gap-space-sm">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-2.5 size-4 text-on-surface-variant" />
              <input
                value={q}
                onChange={(e) => set(setQ)(e.target.value)}
                type="search"
                aria-label="Search works"
                placeholder="Search project, contractor, ward, voucher..."
                className="w-full bg-surface-container-lowest text-on-surface text-body-sm pl-9 pr-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-outline"
              />
            </div>
            <select aria-label="Ward" value={ward} onChange={(e) => set(setWard)(Number(e.target.value))} className="bg-surface-container-lowest text-on-surface text-body-sm px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-primary/20">
              <option value={0}>All wards</option>
              {WARDS.map((w) => (
                <option key={w.number} value={w.number}>Ward {w.number} · {w.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" aria-label="Status">
            {([["ALL", `All Works (${rows.length})`], ["COMPLETED", `Completed (${count("COMPLETED")})`], ["IN_PROGRESS", `In Progress (${count("IN_PROGRESS")})`]] as const).map(([v, label]) => (
              <button key={v} type="button" onClick={() => set(setStatus)(v)} className={cn(PILL, status === v ? PILL_ON : PILL_OFF)}>{label}</button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" aria-label="Fund source">
            {(["ALL", ...FUND_SOURCES] as const).map((s) => (
              <button key={s} type="button" onClick={() => set(setSource)(s)} className={cn(PILL, source === s ? PILL_ON : PILL_OFF)}>{s === "ALL" ? "All sources" : SOURCE_STYLE[s].short}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low text-label-sm text-on-surface-variant uppercase tracking-wider">
              <th className="py-3 px-space-md" scope="col">Project Description &amp; Location</th>
              <th className="py-3 px-space-md" scope="col">Fund Source</th>
              <th className="py-3 px-space-md text-right" scope="col">Sanctioned / Spent</th>
              <th className="py-3 px-space-md" scope="col">Contractor / Agency</th>
              <th className="py-3 px-space-md" scope="col">Status</th>
              <th className="py-3 px-space-md text-center" scope="col">Verifiable Proof</th>
            </tr>
          </thead>
          <tbody className="text-body-sm text-on-surface">
            {shown.map((w) => {
              const done = w.status === "COMPLETED"
              return (
                <tr key={w.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="py-space-md px-space-md min-w-[260px]">
                    <div className="flex flex-col">
                      <span className="font-display text-title-md text-on-surface">{w.projectTitle}</span>
                      <span className="text-on-surface-variant text-label-sm flex items-center gap-1 mt-0.5">
                        <MapPin className="size-3 text-primary shrink-0" /> Ward {w.wardNumber} ({wardName(w.wardNumber)}) • {w.category}
                      </span>
                    </div>
                  </td>
                  <td className="py-space-md px-space-md whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-label-sm ${SOURCE_STYLE[w.fundSource].chip}`}>{SOURCE_STYLE[w.fundSource].short}</span>
                  </td>
                  <td className="py-space-md px-space-md text-right whitespace-nowrap tabular-nums">
                    <div className="flex flex-col items-end">
                      <span className="font-bold text-on-surface">{formatINR(w.allocatedAmount)}</span>
                      <span className={cn("text-label-sm", pct(w.spentAmount, w.allocatedAmount) >= 100 ? "text-secondary" : "text-tertiary")}>
                        {pct(w.spentAmount, w.allocatedAmount) >= 100 ? "100% Settled" : `${formatINR(w.spentAmount)} Disbursed (${pct(w.spentAmount, w.allocatedAmount)}%)`}
                      </span>
                    </div>
                  </td>
                  <td className="py-space-md px-space-md"><span className="font-semibold text-on-surface">{w.contractorName}</span></td>
                  <td className="py-space-md px-space-md whitespace-nowrap"><StatusChip status={w.status} /></td>
                  <td className="py-space-md px-space-md text-center whitespace-nowrap no-print">
                    <button type="button" onClick={() => setProof(w)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-container-high text-primary hover:bg-primary-container hover:text-on-primary transition-colors text-label-sm shadow-xs">
                      {done ? <ImageIcon className="size-3.5" /> : <Camera className="size-3.5" />}
                      {done ? "View Proof" : "Stage Proof"}
                    </button>
                  </td>
                </tr>
              )
            })}
            {!shown.length && (
              <tr><td colSpan={6} className="py-10 px-space-md text-center text-on-surface-variant">{rows.length ? "No works match these filters." : "No works recorded for this financial year yet."}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="p-space-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-space-sm text-label-sm text-on-surface-variant no-print">
        <span className="tabular-nums">
          Showing <strong className="text-on-surface">{filtered.length ? (cur - 1) * PAGE_SIZE + 1 : 0} to {(cur - 1) * PAGE_SIZE + shown.length}</strong> of <strong className="text-on-surface">{filtered.length}</strong> ledger entries
        </span>
        <div className="flex items-center gap-1">
          <button type="button" disabled={cur === 1} onClick={() => setPage(cur - 1)} className="px-2.5 py-1 rounded-md bg-surface-container-lowest text-on-surface font-semibold shadow-xs disabled:opacity-50 disabled:cursor-not-allowed">Previous</button>
          <span className="px-2.5 py-1 rounded-md bg-primary text-on-primary font-bold shadow-xs tabular-nums">{cur} / {pages}</span>
          <button type="button" disabled={cur === pages} onClick={() => setPage(cur + 1)} className="px-2.5 py-1 rounded-md bg-surface-container-lowest text-on-surface font-semibold shadow-xs disabled:opacity-50 disabled:cursor-not-allowed">Next</button>
        </div>
      </div>

      {proof && <ProofModal w={proof} onClose={() => setProof(null)} />}
    </section>
  )
}

const Item = ({ k, v }: { k: string; v: string }) => (
  <div><span className="text-label-sm text-outline block">{k}</span><strong className="text-on-surface tabular-nums">{v}</strong></div>
)

function ProofModal({ w, onClose }: { w: Expenditure; onClose: () => void }) {
  const url = w.voucherOrPhotoUrl
  return (
    <Modal title={w.projectTitle} onClose={onClose}>
      <div className="p-space-lg flex flex-col gap-space-md">
        {url && IMG.test(url) ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-supplied URL on an arbitrary host
          <img src={url} alt={`Proof of work: ${w.projectTitle}`} className="w-full max-h-64 object-cover rounded-lg" />
        ) : url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold hover:underline break-all">Open voucher / document ↗</a>
        ) : (
          <p className="text-body-sm text-on-surface-variant bg-surface-container-low rounded-lg p-space-md">No voucher or photo has been uploaded for this work yet.</p>
        )}
        <div className="grid grid-cols-2 gap-space-sm bg-surface-container-low p-space-sm rounded-lg text-body-sm">
          <Item k="Contractor Agency" v={w.contractorName} />
          <Item k="Fund Source" v={w.fundSource} />
          <Item k="Sanctioned" v={formatINR(w.allocatedAmount)} />
          <Item k="Spent" v={formatINR(w.spentAmount)} />
          <Item k="Location" v={`Ward ${w.wardNumber}, ${wardName(w.wardNumber)}`} />
          <Item k="Logged on" v={fmtDate(w.createdAt)} />
        </div>
      </div>
      <div className="p-space-md bg-surface-container-low flex justify-end">
        <button type="button" onClick={onClose} className="px-space-md py-1.5 rounded-lg bg-primary text-on-primary text-label-sm hover:bg-primary-container transition-colors">Close</button>
      </div>
    </Modal>
  )
}
