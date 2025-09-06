import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"

// Mock API integrations data
const AVAILABLE_INTEGRATIONS = [
  {
    id: "google_maps",
    name: "Google Maps",
    description: "Track commute and travel data",
    icon: "🗺️",
    status: "available",
    category: "transportation",
  },
  {
    id: "uber",
    name: "Uber",
    description: "Monitor ride-sharing carbon footprint",
    icon: "🚗",
    status: "available",
    category: "transportation",
  },
  {
    id: "amazon",
    name: "Amazon Orders",
    description: "Track shipping and packaging impact",
    icon: "📦",
    status: "coming_soon",
    category: "shopping",
  },
  {
    id: "food_delivery",
    name: "Food Delivery",
    description: "Monitor food delivery carbon impact",
    icon: "🍔",
    status: "coming_soon",
    category: "food",
  },
  {
    id: "smart_meter",
    name: "Smart Energy Meter",
    description: "Track home electricity usage",
    icon: "⚡",
    status: "available",
    category: "energy",
  },
]

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = verifyToken(token)
    if (!user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    // In a real app, you'd fetch user's connected integrations from database
    // For now, we'll mock some connected integrations
    const userIntegrations = ["google_maps", "smart_meter"]

    const integrations = AVAILABLE_INTEGRATIONS.map((integration) => ({
      ...integration,
      connected: userIntegrations.includes(integration.id),
      lastSync: integration.connected ? new Date().toISOString() : null,
    }))

    return NextResponse.json({ integrations })
  } catch (error) {
    console.error("Error fetching integrations:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = verifyToken(token)
    if (!user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { integrationId, action } = await request.json()

    if (!integrationId || !action) {
      return NextResponse.json({ error: "Integration ID and action are required" }, { status: 400 })
    }

    // Mock integration connection/disconnection
    // In a real app, you'd handle OAuth flows and store credentials

    return NextResponse.json({
      message: `Integration ${action === "connect" ? "connected" : "disconnected"} successfully`,
      integrationId,
      action,
    })
  } catch (error) {
    console.error("Error managing integration:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
