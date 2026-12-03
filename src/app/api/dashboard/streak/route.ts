import { auth } from "@/lib/auth"
import { getNoSpendStreak } from "@/lib/streak"
import { NextResponse } from "next/server"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const streak = await getNoSpendStreak(session.user.id)
  return NextResponse.json(streak)
}
