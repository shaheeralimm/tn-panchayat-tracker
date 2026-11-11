import { CheckCircle2, Clock, XCircle, Inbox } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { GrievanceStatus } from "@/lib/types"

const MAP: Record<GrievanceStatus, { label: string; cls: string; Icon: typeof Clock }> = {
  received: { label: "Received", cls: "bg-gray-50 text-idle border-idle/20", Icon: Inbox },
  "in-progress": { label: "In Progress", cls: "bg-brand-bg text-brand border-brand/20", Icon: Clock },
  resolved: { label: "Resolved", cls: "bg-good-bg text-good border-good/20", Icon: CheckCircle2 },
  rejected: { label: "Rejected", cls: "bg-red-50 text-bad border-bad/20", Icon: XCircle },
}

export function StatusBadge({ status }: { status: GrievanceStatus }) {
  const { label, cls, Icon } = MAP[status]
  return (
    <Badge variant="outline" className={cls}>
      <Icon className="mr-1 h-3 w-3" />
      {label}
    </Badge>
  )
}
