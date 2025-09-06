"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"

interface ProfileData {
  id: number
  name: string
  email: string
  created_at: string
  total_activities: number
  total_co2: number
  score: number
  streak: number
}

export function useProfile() {
  const [data, setData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = useAuth()

  const fetchProfile = async () => {
    if (!token) return

    try {
      setLoading(true)
      const response = await fetch("/api/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch profile")
      }

      const result = await response.json()
      setData(result.profile)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (name: string, email: string) => {
    if (!token) return false

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email }),
      })

      if (!response.ok) {
        throw new Error("Failed to update profile")
      }

      await fetchProfile() // Refresh profile data
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile")
      return false
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [token])

  return { data, loading, error, updateProfile, refetch: fetchProfile }
}
