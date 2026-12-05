import { sql } from "@/lib/db"

export async function getHourlyWage(userId: string): Promise<number | null> {
  const rows = await sql`SELECT hourly_wage FROM users WHERE id = ${userId}`
  return rows[0]?.hourly_wage != null ? Number(rows[0].hourly_wage) : null
}

export async function setHourlyWage(userId: string, wage: number | null): Promise<void> {
  await sql`UPDATE users SET hourly_wage = ${wage} WHERE id = ${userId}`
}
