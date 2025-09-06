"use client"

import { PieChart, Pie, Cell } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Car, Utensils, Zap, ShoppingBag } from "lucide-react"

interface Activity {
  id: number
  type: string
  category: string
  co2_estimate: number
  created_at: string
}

interface ActivityBreakdownProps {
  activities: Activity[]
}

const typeIcons = {
  transport: Car,
  food: Utensils,
  energy: Zap,
  shopping: ShoppingBag,
}

const typeColors = {
  transport: "hsl(var(--chart-1))",
  food: "hsl(var(--chart-2))",
  energy: "hsl(var(--chart-3))",
  shopping: "hsl(var(--chart-4))",
}

const chartConfig = {
  transport: {
    label: "Transport",
    color: "hsl(var(--chart-1))",
  },
  food: {
    label: "Food",
    color: "hsl(var(--chart-2))",
  },
  energy: {
    label: "Energy",
    color: "hsl(var(--chart-3))",
  },
  shopping: {
    label: "Shopping",
    color: "hsl(var(--chart-4))",
  },
}

export function ActivityBreakdown({ activities }: ActivityBreakdownProps) {
  // Group activities by type and calculate CO2
  const breakdown = activities.reduce(
    (acc, activity) => {
      const type = activity.type
      if (!acc[type]) {
        acc[type] = { co2: 0, count: 0 }
      }
      acc[type].co2 += Number.parseFloat(activity.co2_estimate.toString())
      acc[type].count += 1
      return acc
    },
    {} as Record<string, { co2: number; count: number }>,
  )

  // Format data for pie chart
  const chartData = Object.entries(breakdown).map(([type, data]) => ({
    type,
    co2: data.co2,
    count: data.count,
    fill: typeColors[type as keyof typeof typeColors] || "hsl(var(--chart-5))",
  }))

  const totalCO2 = chartData.reduce((sum, item) => sum + item.co2, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">Activity Breakdown</CardTitle>
        <CardDescription className="text-pretty">CO₂ emissions by activity type</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <ChartContainer config={chartConfig} className="h-[200px]">
              <PieChart>
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie data={chartData} dataKey="co2" nameKey="type" innerRadius={60} strokeWidth={5}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
          </div>

          <div className="space-y-3">
            {chartData.map((item) => {
              const Icon = typeIcons[item.type as keyof typeof typeIcons]
              const percentage = totalCO2 > 0 ? (item.co2 / totalCO2) * 100 : 0

              return (
                <div key={item.type} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                  {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium capitalize">{item.type}</span>
                      <span className="text-sm text-muted-foreground">{percentage.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>{item.co2.toFixed(1)} kg CO₂</span>
                      <span>{item.count} activities</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
