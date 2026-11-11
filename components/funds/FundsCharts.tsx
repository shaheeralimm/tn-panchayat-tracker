"use client"

import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { FundsSummary } from "@/lib/funds"
import { inr } from "@/lib/utils"

const COLORS = ["#2563EB", "#15803D", "#F59E0B", "#7C3AED", "#6B7280"]
const lakh = (n: number) => (n >= 1e5 ? `${+(n / 1e5).toFixed(1)}L` : String(n))

function Empty() {
  return <p className="text-sm text-muted-foreground py-10 text-center">No data yet.</p>
}

export function FundsCharts({ s }: { s: FundsSummary }) {
  const wards = s.byWard.filter((w) => w.received || w.spent)
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader><CardTitle>Funds received by source</CardTitle></CardHeader>
        <CardContent className="h-72">
          {s.bySource.length === 0 ? <Empty /> : (
            <ResponsiveContainer>
              <PieChart>
                <Pie data={s.bySource} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {s.bySource.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Received vs spent by year</CardTitle></CardHeader>
        <CardContent className="h-72">
          {s.byYear.length === 0 ? <Empty /> : (
            <ResponsiveContainer>
              <BarChart data={s.byYear}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={lakh} />
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Legend />
                <Bar dataKey="received" name="Received" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="spent" name="Spent" fill="#15803D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Ward-wise funds (ward-specific entries only)</CardTitle></CardHeader>
        <CardContent className="h-80">
          {wards.length === 0 ? <Empty /> : (
            <ResponsiveContainer>
              <BarChart data={wards}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" interval={0} tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={lakh} />
                <Tooltip formatter={(v) => inr(Number(v))} />
                <Legend />
                <Bar dataKey="received" name="Received" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="spent" name="Spent" fill="#15803D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
