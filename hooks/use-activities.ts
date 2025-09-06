"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"

interface Activity {
  id: number
  user_id: number
  type: string
  category: string
  data: any
  co2_estimate: number
  created_at: string
}

interface CO2Summary {
  date: string
  daily_co2: number
  activity_count: number
}

interface ActivitiesData {
  activities: Activity[]
  co2Summary: CO2Summary[]
  user: {
    id: number
    name: string
    email: string
  }
}

export function useActivities(days = 7) {
  const [data, setData] = useState<ActivitiesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = useAuth()

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    const fetchActivities = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/activities?days=${days}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const result = await response.json()

        if (result.success) {
          setData(result.data)
          setError(null)
        } else {
          setError(result.error || "Failed to fetch activities")
        }
      } catch (err) {
        setError("Network error occurred")
      } finally {
        setLoading(false)
      }
    }

    fetchActivities()
  }, [token, days])

  const addActivity = async (type: string, category: string, data: any, co2Estimate: number) => {
    if (!token) return { success: false, error: "Not authenticated" }

    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type, category, data, co2Estimate }),
      })

      const result = await response.json()

      if (result.success) {
        // Refresh activities data
        const refreshResponse = await fetch(`/api/activities?days=${days}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const refreshResult = await refreshResponse.json()
        if (refreshResult.success) {
          setData(refreshResult.data)
        }
      }

      return result
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  return { data, loading, error, addActivity }
}
