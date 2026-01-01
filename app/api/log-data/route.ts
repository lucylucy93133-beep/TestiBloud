import { type NextRequest, NextResponse } from "next/server"
import { appendFile } from "fs/promises"
import { join } from "path"

export async function POST(request: NextRequest) {
  try {
    const { type, data, timestamp } = await request.json()

    const logEntry = `[${timestamp}] ${type}: ${JSON.stringify(data)}\n`
    const logPath = join(process.cwd(), "user-data.txt")

    await appendFile(logPath, logEntry, "utf-8")

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error writing to log file:", error)
    return NextResponse.json({ success: false, error: "Failed to log data" }, { status: 500 })
  }
}
