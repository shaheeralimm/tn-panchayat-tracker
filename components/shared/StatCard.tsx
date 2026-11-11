import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export function StatCard({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "good" | "brand" | "bad" }) {
  const color = tone === "good" ? "text-good" : tone === "bad" ? "text-bad" : tone === "brand" ? "text-brand" : "text-foreground"
  return (
    <Card className="p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={cn("font-display text-3xl font-bold mt-1", color)}>{value}</p>
      {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
    </Card>
  )
}
