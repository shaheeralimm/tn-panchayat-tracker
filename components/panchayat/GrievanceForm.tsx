"use client"
import { useState } from "react"
import { Camera, Check, CheckCircle2, Copy, Loader2, MessageSquareText, Search, Send } from "lucide-react"
import { GRIEVANCE_CATEGORIES } from "@/lib/types"
import { validatePhoto } from "@/lib/grievance"
import { WARDS } from "@/lib/wards"
import { CARD, GRIEVANCE_ICON } from "./theme"

export const INPUT = "w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface text-body-md focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all placeholder:text-outline"

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-space-xs">
      <span className="text-label-md text-on-surface">{label}</span>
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
        <h2 className="font-display text-headline-md text-primary">Grievance filed successfully</h2>
        <p className="text-body-md text-on-surface-variant max-w-sm">Save your ticket ID. You can track every update with it, or with your mobile number.</p>
        <p className="font-mono text-headline-lg text-primary tracking-wider tabular-nums select-all">{ticket}</p>
        <div className="flex flex-wrap justify-center gap-space-sm">
          <button type="button" onClick={copy} className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-surface-container text-primary text-label-md hover:bg-surface-container-high transition-colors">
            {copied ? <Check className="size-4 text-secondary" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Copy ticket ID"}
          </button>
          <button type="button" onClick={() => onSubmitted(ticket)} className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-primary-container text-on-primary text-label-md hover:bg-primary transition-colors shadow-sm">
            <Search className="size-4" /> Track this ticket
          </button>
        </div>
        {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
      </div>
    )

  return (
    <div className={`${CARD} p-space-md md:p-space-lg shadow-sm`}>
      <div className="mb-space-md">
        <div className="flex items-center gap-2">
          <MessageSquareText className="size-6 text-primary" />
          <h2 className="font-display text-headline-md text-primary">Lodge Public Grievance</h2>
        </div>
        <p className="text-body-sm text-on-surface-variant mt-1">Your mobile number stays private. Grievances are routed to the Panchayat Secretary.</p>
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-space-md">
        {/* Honeypot: hidden from people, filled by bots. */}
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <Field label="Citizen full name">
          <input name="citizenName" required minLength={2} maxLength={80} autoComplete="name" placeholder="e.g. Ramesh Chandra Verma" className={INPUT} />
        </Field>
        <Field label="Mobile number" hint="Only panchayat officials can see this. Use it later to track your tickets.">
          <span className="relative flex items-center">
            <span className="absolute left-3 text-label-md text-on-surface-variant px-1.5 py-0.5 rounded bg-surface-container">+91</span>
            <input name="mobileNumber" required type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" className={`${INPUT} pl-16 tabular-nums`} />
          </span>
        </Field>
        <Field label="Panchayat ward & habitation">
          <select name="wardNumber" required defaultValue="" className={INPUT}>
            <option value="" disabled>Select your ward</option>
            {WARDS.map((w) => (
              <option key={w.number} value={w.number}>Ward {w.number} - {w.name}</option>
            ))}
          </select>
        </Field>

        <fieldset className="flex flex-col gap-space-xs">
          <legend className="text-label-md text-on-surface mb-space-xs">Public infrastructure category</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {GRIEVANCE_CATEGORIES.map((c, i) => {
              const Icon = GRIEVANCE_ICON[c]
              return (
                <label key={c} className="cursor-pointer">
                  <input type="radio" name="category" value={c} defaultChecked={i === 0} className="peer sr-only" />
                  <span className="p-2.5 rounded-lg bg-surface-container-low peer-checked:bg-primary-container peer-checked:text-on-primary text-on-surface text-center flex flex-col items-center gap-1 transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-primary/30">
                    <Icon className="size-[18px]" />
                    <span className="text-label-sm leading-tight">{c}</span>
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <Field label="Subject of grievance">
          <input name="subject" required minLength={5} maxLength={120} placeholder="Brief summary, e.g., Streetlight pole damaged near Anganwadi" className={INPUT} />
        </Field>
        <label className="flex flex-col gap-space-xs">
          <span className="flex justify-between items-center">
            <span className="text-label-md text-on-surface">Incident details &amp; exact landmark</span>
            <span className="text-label-sm text-on-surface-variant tabular-nums">{text.length} / 600 chars</span>
          </span>
          <textarea name="description" required minLength={10} maxLength={600} rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Specify landmark, duration of disruption, previous verbal complaints if any..." className="w-full p-3 rounded-lg bg-surface-container-low text-on-surface text-body-md focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all placeholder:text-outline resize-none" />
        </label>

        <div className="flex flex-col gap-space-xs">
          <span className="text-label-md text-on-surface">Photo evidence (optional)</span>
          <label className="p-space-md rounded-lg bg-surface-container-low flex flex-col items-center justify-center text-center group cursor-pointer hover:bg-surface-container transition-all focus-within:ring-2 focus-within:ring-primary/30">
            <span className="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary mb-2 shadow-sm group-hover:scale-105 transition-transform">
              <Camera className="size-6" />
            </span>
            <span className="text-label-md text-primary">{fileName || "Upload field image or capture live"}</span>
            <span className="text-body-sm text-on-surface-variant mt-0.5">JPEG, PNG or WebP up to 4 MB.</span>
            <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
          </label>
        </div>

        {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
        <button type="submit" disabled={busy} className="w-full h-12 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-label-lg font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all disabled:opacity-60 focus-visible:ring-[3px] focus-visible:ring-primary-container/25 outline-none">
          {busy ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
          {busy ? "Submitting..." : "Submit Grievance & Generate Ticket ID"}
        </button>
      </form>
    </div>
  )
}
