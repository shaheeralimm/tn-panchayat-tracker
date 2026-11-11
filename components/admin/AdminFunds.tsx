"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Field, Select } from "@/components/ui/field"
import { FUND_SOURCES, type Expense, type FundReceived } from "@/lib/types"
import { WARDS, wardName } from "@/lib/wards"
import { fmtDate, inr } from "@/lib/utils"

type Kind = "fund" | "expense"

function EntryForm({ kind }: { kind: Kind }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setBusy(true)
    setError("")
    const body = { kind, ...Object.fromEntries(new FormData(form)) }
    const res = await fetch("/api/admin/funds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null)
    setBusy(false)
    if (res?.ok) {
      form.reset()
      router.refresh()
    } else setError((await res?.json().catch(() => null))?.error ?? "Could not save.")
  }

  return (
    <Card className="p-5">
      <h2 className="font-display text-lg font-bold mb-4">{kind === "fund" ? "Add funds received" : "Add expense"}</h2>
      <form onSubmit={onSubmit} className="grid sm:grid-cols-2 gap-4">
        <Field label="Date"><Input name="date" type="date" required /></Field>
        <Field label="Amount (₹)"><Input name="amount" type="number" min={1} step={1} required inputMode="numeric" /></Field>
        {kind === "fund" ? (
          <>
            <Field label="Source">
              <Select name="source" required defaultValue="">
                <option value="" disabled>Select source</option>
                {FUND_SOURCES.map((s) => <option key={s}>{s}</option>)}
              </Select>
            </Field>
            <Field label="Scheme / head"><Input name="scheme" maxLength={120} placeholder="e.g. 15th Finance Commission grant" /></Field>
          </>
        ) : (
          <>
            <Field label="Work"><Input name="work" required maxLength={160} placeholder="e.g. Road repair, Kariyasolai" /></Field>
            <Field label="Status">
              <Select name="status" defaultValue="completed">
                <option value="planned">planned</option>
                <option value="ongoing">ongoing</option>
                <option value="completed">completed</option>
              </Select>
            </Field>
          </>
        )}
        <Field label="Ward">
          <Select name="wardId" defaultValue="">
            <option value="">Whole panchayat</option>
            {WARDS.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </Select>
        </Field>
        <Field label="Note (optional)"><Input name="note" maxLength={300} /></Field>
        {error && <p role="alert" className="sm:col-span-2 text-sm text-bad">{error}</p>}
        <div className="sm:col-span-2">
          <Button type="submit" disabled={busy} className="bg-brand hover:bg-brand-dark text-white">Add</Button>
        </div>
      </form>
    </Card>
  )
}

function Table({ kind, rows }: { kind: Kind; rows: (FundReceived | Expense)[] }) {
  const router = useRouter()
  async function del(id: string) {
    if (!confirm("Delete this entry?")) return
    await fetch("/api/admin/funds", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id }),
    })
    router.refresh()
  }
  return (
    <div className="overflow-x-auto rounded-xl border bg-white">
      <table className="w-full text-sm">
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t first:border-t-0">
              <td className="px-3 py-2 whitespace-nowrap">{fmtDate(r.date)}</td>
              <td className="px-3 py-2">{"source" in r ? `${r.source}${r.scheme ? ` · ${r.scheme}` : ""}` : r.work}</td>
              <td className="px-3 py-2">{wardName(r.wardId)}</td>
              <td className="px-3 py-2 text-right font-medium whitespace-nowrap">{inr(r.amount)}</td>
              <td className="px-3 py-2 text-right">
                <button onClick={() => del(r.id)} aria-label="Delete entry" className="text-bad hover:opacity-70"><Trash2 className="h-4 w-4" /></button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="px-3 py-6 text-center text-muted-foreground">Nothing yet.</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

export function AdminFunds({ funds, expenses }: { funds: FundReceived[]; expenses: Expense[] }) {
  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-4"><EntryForm kind="fund" /><Table kind="fund" rows={funds} /></div>
      <div className="space-y-4"><EntryForm kind="expense" /><Table kind="expense" rows={expenses} /></div>
    </div>
  )
}
