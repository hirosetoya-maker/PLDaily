import { auth } from "@/lib/auth"
import { getHourlyWage, setHourlyWage } from "@/lib/queries/user"
import { hourlyWageSchema } from "@/lib/validations/user"
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const hourlyWage = await getHourlyWage(session.user.id)
  return NextResponse.json({ hourlyWage })
}

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
  const parsed = hourlyWageSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await setHourlyWage(session.user.id, parsed.data.hourlyWage)
  return NextResponse.json({ ok: true })
}
