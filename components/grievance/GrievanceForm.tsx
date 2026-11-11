"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, Select, Textarea } from "@/components/ui/field"
import { Card } from "@/components/ui/card"
import { CATEGORIES } from "@/lib/types"
import { WARDS } from "@/lib/wards"

const MAX_FILES = 3
const MAX_TOTAL = 4 * 1024 * 1024

export function GrievanceForm() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [doneId, setDoneId] = useState("")

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")
    const form = e.currentTarget
    const data = new FormData(form)

    // Quick client-side check; the server validates again.
    const files = data.getAll("files").filter((f): f is File => f instanceof File && f.size > 0)
    if (files.length > MAX_FILES) return setError(`Attach at most ${MAX_FILES} files.`)
    if (files.reduce((n, f) => n + f.size, 0) > MAX_TOTAL) return setError("Attachments must total 4 MB or less.")

    setBusy(true)
    try {
      const res = await fetch("/api/grievances", { method: "POST", body: data })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) setError(json.error ?? "Something went wrong. Please try again.")
      else setDoneId(json.id)
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  if (doneId)
    return (
      <Card className="p-8 text-center space-y-4">
        <CheckCircle2 className="h-12 w-12 text-good mx-auto" />
        <h2 className="font-display text-2xl font-bold">Grievance submitted</h2>
        <p className="text-muted-foreground">Save this reference ID. You need it with your mobile number to track the reply.</p>
        <p className="font-mono text-3xl font-bold tracking-wider text-brand select-all">{doneId}</p>
        <Link href="/grievance/track">
          <Button variant="outline">Track a grievance</Button>
        </Link>
      </Card>
    )

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Honeypot: hidden from people, filled by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="grid sm:grid-cols-2 gap-5">
        <Field label="Your name">
          <Input name="name" required maxLength={80} autoComplete="name" />
        </Field>
        <Field label="Mobile number" hint="Only the panchayat admin can see this.">
          <Input name="mobile" required type="tel" inputMode="numeric" autoComplete="tel" placeholder="98765 43210" />
        </Field>
        <Field label="Ward">
          <Select name="wardId" required defaultValue="">
            <option value="" disabled>Select your ward</option>
            {WARDS.map((w) => (
              <option key={w.id} value={w.id}>{w.number}. {w.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Category">
          <Select name="category" required defaultValue="">
            <option value="" disabled>Select a category</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Grievance" hint="Say what the problem is, where, and since when.">
        <Textarea name="description" required minLength={10} maxLength={2000} />
      </Field>

      <Field label="Attachments (optional)" hint="Up to 3 files: JPG, PNG, WebP or PDF. 4 MB in total.">
        <Input name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" className="h-auto py-2" />
      </Field>

      {error && <p role="alert" className="text-sm text-bad">{error}</p>}

      <Button type="submit" disabled={busy} className="w-full bg-brand hover:bg-brand-dark text-white h-11">
        {busy && <Loader2 className="animate-spin" />}
        {busy ? "Submitting..." : "Submit grievance"}
      </Button>
    </form>
  )
}
