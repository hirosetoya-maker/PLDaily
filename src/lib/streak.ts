import { sql } from "@/lib/db"
import { toJSTDateString, addDays } from "@/lib/utils"

// 1日の支出合計がこの額以下ならストリーク継続。超えたら0にリセットする。
export const NO_SPEND_THRESHOLD = 1000

export type NoSpendStreak = {
  current: number
  threshold: number
}

export async function getNoSpendStreak(userId: string): Promise<NoSpendStreak> {
  const today = new Date()
  const todayStr = toJSTDateString(today)

  const rows = await sql`
    SELECT date::text as date, SUM(amount)::bigint as total
    FROM expenses
    WHERE user_id = ${userId} AND date <= ${todayStr}::date
    GROUP BY date
    ORDER BY date DESC
  `

  const totals = new Map<string, number>()
  for (const r of rows) {
    totals.set(r.date as string, Number(r.total))
  }

  let current = 0
  let cursor = today
  while (true) {
    const dateStr = toJSTDateString(cursor)
    const spent = totals.get(dateStr) ?? 0
    if (spent > NO_SPEND_THRESHOLD) break
    current++
    cursor = addDays(cursor, -1)
  }

  return { current, threshold: NO_SPEND_THRESHOLD }
}
