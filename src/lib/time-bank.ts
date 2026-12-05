import { sql } from "@/lib/db"
import { toJSTDateString } from "@/lib/utils"

// 1日あたりの目安額（固定）。これより少なく使えた分だけ時間貯金が増える。
export const DAILY_BUDGET = 3000

export type TimeBank = {
  hourlyWage: number | null
  month: string
  dailyBudget: number
  totalSavedYen: number
  hoursBanked: number | null
}

function jstNow(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" }))
}

// 「時間貯金」= 1日あたりの目安額（固定 ¥3,000）より少なく使えた日の差額を
// 時給で割って、浮いた時間として月初から積み上げたもの。
// 使いすぎた日はマイナスになり、無駄遣いした分だけ時間貯金が減る。
export async function getTimeBank(userId: string): Promise<TimeBank> {
  const now = jstNow()
  const year = now.getFullYear()
  const month = now.getMonth()
  const daysElapsed = now.getDate()

  const monthStart = toJSTDateString(new Date(year, month, 1))
  const today = toJSTDateString(now)

  const [userRows, expenseRows] = await Promise.all([
    sql`SELECT hourly_wage FROM users WHERE id = ${userId}`,
    sql`
      SELECT date::text as date, SUM(amount)::bigint as total
      FROM expenses
      WHERE user_id = ${userId} AND date >= ${monthStart}::date AND date <= ${today}::date
      GROUP BY date
    `,
  ])

  const hourlyWage = userRows[0]?.hourly_wage != null ? Number(userRows[0].hourly_wage) : null

  const spentByDate = new Map<string, number>()
  for (const r of expenseRows) spentByDate.set(r.date as string, Number(r.total))

  let totalSavedYen = 0
  for (let d = 1; d <= daysElapsed; d++) {
    const dateStr = toJSTDateString(new Date(year, month, d))
    const spent = spentByDate.get(dateStr) ?? 0
    totalSavedYen += DAILY_BUDGET - spent
  }

  return {
    hourlyWage,
    month: `${year}-${String(month + 1).padStart(2, "0")}`,
    dailyBudget: DAILY_BUDGET,
    totalSavedYen,
    hoursBanked: hourlyWage && hourlyWage > 0 ? totalSavedYen / hourlyWage : null,
  }
}
