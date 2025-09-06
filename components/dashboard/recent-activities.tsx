"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Car, Utensils, Zap, ShoppingBag } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Activity {
  id: number
  type: string
  category: string
  data: any
  co2_estimate: number
  created_at: string
}

interface RecentActivitiesProps {
  activities: Activity[]
}

const typeIcons = {
  transport: Car,
  food: Utensils,
  energy: Zap,
  shopping: ShoppingBag,
}

const typeColors = {
  transport: "bg-blue-100 text-blue-800",
  food: "bg-green-100 text-green-800",
  energy: "bg-yellow-100 text-yellow-800",
  shopping: "bg-purple-100 text-purple-800",
}

export function RecentActivities({ activities }: RecentActivitiesProps) {
  const recentActivities = activities.slice(0, 5) // Show last 5 activities

  const getActivityDescription = (activity: Activity) => {
    const { type, category, data } = activity

    switch (type) {
      case "transport":
        return `${category} - ${data.distance || "N/A"}km`
      case "food":
        return `${category} meal${data.restaurant ? ` at ${data.restaurant}` : ""}`
      case "energy":
        return `${data.usage_kwh || "N/A"} kWh (${data.source || "unknown source"})`
      case "shopping":
        return `${data.items?.length || 0} items${data.shipping ? ` - ${data.shipping} shipping` : ""}`
      default:
        return category
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">Recent Activities</CardTitle>
        <CardDescription className="text-pretty">Your latest carbon footprint activities</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentActivities.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No activities recorded yet. Start tracking your carbon footprint!
            </p>
          ) : (
            recentActivities.map((activity) => {
              const Icon = typeIcons[activity.type as keyof typeof typeIcons]
              const colorClass = typeColors[activity.type as keyof typeof typeColors]

              return (
                <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg border">
                  <div className={`p-2 rounded-full ${colorClass}`}>{Icon && <Icon className="h-4 w-4" />}</div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium capitalize">{activity.type}</p>
                      <Badge variant="secondary" className="text-xs">
                        {Number.parseFloat(activity.co2_estimate.toString()).toFixed(1)} kg CO₂
                      </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground">{getActivityDescription(activity)}</p>

                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
