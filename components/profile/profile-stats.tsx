"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Activity, Zap, Trophy } from "lucide-react"
import { useProfile } from "@/hooks/use-profile"

export function ProfileStats() {
  const { data, loading } = useProfile()

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-eco-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Unable to load stats</p>
        </CardContent>
      </Card>
    )
  }

  const memberSince = new Date(data.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-eco-primary" />
          Your EcoPulse Stats
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-eco-light/20 rounded-lg">
            <div className="text-2xl font-bold text-eco-primary">{data.total_activities}</div>
            <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
              <Activity className="h-3 w-3" />
              Activities Tracked
            </div>
          </div>

          <div className="text-center p-3 bg-eco-light/20 rounded-lg">
            <div className="text-2xl font-bold text-eco-primary">{data.score}</div>
            <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
              <Zap className="h-3 w-3" />
              Eco Points
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Current Streak</span>
            <Badge variant="secondary">{data.streak} days</Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total CO2 Tracked</span>
            <Badge variant="outline">{data.total_co2.toFixed(1)} kg</Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Member Since
            </span>
            <span className="text-sm font-medium">{memberSince}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
