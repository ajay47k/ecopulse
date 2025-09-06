"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingDown, TrendingUp, Target, Leaf } from "lucide-react"

interface Activity {
  id: number
  type: string
  category: string
  co2_estimate: number
  created_at: string
}

interface CO2Summary {
  date: string
  daily_co2: number
  activity_count: number
}

interface StatsCardsProps {
  activities: Activity[]
  co2Summary: CO2Summary[]
}

export function StatsCards({ activities, co2Summary }: StatsCardsProps) {
  // Calculate stats
  const totalCO2 = co2Summary.reduce((sum, day) => sum + Number.parseFloat(day.daily_co2.toString()), 0)
  const avgDailyCO2 = co2Summary.length > 0 ? totalCO2 / co2Summary.length : 0
  const todayCO2 =
    co2Summary.length > 0 ? Number.parseFloat(co2Summary[co2Summary.length - 1]?.daily_co2.toString() || "0") : 0
  const yesterdayCO2 =
    co2Summary.length > 1 ? Number.parseFloat(co2Summary[co2Summary.length - 2]?.daily_co2.toString() || "0") : 0

  // Calculate trend
  const trend = yesterdayCO2 > 0 ? ((todayCO2 - yesterdayCO2) / yesterdayCO2) * 100 : 0
  const isImproving = trend < 0

  // Calculate trees equivalent (1 tree absorbs ~22kg CO2 per year)
  const treesEquivalent = totalCO2 / 22

  // Daily goal (example: 40kg CO2 per day)
  const dailyGoal = 40
  const goalProgress = dailyGoal > 0 ? Math.min(((dailyGoal - avgDailyCO2) / dailyGoal) * 100, 100) : 0

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Today's CO₂</CardTitle>
          <Leaf className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{todayCO2.toFixed(1)} kg</div>
          <p className="text-xs text-muted-foreground">
            {isImproving ? (
              <span className="text-green-600 flex items-center gap-1">
                <TrendingDown className="h-3 w-3" />
                {Math.abs(trend).toFixed(1)}% better
              </span>
            ) : trend > 0 ? (
              <span className="text-red-600 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {trend.toFixed(1)}% higher
              </span>
            ) : (
              <span className="text-muted-foreground">No change from yesterday</span>
            )}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Weekly Average</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{avgDailyCO2.toFixed(1)} kg</div>
          <p className="text-xs text-muted-foreground">Daily average over {co2Summary.length} days</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Goal Progress</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{goalProgress.toFixed(0)}%</div>
          <p className="text-xs text-muted-foreground">
            {avgDailyCO2 <= dailyGoal ? "Meeting" : "Above"} daily goal of {dailyGoal}kg
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Trees Equivalent</CardTitle>
          <Leaf className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{treesEquivalent.toFixed(1)}</div>
          <p className="text-xs text-muted-foreground">Trees needed to offset weekly CO₂</p>
        </CardContent>
      </Card>
    </div>
  )
}
