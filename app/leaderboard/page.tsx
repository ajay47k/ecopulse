"use client"

import { DashboardNav } from "@/components/dashboard/dashboard-nav"
import { LeaderboardCard } from "@/components/gamification/leaderboard-card"
import { AchievementsCard } from "@/components/gamification/achievements-card"
import { AuthGuard } from "@/components/auth/auth-guard"

export default function LeaderboardPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <DashboardNav />

        <main className="container py-6">
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-balance">Leaderboard & Achievements</h1>
              <p className="text-muted-foreground text-pretty">
                See how you rank among eco-warriors and unlock achievements
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <LeaderboardCard />
              <AchievementsCard />
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}
