import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { DatabaseManager } from "@/lib/database"

const ACHIEVEMENTS = [
  {
    id: "first_week",
    name: "First Week",
    description: "Complete your first week of tracking",
    icon: "🌱",
    requirement: { type: "days_tracked", value: 7 },
  },
  {
    id: "low_carbon_day",
    name: "Low Carbon Day",
    description: "Keep daily CO2 under 10kg",
    icon: "🍃",
    requirement: { type: "daily_co2_under", value: 10 },
  },
  {
    id: "streak_master",
    name: "Streak Master",
    description: "Maintain a 7-day eco-friendly streak",
    icon: "🔥",
    requirement: { type: "streak", value: 7 },
  },
  {
    id: "carbon_saver",
    name: "Carbon Saver",
    description: "Reduce weekly CO2 by 20%",
    icon: "💚",
    requirement: { type: "weekly_reduction", value: 20 },
  },
  {
    id: "eco_champion",
    name: "Eco Champion",
    description: "Reach top 10 on leaderboard",
    icon: "🏆",
    requirement: { type: "leaderboard_rank", value: 10 },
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

    const db = new DatabaseManager()

    // Get user's activity stats for achievement checking
    const stats = await db.query(
      `
      SELECT 
        COUNT(DISTINCT DATE(created_at)) as days_tracked,
        MIN(co2_amount) as min_daily_co2,
        AVG(co2_amount) as avg_co2
      FROM activities 
      WHERE user_id = $1 
      AND created_at >= NOW() - INTERVAL '30 days'
    `,
      [user.id],
    )

    const leaderboardRank = await db.query(
      `
      SELECT RANK() OVER (ORDER BY score DESC) as rank
      FROM leaderboard
      WHERE user_id = $1
    `,
      [user.id],
    )

    const userStreak = await db.query(
      `
      SELECT streak FROM leaderboard WHERE user_id = $1
    `,
      [user.id],
    )

    const userStats = {
      daysTracked: stats.rows[0]?.days_tracked || 0,
      minDailyCo2: stats.rows[0]?.min_daily_co2 || 999,
      streak: userStreak.rows[0]?.streak || 0,
      leaderboardRank: leaderboardRank.rows[0]?.rank || 999,
    }

    // Check which achievements are unlocked
    const unlockedAchievements = ACHIEVEMENTS.filter((achievement) => {
      switch (achievement.requirement.type) {
        case "days_tracked":
          return userStats.daysTracked >= achievement.requirement.value
        case "daily_co2_under":
          return userStats.minDailyCo2 <= achievement.requirement.value
        case "streak":
          return userStats.streak >= achievement.requirement.value
        case "leaderboard_rank":
          return userStats.leaderboardRank <= achievement.requirement.value
        default:
          return false
      }
    })

    return NextResponse.json({
      achievements: ACHIEVEMENTS.map((achievement) => ({
        ...achievement,
        unlocked: unlockedAchievements.some((unlocked) => unlocked.id === achievement.id),
      })),
      userStats,
    })
  } catch (error) {
    console.error("Error fetching achievements:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
