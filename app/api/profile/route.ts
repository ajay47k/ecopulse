import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { DatabaseManager } from "@/lib/database"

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

    const db = new DatabaseManager()

    // Get user profile with stats
    const profile = await db.query(
      `
      SELECT 
        u.id,
        u.name,
        u.email,
        u.created_at,
        COUNT(a.id) as total_activities,
        COALESCE(SUM(a.co2_amount), 0) as total_co2,
        COALESCE(l.score, 0) as score,
        COALESCE(l.streak, 0) as streak
      FROM users u
      LEFT JOIN activities a ON u.id = a.user_id
      LEFT JOIN leaderboard l ON u.id = l.user_id
      WHERE u.id = $1
      GROUP BY u.id, u.name, u.email, u.created_at, l.score, l.streak
    `,
      [user.id],
    )

    if (profile.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ profile: profile.rows[0] })
  } catch (error) {
    console.error("Error fetching profile:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = verifyToken(token)
    if (!user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { name, email } = await request.json()

    if (!name || !email) {
      return NextResponse.json({ error: "Name and email are required" }, { status: 400 })
    }

    const db = new DatabaseManager()

    // Update user profile
    const result = await db.query(
      `
      UPDATE users 
      SET name = $1, email = $2, updated_at = NOW()
      WHERE id = $3
      RETURNING id, name, email, created_at
    `,
      [name, email, user.id],
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Profile updated successfully",
      user: result.rows[0],
    })
  } catch (error) {
    console.error("Error updating profile:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
