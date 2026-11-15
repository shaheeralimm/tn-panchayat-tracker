"use client"
import { useState } from "react"
import { Check, CheckCircle2, Copy, ImagePlus, Loader2, Search } from "lucide-react"
import { GRIEVANCE_CATEGORIES } from "@/lib/types"
import { validatePhoto } from "@/lib/grievance"
import { WARDS } from "@/lib/wards"
import { CARD, GRIEVANCE_ICON } from "./theme"

export const INPUT = "w-full h-11 bg-surface-container-lowest text-on-surface text-body-md px-3 rounded-lg border border-outline-variant outline-none focus:border-primary focus:ring-[3px] focus:ring-primary-container/15 placeholder:text-outline"

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-label-lg text-on-surface">{label}</span>
      {children}
      {hint && <span className="text-body-sm text-on-surface-variant">{hint}</span>}
    </label>
  )
}

export function GrievanceForm({ onSubmitted }: { onSubmitted: (ticketId: string) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [ticket, setTicket] = useState("")
  const [copied, setCopied] = useState(false)
  const [fileName, setFileName] = useState("")
  const [text, setText] = useState("")

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")
    const data = new FormData(e.currentTarget)
    const photo = data.get("photo")
    // Quick client-side check; the server validates again.
    const photoErr = validatePhoto(photo instanceof File && photo.size > 0 ? photo : null)
    if (photoErr) return setError(photoErr)
    setBusy(true)
    try {
      const res = await fetch("/api/grievances", { method: "POST", body: data })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) setError(json.error ?? "Something went wrong. Please try again.")
      else setTicket(json.ticketId)
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(ticket)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError("Could not copy. Select the ticket ID and copy it manually.")
    }
  }

  if (ticket)
    return (
      <div className={`${CARD} p-space-lg text-center flex flex-col items-center gap-space-md`}>
        <span className="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center"><CheckCircle2 className="size-7 text-secondary" /></span>
        <h2 className="font-display text-headline-md text-on-surface">Grievance submitted</h2>
        <p className="text-body-md text-on-surface-variant max-w-sm">Save your ticket ID. You can track every update with it, or with your mobile number.</p>
        <p className="font-display text-headline-lg text-primary tracking-wider tabular-nums select-all">{ticket}</p>
        <div className="flex flex-wrap justify-center gap-space-sm">
          <button type="button" onClick={copy} className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-surface-container-low text-on-surface text-label-lg hover:bg-surface-container transition-colors">
            {copied ? <Check className="size-4 text-secondary" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Copy ticket ID"}
          </button>
          <button type="button" onClick={() => onSubmitted(ticket)} className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-primary-container text-on-primary text-label-lg hover:bg-primary transition-colors">
            <Search className="size-4" /> Track this ticket
          </button>
        </div>
        {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
      </div>
    )

  return (
    <form onSubmit={onSubmit} className={`${CARD} p-space-lg flex flex-col gap-space-md`}>
      <div>
        <span className="text-label-sm text-primary uppercase font-bold tracking-wider">Directly routed to the Panchayat Secretary</span>
        <h2 className="font-display text-headline-sm text-on-surface">Lodge Public Grievance</h2>
      </div>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="grid sm:grid-cols-2 gap-space-md">
        <Field label="Your name">
          <input name="citizenName" required minLength={2} maxLength={80} autoComplete="name" className={INPUT} />
        </Field>
        <Field label="Mobile number" hint="Only panchayat officials can see this.">
          <div className="flex">
            <span className="h-11 px-3 flex items-center rounded-l-lg bg-surface-container text-on-surface-variant text-body-md border border-r-0 border-outline-variant">+91</span>
            <input name="mobileNumber" required type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" className={`${INPUT} rounded-l-none tabular-nums`} />
          </div>
        </Field>
        <Field label="Ward">
          <select name="wardNumber" required defaultValue="" className={INPUT}>
            <option value="" disabled>Select your ward</option>
            {WARDS.map((w) => (
              <option key={w.number} value={w.number}>Ward {w.number} · {w.name}</option>
            ))}
          </select>
        </Field>

      </div>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-label-lg text-on-surface mb-1.5">Public infrastructure category</legend>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-space-sm">
          {GRIEVANCE_CATEGORIES.map((c, i) => {
            const Icon = GRIEVANCE_ICON[c]
            return (
              <label key={c} className="cursor-pointer">
                <input type="radio" name="category" value={c} required={i === 0} className="peer sr-only" />
                <span className="flex flex-col items-center justify-center gap-1.5 h-[72px] px-2 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface-variant text-label-sm text-center transition-colors hover:bg-surface-container-low peer-checked:bg-primary-container peer-checked:text-on-primary peer-checked:border-primary-container peer-focus-visible:ring-[3px] peer-focus-visible:ring-primary-container/25">
                  <Icon className="size-5" /> {c}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>      <Field label="Incident details & exact landmark" hint={`${text.length} / 2000 characters. Say what the problem is, where, and since when.`}>
        <textarea name="description" required minLength={10} maxLength={2000} rows={4} value={text} onChange={(e) => setText(e.target.value)} className={`${INPUT} h-auto py-2.5 resize-y`} />
      </Field>
      <Field label="Photo evidence (optional)" hint="JPG, PNG or WebP, up to 4 MB.">
        <span className="flex items-center gap-3 px-3 h-11 rounded-lg border border-dashed border-outline-variant bg-surface-container-low cursor-pointer hover:bg-surface-container text-body-md text-on-surface-variant">
          <ImagePlus className="size-4 text-primary shrink-0" />
          <span className="truncate">{fileName || "Choose a photo"}</span>
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
        </span>
      </Field>
      {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
      <button type="submit" disabled={busy} className="h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-primary-container text-on-primary text-label-lg hover:bg-primary transition-colors disabled:opacity-60 focus-visible:ring-[3px] focus-visible:ring-primary-container/25 outline-none">
        {busy && <Loader2 className="size-4 animate-spin" />}
        {busy ? "Submitting..." : "Submit Grievance & Generate Ticket ID"}
      </button>
    </form>
  )
}
