import { sql } from "@/lib/db"
import { getDailyPace } from "@/lib/pace"

// 1日あたりの目安額（固定）。この額との差で時間貯金を計算する。
export const DAILY_BUDGET = 3000

export type TimeBank = {
  hourlyWage: number | null
  month: string
  dailyBudget: number
  totalSavedYen: number
  hoursBanked: number | null
}

// 「時間貯金」= (目安額¥3,000 − 1日平均支出) × 今月の日数 で、
// 今のペースのまま1ヶ月過ごした場合の金額差を見積もり、それを時給で時間に換算したもの。
// 1日平均支出が目安額より高ければマイナス（無駄遣いした分、働く時間が増えた計算）になる。
export async function getTimeBank(userId: string): Promise<TimeBank> {
  const [userRows, pace] = await Promise.all([
    sql`SELECT hourly_wage FROM users WHERE id = ${userId}`,
    getDailyPace(userId),
  ])

  const hourlyWage = userRows[0]?.hourly_wage != null ? Number(userRows[0].hourly_wage) : null

  const diffPerDay = DAILY_BUDGET - pace.dailyAverageSoFar
  const totalSavedYen = diffPerDay * pace.daysInMonth

  return {
    hourlyWage,
    month: pace.month,
    dailyBudget: DAILY_BUDGET,
    totalSavedYen,
    hoursBanked: hourlyWage && hourlyWage > 0 ? totalSavedYen / hourlyWage : null,
  }
}
