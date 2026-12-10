import { formatCurrency } from "@/lib/utils"
import type { TimeBank } from "@/types"
import Link from "next/link"

interface TimeBankProps {
  timeBank: TimeBank
}

function formatHours(hours: number): string {
  const totalMinutes = Math.round(Math.abs(hours) * 60)
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  if (h === 0) return `${m}分`
  if (m === 0) return `${h}時間`
  return `${h}時間${m}分`
}

export function TimeBankCard({ timeBank }: TimeBankProps) {
  if (timeBank.hourlyWage == null) {
    return (
      <div className="bg-[var(--surface)] rounded-2xl p-5 border border-[var(--border)]">
        <span className="text-xs text-[var(--muted-foreground)]">時間貯金</span>
        <p className="text-sm mt-2">
          時給を設定すると、無駄遣いしなかった分が「浮いた時間」として貯まっていきます。
        </p>
        <Link href="/settings" className="text-xs text-[var(--primary)] font-medium mt-2 inline-block">
          設定で時給を登録する →
        </Link>
      </div>
    )
  }

  const isNegative = timeBank.hoursBanked !== null && timeBank.hoursBanked < 0

  return (
    <div className="bg-[var(--surface)] rounded-2xl p-5 border border-[var(--border)] space-y-2">
      <span className="text-xs text-[var(--muted-foreground)]">時間貯金（今月）</span>
      <p className={`text-2xl font-bold ${isNegative ? "text-[var(--expense)]" : ""}`}>
        {isNegative ? "−" : "⏱ "}
        {timeBank.hoursBanked !== null ? formatHours(timeBank.hoursBanked) : "0分"}
      </p>
      <p className="text-[10px] text-[var(--muted-foreground)]">
        1日の目安額（{formatCurrency(Math.round(timeBank.dailyBudget))}）との差を今月のペースで見積もり、時給で換算した時間です。
        {isNegative ? "このペースだと使いすぎで働く時間が増える見込みです" : "このペースなら時間を貯められる見込みです"}
      </p>
    </div>
  )
}
