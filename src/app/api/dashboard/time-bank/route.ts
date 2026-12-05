import { auth } from "@/lib/auth"
import { getTimeBank } from "@/lib/time-bank"
import { NextResponse } from "next/server"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const timeBank = await getTimeBank(session.user.id)
  return NextResponse.json(timeBank)
}
