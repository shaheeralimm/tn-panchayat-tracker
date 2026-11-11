"use client"

import { useState } from "react"
import { FileText, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field } from "@/components/ui/field"
import { Card } from "@/components/ui/card"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { fmtDate } from "@/lib/utils"
import { wardName } from "@/lib/wards"
import type { PublicGrievance } from "@/lib/types"

export function TrackForm() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [g, setG] = useState<PublicGrievance | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")
    setG(null)
    const d = new FormData(e.currentTarget)
    setBusy(true)
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: d.get("ref"), mobile: d.get("mobile") }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) setError(json.error ?? "Something went wrong.")
      else setG(json.grievance)
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="space-y-5">
        <Field label="Reference ID">
          <Input name="ref" required placeholder="PKN-7K3M9Q" className="uppercase font-mono" autoComplete="off" />
        </Field>
        <Field label="Mobile number used while submitting">
          <Input name="mobile" required type="tel" inputMode="numeric" />
        </Field>
        {error && <p role="alert" className="text-sm text-bad">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full bg-brand hover:bg-brand-dark text-white h-11">
          {busy && <Loader2 className="animate-spin" />}
          Track
        </Button>
      </form>

      {g && (
        <Card className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono font-bold text-brand">{g.id}</p>
              <p className="text-sm text-muted-foreground">
                {g.category} · {wardName(g.wardId)} · {fmtDate(g.createdAt)}
              </p>
            </div>
            <StatusBadge status={g.status} />
          </div>
          <p className="text-sm whitespace-pre-wrap">{g.description}</p>
          {g.attachments.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {g.attachments.map((a) => (
                <li key={a.url}>
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-brand hover:underline">
                    <FileText className="h-3.5 w-3.5" />
                    {a.name}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <div className="rounded-lg bg-brand-bg border border-brand/20 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand mb-1">Panchayat reply</p>
            <p className="text-sm whitespace-pre-wrap">{g.reply || "No reply yet. Please check back soon."}</p>
          </div>
        </Card>
      )}
    </div>
  )
}
