"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"

interface Integration {
  id: string
  name: string
  description: string
  icon: string
  status: "available" | "coming_soon"
  category: string
  connected: boolean
  lastSync: string | null
}

export function useIntegrations() {
  const [data, setData] = useState<Integration[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = useAuth()

  const fetchIntegrations = async () => {
    if (!token) return

    try {
      setLoading(true)
      const response = await fetch("/api/integrations", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch integrations")
      }

      const result = await response.json()
      setData(result.integrations)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const toggleIntegration = async (integrationId: string, connect: boolean) => {
    if (!token) return false

    try {
      const response = await fetch("/api/integrations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          integrationId,
          action: connect ? "connect" : "disconnect",
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update integration")
      }

      await fetchIntegrations() // Refresh integrations data
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update integration")
      return false
    }
  }

  useEffect(() => {
    fetchIntegrations()
  }, [token])

  return { data, loading, error, toggleIntegration, refetch: fetchIntegrations }
}
