import type { NoSpendStreak } from "@/types"

interface NoSpendStreakProps {
  streak: NoSpendStreak
}

export function NoSpendStreakCard({ streak }: NoSpendStreakProps) {
  return (
    <div className="bg-[var(--surface)] rounded-2xl p-5 border border-[var(--border)] flex items-center justify-between">
      <div>
        <span className="text-xs text-[var(--muted-foreground)]">節約ストリーク</span>
        <p className="text-2xl font-bold mt-1">
          {streak.current > 0 ? `🔥 ${streak.current}日目` : "今日からスタート"}
        </p>
      </div>
      <p className="text-[10px] text-[var(--muted-foreground)] text-right max-w-[140px]">
        1日の支出が¥{streak.threshold.toLocaleString("ja-JP")}以下ならストリーク継続
      </p>
    </div>
  )
}
