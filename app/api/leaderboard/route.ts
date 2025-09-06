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

    // Get leaderboard data with user info
    const leaderboard = await db.query(`
      SELECT 
        l.user_id,
        l.score,
        l.streak,
        u.name,
        u.email,
        RANK() OVER (ORDER BY l.score DESC) as rank
      FROM leaderboard l
      JOIN users u ON l.user_id = u.id
      ORDER BY l.score DESC
      LIMIT 50
    `)

    // Get current user's rank and stats
    const userStats = await db.query(
      `
      SELECT 
        l.score,
        l.streak,
        RANK() OVER (ORDER BY l.score DESC) as rank
      FROM leaderboard l
      WHERE l.user_id = $1
    `,
      [user.id],
    )

    return NextResponse.json({
      leaderboard: leaderboard.rows,
      userStats: userStats.rows[0] || { score: 0, streak: 0, rank: null },
    })
  } catch (error) {
    console.error("Error fetching leaderboard:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
