"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"

interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlocked: boolean
  requirement: {
    type: string
    value: number
  }
}

interface UserStats {
  daysTracked: number
  minDailyCo2: number
  streak: number
  leaderboardRank: number
}

interface AchievementsData {
  achievements: Achievement[]
  userStats: UserStats
}

export function useAchievements() {
  const [data, setData] = useState<AchievementsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = useAuth()

  useEffect(() => {
    if (!token) return

    const fetchAchievements = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/achievements", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          throw new Error("Failed to fetch achievements")
        }

        const result = await response.json()
        setData(result)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    fetchAchievements()
  }, [token])

  return { data, loading, error }
}
