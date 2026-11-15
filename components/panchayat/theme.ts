import { Droplets, GraduationCap, Lightbulb, Recycle, Route, type LucideIcon } from "lucide-react"
import type { FundSource, WorkCategory } from "@/lib/types"

/** Colour roles from the Civic Bento palette, one per fund source. */
export const SOURCE_STYLE: Record<FundSource, { short: string; dot: string; bar: string; text: string; chip: string; local: boolean }> = {
  "15th Finance Commission": { short: "15th FC", dot: "bg-primary", bar: "bg-primary", text: "text-primary", chip: "bg-primary-fixed text-on-primary-fixed-variant", local: false },
  MGNREGA: { short: "MGNREGA", dot: "bg-secondary", bar: "bg-secondary", text: "text-secondary", chip: "bg-secondary-container text-on-secondary-container", local: false },
  "State Finance Grant": { short: "State Grant", dot: "bg-tertiary-container", bar: "bg-tertiary-container", text: "text-tertiary", chip: "bg-tertiary-fixed text-tertiary", local: false },
  "Swachh Bharat": { short: "Swachh Bharat", dot: "bg-surface-tint", bar: "bg-surface-tint", text: "text-surface-tint", chip: "bg-surface-tint/15 text-surface-tint", local: false },
  "Own Tax Revenue": { short: "Own Revenue", dot: "bg-primary-container", bar: "bg-primary-container", text: "text-primary-container", chip: "bg-surface-variant text-on-surface-variant", local: true },
}

export const CATEGORY_ICON: Record<WorkCategory, { Icon: LucideIcon; color: string }> = {
  "Roads & Drainage": { Icon: Route, color: "text-primary" },
  "Drinking Water": { Icon: Droplets, color: "text-secondary" },
  Streetlights: { Icon: Lightbulb, color: "text-on-tertiary-container" },
  Sanitation: { Icon: Recycle, color: "text-on-secondary-fixed-variant" },
  "School/Anganwadi": { Icon: GraduationCap, color: "text-primary" },
}

/** Shared bento card surface. */
export const CARD = "bg-surface-container-lowest rounded-xl shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]"

import { Ellipsis, HeartPulse, House, Waves, Zap } from "lucide-react"
import type { GRIEVANCE_CATEGORIES } from "@/lib/types"

export const GRIEVANCE_ICON: Record<(typeof GRIEVANCE_CATEGORIES)[number], LucideIcon> = {
  "Water supply": Droplets,
  "Roads & streets": Route,
  "Street lights": Lightbulb,
  "Drainage & sanitation": Waves,
  "Waste & cleanliness": Recycle,
  Electricity: Zap,
  Health: HeartPulse,
  Education: GraduationCap,
  "Housing & schemes": House,
  Other: Ellipsis,
}
