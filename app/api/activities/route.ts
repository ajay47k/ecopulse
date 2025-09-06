import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"
import { AuthService } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, error: "No token provided" }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const user = await AuthService.getUserFromToken(token)

    if (!user) {
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const days = Number.parseInt(searchParams.get("days") || "7")

    // Get user activities and CO2 summary
    // console.log("Fetching activities for user:", user,user.id, "with limit:", limit, "and days:", days)
    const [activities, co2Summary] = await Promise.all([
      DatabaseService.getUserActivities(user.id, limit),
      DatabaseService.getUserCO2Summary(user.id, days),
    ])

    return NextResponse.json({
      success: true,
      data: {
        activities,
        co2Summary,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
    })
  } catch (error) {
    console.error("Activities API error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, error: "No token provided" }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const user = await AuthService.getUserFromToken(token)

    if (!user) {
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 })
    }

    const { type, category, data, co2Estimate } = await request.json()

    if (!type || !category || !data || co2Estimate === undefined) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    const activity = await DatabaseService.createActivity(user.id, type, category, data, co2Estimate)

    return NextResponse.json({
      success: true,
      data: activity,
    })
  } catch (error) {
    console.error("Create activity API error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
