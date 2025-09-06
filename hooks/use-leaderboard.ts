"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"

interface LeaderboardEntry {
  user_id: number
  name: string
  email: string
  score: number
  streak: number
  rank: number
}

interface UserStats {
  score: number
  streak: number
  rank: number | null
}

interface LeaderboardData {
  leaderboard: LeaderboardEntry[]
  userStats: UserStats
}

export function useLeaderboard() {
  const [data, setData] = useState<LeaderboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = useAuth()

  useEffect(() => {
    if (!token) return

    const fetchLeaderboard = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/leaderboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          throw new Error("Failed to fetch leaderboard")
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

    fetchLeaderboard()
  }, [token])

  return { data, loading, error }
}
