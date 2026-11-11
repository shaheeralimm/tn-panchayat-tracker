"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { FileText, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, Textarea } from "@/components/ui/field"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { GRIEVANCE_STATUSES, type Grievance, type GrievanceStatus } from "@/lib/types"
import { WARDS, wardName } from "@/lib/wards"
import { fmtDate } from "@/lib/utils"

function Row({ g }: { g: Grievance }) {
  const router = useRouter()
  const [status, setStatus] = useState<GrievanceStatus>(g.status)
  const [reply, setReply] = useState(g.reply)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState("")

  async function save() {
    setBusy(true)
    setMsg("")
    const res = await fetch("/api/admin/grievances", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: g.id, status, reply }),
    }).catch(() => null)
    setBusy(false)
    if (res?.ok) {
      setMsg("Saved")
      router.refresh()
    } else setMsg("Could not save")
  }

  return (
    <Card className="p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono font-bold text-brand">{g.id}</p>
          <p className="text-sm text-muted-foreground">
            {g.category} · {wardName(g.wardId)} · {fmtDate(g.createdAt)}
          </p>
        </div>
        <StatusBadge status={g.status} />
      </div>
      <p className="text-sm">
        <span className="font-medium">{g.name}</span>{" "}
        <a href={`tel:${g.mobile}`} className="inline-flex items-center gap-1 text-brand hover:underline"><Phone className="h-3 w-3" />{g.mobile}</a>
      </p>
      <p className="text-sm whitespace-pre-wrap">{g.description}</p>
      {g.attachments.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {g.attachments.map((a) => (
            <li key={a.url}>
              <a href={a.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-brand hover:underline">
                <FileText className="h-3.5 w-3.5" />{a.name}
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className="grid sm:grid-cols-[180px_1fr] gap-3 pt-2 border-t">
        <Select value={status} onChange={(e) => setStatus(e.target.value as GrievanceStatus)} aria-label="Status">
          {GRIEVANCE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
        <Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Reply to the citizen" maxLength={2000} className="min-h-20" aria-label="Reply" />
      </div>
      <div className="flex items-center gap-3">
        <Button onClick={save} disabled={busy} className="bg-brand hover:bg-brand-dark text-white">Save</Button>
        {msg && <span role="status" className="text-sm text-muted-foreground">{msg}</span>}
      </div>
    </Card>
  )
}

export function AdminGrievances({ items }: { items: Grievance[] }) {
  const [wardId, setWardId] = useState("")
  const [status, setStatus] = useState("")
  const shown = items.filter((g) => (!wardId || g.wardId === wardId) && (!status || g.status === status))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Select value={wardId} onChange={(e) => setWardId(e.target.value)} className="w-48" aria-label="Filter by ward">
          <option value="">All wards</option>
          {WARDS.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-48" aria-label="Filter by status">
          <option value="">All statuses</option>
          {GRIEVANCE_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </Select>
      </div>
      {shown.length === 0 && <p className="text-muted-foreground py-10 text-center">No grievances.</p>}
      {shown.map((g) => <Row key={g.id} g={g} />)}
    </div>
  )
}
