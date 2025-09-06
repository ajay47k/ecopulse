"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, Medal, Award, TrendingUp } from "lucide-react"
import { useLeaderboard } from "@/hooks/use-leaderboard"

export function LeaderboardCard() {
  const { data, loading, error } = useLeaderboard()

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-eco-primary" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-eco-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-eco-primary" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Unable to load leaderboard</p>
        </CardContent>
      </Card>
    )
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-4 w-4 text-yellow-500" />
    if (rank === 2) return <Medal className="h-4 w-4 text-gray-400" />
    if (rank === 3) return <Award className="h-4 w-4 text-amber-600" />
    return <span className="text-sm font-medium text-muted-foreground">#{rank}</span>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-eco-primary" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* User's current position */}
        {data.userStats.rank && (
          <div className="bg-eco-light/20 rounded-lg p-3 border border-eco-primary/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getRankIcon(data.userStats.rank)}
                <span className="font-medium">Your Position</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-eco-primary">{data.userStats.score} pts</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {data.userStats.streak} day streak
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Top performers */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">Top Performers</h4>
          {data.leaderboard.slice(0, 5).map((entry) => (
            <div key={entry.user_id} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                {getRankIcon(entry.rank)}
                <div>
                  <div className="font-medium text-sm">{entry.name}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    {entry.streak} day streak
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-eco-primary">{entry.score}</div>
                <div className="text-xs text-muted-foreground">points</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
