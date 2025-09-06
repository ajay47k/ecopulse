import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export interface Activity {
  id: string
  user_id: string
  type: string
  description: string
  co2_amount: number
  created_at: Date
}

export interface UserProfile {
  id: string
  email: string
  name: string
  total_co2: number
  points: number
  streak_days: number
  created_at: Date
}

export class DatabaseService {
  static async createUser(email: string, name: string, hashedPassword: string): Promise<UserProfile> {
    const result = await sql`
      INSERT INTO users (email, name, password_hash)
      VALUES (${email}, ${name}, ${hashedPassword})
      RETURNING id, email, name, total_co2, points, streak_days, created_at
    `
    return result[0] as UserProfile
  }

  static async getUserByEmail(email: string): Promise<(UserProfile & { password_hash: string }) | null> {
    const result = await sql`
      SELECT id, email, name, password_hash, total_co2, points, streak_days, created_at
      FROM users 
      WHERE email = ${email}
    `
    return (result[0] as UserProfile & { password_hash: string }) || null
  }

  static async getUserById(id: string): Promise<UserProfile | null> {
    const result = await sql`
      SELECT id, email, name, total_co2, points, streak_days, created_at
      FROM users 
      WHERE id = ${id}
    `
    return (result[0] as UserProfile) || null
  }

  /**
   * Returns an array of daily CO2 summaries for the last 7 days for the user.
   * Each item: { date: string, daily_co2: number, activity_count: number }
   */
  static async getUserCO2Summary(userId: string, days: number = 7): Promise<Array<{ date: string, daily_co2: number, activity_count: number }>> {
    // Inline days value directly into the INTERVAL string and use parameter binding only for userId
    const interval = `${days} days`;
    // const query = `
    //   SELECT
    //     to_char(created_at::date, 'YYYY-MM-DD') as date,
    //     COALESCE(SUM(co2_amount), 0) as daily_co2,
    //     COUNT(*) as activity_count
    //   FROM activities
    //   WHERE user_id = $1
    //     AND created_at >= NOW() - INTERVAL '${interval}'
    //   GROUP BY created_at::date
    //   ORDER BY date ASC
    // `;
    // const result = await sql(query, userId);
//  const result = await sql`
//   SELECT
//     to_char(created_at::date, 'YYYY-MM-DD') as date,
//     COALESCE(SUM(co2_amount), 0) as daily_co2,
//     COUNT(*) as activity_count
//   FROM activities
//   WHERE user_id = ${userId}
//     AND created_at >= NOW() - ${days + ' days'}::interval
//   GROUP BY created_at::date
//   ORDER BY date ASC
// `;

const result = await sql`
  SELECT
    to_char(created_at::date, 'YYYY-MM-DD') as date,
    COALESCE(SUM(co2_amount), 0) as daily_co2,
    COUNT(*) as activity_count
  FROM activities
  WHERE user_id = ${userId}
    AND created_at >= NOW() - ${days + ' days'}::interval
  GROUP BY created_at::date
  ORDER BY date ASC
`;

// const result = await sql
    // Fill in missing days with 0s
    const today = new Date();
    const summary: Array<{ date: string, daily_co2: number, activity_count: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const found = (result as any[]).find(r => r.date === dateStr);
      summary.push({
        date: dateStr,
        daily_co2: found ? Number(found.daily_co2) : 0,
        activity_count: found ? Number(found.activity_count) : 0,
      });
    }
    return summary;
  }

  static async updateUser(id: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    const setClause = Object.keys(updates)
      .map((key, index) => `${key} = $${index + 2}`)
      .join(", ")

    const values = [id, ...Object.values(updates)]

    const result = await sql`
      UPDATE users 
      SET ${sql.unsafe(setClause)}
      WHERE id = $1
      RETURNING id, email, name, total_co2, points, streak_days, created_at
    `.apply(null, values)

    return result[0] as UserProfile
  }

