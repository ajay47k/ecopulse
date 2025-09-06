"use client"

import { useActivities } from "@/hooks/use-activities"
import { DashboardNav } from "@/components/dashboard/dashboard-nav"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { CO2Chart } from "@/components/dashboard/co2-chart"
import { ActivityBreakdown } from "@/components/dashboard/activity-breakdown"
import { RecentActivities } from "@/components/dashboard/recent-activities"
import { AIAssistant } from "@/components/dashboard/ai-assistant"
import { AuthGuard } from "@/components/auth/auth-guard"

export default function DashboardPage() {
  const { data, loading, error } = useActivities(7)

  if (loading) {
    return (
      <AuthGuard>
        <div className="min-h-screen">
          <DashboardNav />
          <div className="container py-6">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </div>
        </div>
      </AuthGuard>
    )
  }

  if (error) {
    return (
      <AuthGuard>
        <div className="min-h-screen">
          <DashboardNav />
          <div className="container py-6">
            <div className="text-center">
              <p className="text-destructive">Error: {error}</p>
            </div>
          </div>
        </div>
      </AuthGuard>
    )
  }

  if (!data) {
    return (
      <AuthGuard>
        <div className="min-h-screen">
          <DashboardNav />
          <div className="container py-6">
            <div className="text-center">
              <p className="text-muted-foreground">No data available</p>
            </div>
          </div>
        </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <DashboardNav />

        <main className="container py-6">
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-balance">Welcome back, {data.user.name}</h1>
              <p className="text-muted-foreground text-pretty">
                Here's your carbon footprint overview for the past week
              </p>
            </div>

            <StatsCards activities={data.activities} co2Summary={data.co2Summary} />

            <div className="grid gap-6 lg:grid-cols-2">
              <CO2Chart data={data.co2Summary} />
              <ActivityBreakdown activities={data.activities} />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <RecentActivities activities={data.activities} />
              <AIAssistant userActivities={data.activities} />
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}
