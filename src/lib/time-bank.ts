import { sql } from "@/lib/db"
import { toJSTDateString } from "@/lib/utils"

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

// 「時間貯金」= 1日あたりの使える額（支出ペースと同じ基準: (収入-固定費)/日数）より
// 少なく使えた日の差額を時給で割って、浮いた時間として月初から積み上げたもの。
// 使いすぎた日はマイナスになり、無駄遣いした分だけ時間貯金が減る。
export async function getTimeBank(userId: string): Promise<TimeBank> {
  const now = jstNow()
  const year = now.getFullYear()
  const month = now.getMonth()
  const daysElapsed = now.getDate()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const monthStart = toJSTDateString(new Date(year, month, 1))
  const monthEnd = toJSTDateString(new Date(year, month + 1, 0))
  const today = toJSTDateString(now)

  const [userRows, expenseRows, incomeRows, fixedRows] = await Promise.all([
    sql`SELECT hourly_wage FROM users WHERE id = ${userId}`,
    sql`
      SELECT date::text as date, SUM(amount)::bigint as total
      FROM expenses
      WHERE user_id = ${userId} AND date >= ${monthStart}::date AND date <= ${today}::date
      GROUP BY date
    `,
    sql`
      SELECT COALESCE(SUM(amount), 0)::bigint as total
      FROM income
      WHERE user_id = ${userId} AND date >= ${monthStart}::date AND date <= ${monthEnd}::date
    `,
    sql`
      SELECT COALESCE(SUM(amount), 0)::bigint as total
      FROM fixed_expenses
      WHERE user_id = ${userId} AND is_active = true AND deleted_at IS NULL
    `,
  ])

  const hourlyWage = userRows[0]?.hourly_wage != null ? Number(userRows[0].hourly_wage) : null
  const monthlyIncome = Number(incomeRows[0]?.total ?? 0)
  const fixedTotal = Number(fixedRows[0]?.total ?? 0)
  const dailyBudget = (monthlyIncome - fixedTotal) / daysInMonth

  const spentByDate = new Map<string, number>()
  for (const r of expenseRows) spentByDate.set(r.date as string, Number(r.total))

  let totalSavedYen = 0
  for (let d = 1; d <= daysElapsed; d++) {
    const dateStr = toJSTDateString(new Date(year, month, d))
    const spent = spentByDate.get(dateStr) ?? 0
    totalSavedYen += dailyBudget - spent
  }

  return {
    hourlyWage,
    month: `${year}-${String(month + 1).padStart(2, "0")}`,
    dailyBudget,
    totalSavedYen,
    hoursBanked: hourlyWage && hourlyWage > 0 ? totalSavedYen / hourlyWage : null,
  }
}
