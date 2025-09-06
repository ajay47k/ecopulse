"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Award, Lock } from "lucide-react"
import { useAchievements } from "@/hooks/use-achievements"

export function AchievementsCard() {
  const { data, loading, error } = useAchievements()

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-eco-primary" />
            Achievements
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
            <Award className="h-5 w-5 text-eco-primary" />
            Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Unable to load achievements</p>
        </CardContent>
      </Card>
    )
  }

  const unlockedCount = data.achievements.filter((a) => a.unlocked).length

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5 text-eco-primary" />
          Achievements
          <Badge variant="secondary" className="ml-auto">
            {unlockedCount}/{data.achievements.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {data.achievements.map((achievement) => (
          <div
            key={achievement.id}
            className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
              achievement.unlocked ? "bg-eco-light/20 border border-eco-primary/20" : "bg-gray-50 opacity-60"
            }`}
          >
            <div className="text-2xl">
              {achievement.unlocked ? achievement.icon : <Lock className="h-6 w-6 text-gray-400" />}
            </div>
            <div className="flex-1">
              <div className="font-medium text-sm">{achievement.name}</div>
              <div className="text-xs text-muted-foreground">{achievement.description}</div>
            </div>
            {achievement.unlocked && (
              <Badge variant="default" className="bg-eco-primary">
                Unlocked
              </Badge>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