  static async getUserActivities(userId: string, limit = 10): Promise<Activity[]> {
    const result = await sql`
      SELECT id, user_id, type, description, co2_amount, created_at
      FROM activities 
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT ${limit}
    `
    return result as Activity[]
  }

  static async createActivity(userId: string, type: string, description: string, co2Amount: number): Promise<Activity> {
    const result = await sql`
      INSERT INTO activities (user_id, type, description, co2_amount)
      VALUES (${userId}, ${type}, ${description}, ${co2Amount})
      RETURNING id, user_id, type, description, co2_amount, created_at
    `
    return result[0] as Activity
  }

  static async getLeaderboard(limit = 10): Promise<UserProfile[]> {
    const result = await sql`
      SELECT id, email, name, total_co2, points, streak_days, created_at
      FROM users 
      ORDER BY points DESC, total_co2 ASC
      LIMIT ${limit}
    `
    return result as UserProfile[]
  }

  static async getUserStats(userId: string): Promise<{
    totalActivities: number
    weeklyActivities: number
    monthlyActivities: number
    totalCO2: number
    weeklyCO2: number
    monthlyCO2: number
  }> {
    const [totalStats, weeklyStats, monthlyStats] = await Promise.all([
      sql`
        SELECT 
          COUNT(*) as total_activities,
          COALESCE(SUM(co2_amount), 0) as total_co2
        FROM activities 
        WHERE user_id = ${userId}
      `,
      sql`
        SELECT 
          COUNT(*) as weekly_activities,
          COALESCE(SUM(co2_amount), 0) as weekly_co2
        FROM activities 
        WHERE user_id = ${userId} 
        AND created_at >= NOW() - INTERVAL '7 days'
      `,
      sql`
        SELECT 
          COUNT(*) as monthly_activities,
          COALESCE(SUM(co2_amount), 0) as monthly_co2
        FROM activities 
        WHERE user_id = ${userId} 
        AND created_at >= NOW() - INTERVAL '30 days'
      `,
    ])

    return {
      totalActivities: Number(totalStats[0]?.total_activities || 0),
      weeklyActivities: Number(weeklyStats[0]?.weekly_activities || 0),
      monthlyActivities: Number(monthlyStats[0]?.monthly_activities || 0),
      totalCO2: Number(totalStats[0]?.total_co2 || 0),
      weeklyCO2: Number(weeklyStats[0]?.weekly_co2 || 0),
      monthlyCO2: Number(monthlyStats[0]?.monthly_co2 || 0),
    }
  }
}

export class DatabaseManager {
  static async query(queryText: string, params: any[] = []): Promise<any[]> {
    return await sql(queryText, ...params)
  }

  static async transaction<T>(callback: (sql: typeof sql) => Promise<T>): Promise<T> {
    // Note: Neon doesn't have explicit transaction support in serverless
    // This is a simplified implementation
    return await callback(sql)
  }
}

// CO2 calculation utilities
export class CO2Calculator {
  static calculateTransportCO2(type: string, distance: number): number {
    const emissions = {
      car: 0.21, // kg CO2 per km
      bus: 0.089,
      train: 0.041,
      plane: 0.255,
      bike: 0,
      walk: 0,
    }
    return (emissions[type as keyof typeof emissions] || 0.21) * distance
  }

  static calculateEnergyCO2(type: string, amount: number): number {
    const emissions = {
      electricity: 0.5, // kg CO2 per kWh
      gas: 2.3, // kg CO2 per m³
      heating: 0.2, // kg CO2 per kWh
    }
    return (emissions[type as keyof typeof emissions] || 0.5) * amount
  }

  static calculateFoodCO2(type: string, servings: number): number {
    const emissions = {
      beef: 27, // kg CO2 per serving
      pork: 12.1,
      chicken: 6.9,
      fish: 6.1,
      vegetarian: 3.8,
      vegan: 1.5,
    }
    return (emissions[type as keyof typeof emissions] || 6.9) * servings
  }
}
