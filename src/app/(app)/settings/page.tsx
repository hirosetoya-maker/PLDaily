"use client"

import { useSession, signOut } from "next-auth/react"
import { useEffect, useState, useCallback } from "react"
import type { Category } from "@/types"
import { EmptyState } from "@/components/ui/empty-state"
import { apiRequest } from "@/lib/api"

export default function SettingsPage() {
  const { data: session } = useSession()
  const [categories, setCategories] = useState<Category[]>([])
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [editCategory, setEditCategory] = useState<Category | null>(null)
  const [hourlyWage, setHourlyWage] = useState("")
  const [wageSaving, setWageSaving] = useState(false)
  const [wageError, setWageError] = useState<string | null>(null)
  const [wageSaved, setWageSaved] = useState(false)

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories")
      if (!res.ok) return
      const json = await res.json()
      setCategories(Array.isArray(json) ? json : [])
    } catch {
      // keep previous state on network failure
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  useEffect(() => {
    fetch("/api/user")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { hourlyWage: number | null } | null) => {
        if (data?.hourlyWage != null) setHourlyWage(String(data.hourlyWage))
      })
      .catch(() => {})
  }, [])

  async function handleSaveWage() {
    const num = hourlyWage ? parseInt(hourlyWage, 10) : null
    if (hourlyWage && (!num || num <= 0)) {
      setWageError("正しい金額を入力してください")
      return
    }
    setWageSaving(true)
    setWageError(null)
    setWageSaved(false)
    const result = await apiRequest("/api/user", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hourlyWage: num }),
    })
    setWageSaving(false)
    if (!result.ok) {
      setWageError(result.error ?? "保存できませんでした")
      return
    }
    setWageSaved(true)
  }

  async function handleDeleteCategory(c: Category) {
    if (!confirm(`「${c.icon} ${c.name}」を削除しますか？\nこのカテゴリの支出は「その他」として残ります。`)) return
    const result = await apiRequest(`/api/categories/${c.id}`, { method: "DELETE" })
    if (!result.ok) {
      alert(result.error ?? "削除できませんでした")
      return
    }
    fetchCategories()
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <h1 className="text-xl font-bold">設定</h1>

      {/* Account */}
      <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border)]">
          <p className="text-xs text-[var(--muted-foreground)] mb-1">アカウント</p>
          <div className="flex items-center gap-3">
            {session?.user?.image && (
              <img src={session.user.image} alt="" className="w-10 h-10 rounded-full" />
            )}
            <div>
              <p className="text-sm font-medium">{session?.user?.name ?? "-"}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{session?.user?.email ?? "-"}</p>
            </div>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full px-5 py-4 text-left text-sm text-[var(--muted-foreground)] hover:bg-[var(--muted)] transition-colors"
        >
          ログアウト
        </button>
      </div>

      {/* Hourly wage (time bank) */}
      <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] overflow-hidden px-5 py-4 space-y-2">
        <p className="text-sm font-medium">時給（時間貯金の計算に使います）</p>
        <p className="text-xs text-[var(--muted-foreground)]">
          無駄遣いしなかった金額を、あなたの時給で「浮いた時間」に換算してホームに表示します。
        </p>
        <div className="flex gap-2 pt-1">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">¥</span>
            <input
              type="text"
              inputMode="numeric"
              value={hourlyWage}
              onChange={(e) => {
                setHourlyWage(e.target.value.replace(/[^0-9]/g, ""))
                setWageSaved(false)
              }}
              placeholder="例: 1200"
              className="w-full pl-8 pr-4 py-3 bg-[var(--muted)] rounded-xl text-base outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>
          <button
            onClick={handleSaveWage}
            disabled={wageSaving}
            className="px-4 py-3 rounded-xl bg-[var(--primary)] text-white text-sm font-medium disabled:opacity-50"
          >
            {wageSaving ? "保存中..." : "保存"}
          </button>
        </div>
        {wageError && <p className="text-xs text-[var(--expense)]">{wageError}</p>}
        {wageSaved && !wageError && <p className="text-xs text-[var(--income)]">保存しました</p>}
      </div>

      {/* Categories */}
      <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <p className="text-sm font-medium">カテゴリ管理</p>
          <button
            onClick={() => { setEditCategory(null); setShowAddCategory(true) }}
            className="text-xs text-[var(--primary)] font-medium px-3 py-2 rounded-lg border border-[var(--primary)]/30"
          >
            ＋ 追加
          </button>
        </div>

        {categories.length > 0 ? (
          <ul className="divide-y divide-[var(--border)]">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{c.icon}</span>
                  <span className="text-sm">{c.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setEditCategory(c); setShowAddCategory(true) }}
                    className="text-xs text-[var(--primary)] px-3 py-2 rounded"
                  >
                    編集
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(c)}
                    className="text-xs text-[var(--expense)] px-3 py-2 rounded"
                  >
                    削除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="カテゴリがありません"
            description="＋追加ボタンから作成できます"
            className="py-6"
          />
        )}
      </div>

      {/* Account deletion */}
      <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] overflow-hidden">
        <button className="w-full px-5 py-4 text-left text-sm text-[var(--expense)] hover:bg-[var(--expense)]/5 transition-colors">
          アカウントを削除
        </button>
      </div>

      {showAddCategory && (
        <CategorySheet
          category={editCategory}
          onClose={() => setShowAddCategory(false)}
          onSaved={fetchCategories}
        />
      )}
    </div>
  )
}

