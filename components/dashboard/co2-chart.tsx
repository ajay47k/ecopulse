"use client"

import { Area, AreaChart, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface CO2ChartProps {
  data: Array<{
    date: string
    daily_co2: number
    activity_count: number
  }>
}

const chartConfig = {
  daily_co2: {
    label: "CO₂ Emissions",
    color: "hsl(var(--chart-1))",
  },
}

export function CO2Chart({ data }: CO2ChartProps) {
  // Format data for chart
  const chartData = data
    .map((item) => ({
      date: new Date(item.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      co2: Number.parseFloat(item.daily_co2.toString()),
      activities: item.activity_count,
    }))
    .reverse() // Show oldest to newest

  const totalCO2 = data.reduce((sum, item) => sum + Number.parseFloat(item.daily_co2.toString()), 0)
  const avgCO2 = data.length > 0 ? totalCO2 / data.length : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">Daily CO₂ Emissions</CardTitle>
        <CardDescription className="text-pretty">
          Your carbon footprint over the last {data.length} days
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total CO₂</p>
            <p className="text-2xl font-bold text-chart-1">{totalCO2.toFixed(1)} kg</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Daily Average</p>
            <p className="text-2xl font-bold text-chart-2">{avgCO2.toFixed(1)} kg</p>
          </div>
        </div>

        <ChartContainer config={chartConfig} className="h-[200px]">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="fillCO2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-daily_co2)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-daily_co2)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
            <Area
              dataKey="co2"
              type="monotone"
              fill="url(#fillCO2)"
              fillOpacity={0.4}
              stroke="var(--color-daily_co2)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
