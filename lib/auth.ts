import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import { DatabaseService } from "./database"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export interface User { 
  id: string
  email: string 
  name: string
  created_at: Date
}

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12)
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword)
  }

  static generateToken(userId: string): string {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" })
  }

  static verifyToken(token: string): { userId: string } | null {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string }
      return decoded
    } catch (error) {
      return null
    }
  }

  /**
   * Verifies a JWT token and returns the user object if valid, otherwise null.
   * @param token JWT token string
   */
  static async getUserFromToken(token: string): Promise<User | null> {
    const payload = this.verifyToken(token)
    if (!payload || !payload.userId) return null
    const user = await DatabaseService.getUserById(payload.userId)
    if (!user) return null
    // Map DB user to User interface if needed
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      created_at: user.created_at,
    }
  }

  static extractTokenFromRequest(request: Request): string | null {
    const authHeader = request.headers.get("authorization")
    if (authHeader && authHeader.startsWith("Bearer ")) {
      return authHeader.substring(7)
    }
    return null
  }

  static async register(name: string, email: string, password: string) {
    try {
      // Check if user already exists
      const existingUser = await DatabaseService.getUserByEmail(email)
      if (existingUser) {
        return { success: false, error: "User with this email already exists" }
      }

      // Hash password
      const hashedPassword = await this.hashPassword(password)

      // Create user
      const user = await DatabaseService.createUser( email,name, hashedPassword)

      // Generate token
      const token = this.generateToken(user.id)

      return {
        success: true,
        user: { id: user.id, name: user.name, email: user.email },
        token,
      }
    } catch (error) {
      console.error("Registration error:", error)
      return { success: false, error: "Failed to create user" }
    }
  }

  static async login(email: string, password: string) {
    // console.log("Login attempt for email:", email) // Debug log
    try {
      // Get user by email
      const user = await DatabaseService.getUserByEmail(email)

      if (!user) {
        return { success: false, error: "Invalid email or password" }
      }
      // console.log("User found:", user, "login with email:", email, "password:", password) // Debug log
      // Verify password
      const isValidPassword = await this.comparePassword(password, user.password_hash)
      if (!isValidPassword) {
        return { success: false, error: "Invalid email or password" }
      }

      // Generate token
      const token = this.generateToken(user.id)

      return {
        success: true,
        user: { id: user.id, name: user.name, email: user.email },
        token,
      }
    } catch (error) {
      console.error("Login error:", error)
      return { success: false, error: "Failed to authenticate user" }
    }
  }
}

export function verifyToken(token: string): { userId: string } | null {
  return AuthService.verifyToken(token)
}