const EMOJI_OPTIONS = ["🍜", "🚃", "🎮", "🛒", "🏥", "📱", "👕", "💡", "✈️", "🏠", "💰", "🎓", "💄", "⚽", "🎵", "📚", "🚗", "🐾", "🍺", "☕"]

function CategorySheet({
  category,
  onClose,
  onSaved,
}: {
  category: Category | null
  onClose: () => void
  onSaved: () => void
}) {
  const [name, setName] = useState(category?.name ?? "")
  const [icon, setIcon] = useState(category?.icon ?? "💳")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    if (!name || !icon) return
    setLoading(true)
    setError(null)
    const body = { name, icon }
    const result = category
      ? await apiRequest(`/api/categories/${category.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
      : await apiRequest("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
    setLoading(false)
    if (!result.ok) {
      setError(result.error ?? "保存できませんでした")
      return
    }
    onSaved()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 pb-16"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[var(--surface)] rounded-t-3xl p-6 space-y-4 overflow-y-auto"
        style={{ maxHeight: "85dvh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1 bg-[var(--border)] rounded-full mx-auto" />
        <h2 className="text-base font-semibold text-center">
          {category ? "カテゴリを編集" : "カテゴリを追加"}
        </h2>

        <div>
          <label className="text-xs text-[var(--muted-foreground)] mb-1 block">名前</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例: 外食、趣味"
            maxLength={50}
            className="w-full px-4 py-3 bg-[var(--muted)] rounded-xl text-base outline-none focus:ring-2 focus:ring-[var(--primary)]"
            autoFocus
          />
        </div>

        <div>
          <label className="text-xs text-[var(--muted-foreground)] mb-1 block">
            アイコン（絵文字キーボードから自由に入力できます）
          </label>
          <input
            type="text"
            value={icon}
            onChange={(e) => {
              // 絵文字1文字分だけ保持（合字・肌色バリエーションも1文字として扱う）
              const chars = [...new Intl.Segmenter().segment(e.target.value)]
              setIcon(chars.length > 0 ? chars[chars.length - 1].segment : "")
            }}
            placeholder="絵文字を入力"
            className="w-full px-4 py-3 bg-[var(--muted)] rounded-xl text-2xl text-center outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
          <p className="text-xs text-[var(--muted-foreground)] mt-2 mb-1">よく使う絵文字</p>
          <div className="grid grid-cols-5 gap-2">
            {EMOJI_OPTIONS.map((e) => (
              <button
                key={e}
                onClick={() => setIcon(e)}
                className={`h-10 rounded-xl text-xl transition-colors ${
                  icon === e
                    ? "bg-[var(--primary)]/10 border border-[var(--primary)]"
                    : "bg-[var(--muted)]"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-xs text-[var(--expense)] text-center">{error}</p>
        )}

        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-[var(--border)] text-sm">キャンセル</button>
          <button
            onClick={handleSave}
            disabled={!name || loading}
            className="flex-1 py-3 rounded-xl bg-[var(--primary)] text-white text-sm font-medium disabled:opacity-50"
          >
            {loading ? "保存中..." : category ? "更新する" : "追加する"}
          </button>
        </div>
      </div>
    </div>
  )
}
