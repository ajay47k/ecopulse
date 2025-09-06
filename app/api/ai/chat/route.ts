import { streamText } from "ai"
import { xai } from "@ai-sdk/xai"
import type { NextRequest } from "next/server"
import { verifyToken } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return new Response("Unauthorized", { status: 401 })
    }

    const user = verifyToken(token)
    if (!user) {
      return new Response("Invalid token", { status: 401 })
    }

    const { message, userActivities } = await request.json()

    if (!message) {
      return new Response("Message is required", { status: 400 })
    }

    // Create context from user's carbon footprint data
    const contextData = userActivities
      ? `
User's recent carbon footprint data:
${userActivities
  .map((activity: any) => `- ${activity.type}: ${activity.co2_amount}kg CO2 on ${activity.date}`)
  .join("\n")}
`
      : ""

    const result = streamText({
      model: xai("grok-4", {
        apiKey: process.env.XAI_API_KEY,
      }),
      prompt: message,
      system: `You are EcoPulse AI, a helpful carbon footprint reduction assistant. You help users understand and reduce their environmental impact.

${contextData}

Guidelines:
- Provide specific, actionable advice for reducing carbon footprint
- Reference the user's actual data when available
- Suggest eco-friendly alternatives for high-carbon activities
- Be encouraging and supportive about environmental goals
- Keep responses concise but informative
- Focus on practical tips that users can implement immediately`,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error("Error generating AI response:", error)
    return new Response("Failed to generate response", { status: 500 })
  }
}
