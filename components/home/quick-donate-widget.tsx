"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { LayoutGrid, Loader2, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { quickAmounts } from "@/lib/mock-data"
import { useLocale } from "@/components/locale-provider"
import { formatCurrency } from "@/lib/currency"
import { getPublicCategories } from "@/lib/api/public"
import { resolveCategoryIcon } from "@/lib/category-icons"
import type { Category } from "@/components/admin/categories/types"

/**
 * Quick Donate cause picker.
 *
 * The causes are the SAME six categories the Home Category Strip shows — both
 * read the real Categories API and take the first `PRIMARY_CATEGORY_COUNT`
 * entries, which the backend already orders defaults-first. There is deliberately
 * NO second hardcoded list here.
 */
const PRIMARY_CATEGORY_COUNT = 6

export function QuickDonateWidget({ initial }: { initial?: Category[] }) {
  const { locale, t } = useLocale()
  const [categories, setCategories] = useState<Category[]>(initial?.slice(0, PRIMARY_CATEGORY_COUNT) ?? [])
  const [loadingCategories, setLoadingCategories] = useState(!initial)
  const [selectedId, setSelectedId] = useState<string | null>(initial?.[0]?.id ?? null)
  const [reviewing, setReviewing] = useState(false)
  const [amount, setAmount] = useState<number | null>(quickAmounts[2])
  const [customAmount, setCustomAmount] = useState<number | "">("")

  useEffect(() => {
    let cancelled = false
    setLoadingCategories(true)
    setReviewing(false)

    if (locale === "ar" && initial) {
      const primary = initial.slice(0, PRIMARY_CATEGORY_COUNT)
      setCategories(primary)
      setSelectedId(prev => primary.some(c => c.id === prev) ? prev : primary[0]?.id ?? null)
      setLoadingCategories(false)
      return
    }
    getPublicCategories({ limit: 100 })
      .then((res) => {
        if (cancelled) return
        const list = Array.isArray(res?.data) ? res.data : []
        const primary = list.slice(0, PRIMARY_CATEGORY_COUNT)
        setCategories(primary)
        setSelectedId((prev) => primary.some((c) => c.id === prev) ? prev : primary[0]?.id ?? null)
      })
      .catch((error) => {
        console.error("Failed to load quick-donate categories", error)
        if (!cancelled) setCategories([])
      })
      .finally(() => {
        if (!cancelled) setLoadingCategories(false)
      })

    return () => {
      cancelled = true
    }
  }, [initial, locale])

  const selectedAmount = amount ?? (customAmount === "" ? 0 : Number(customAmount))
  const cause = categories.find((c) => c.id === selectedId)
  const isDonateDisabled = loadingCategories || !cause || !Number.isSafeInteger(selectedAmount) || selectedAmount <= 0

  const handleCustomAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value

    if (nextValue === "") {
      setCustomAmount("")
      setAmount(null)
      return
    }

    if (nextValue.startsWith("0") || /[eE\-+]/.test(nextValue) || !/^\d+$/.test(nextValue)) {
      return
    }

    const numericValue = Number(nextValue)

    if (!Number.isSafeInteger(numericValue) || numericValue <= 0) {
      setCustomAmount("")
      setAmount(null)
      return
    }

    setCustomAmount(numericValue)
    setAmount(null)
  }

  return (
    <div className="mx-auto w-full max-w-xl rounded-3xl border border-border bg-card p-4 shadow-lg sm:p-6">
      <h2 className="text-center font-heading text-lg font-bold text-foreground">{t.quickDonate.heading}</h2>
      <p className="mt-1 text-center text-sm text-muted-foreground">{t.quickDonate.chooseReason}</p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {loadingCategories ? (
          <div className="col-span-3 flex min-h-[148px] items-center justify-center py-6">
            <Loader2 className="size-5 animate-spin text-primary" />
          </div>
        ) : categories.length === 0 ? (
          <div className="col-span-3 flex flex-col items-center gap-1.5 py-6 text-center text-sm text-muted-foreground">
            <LayoutGrid className="size-5" />
            {t.quickDonate.noCauses}
          </div>
        ) : (
          categories.map((category) => {
            const Icon = resolveCategoryIcon(category.icon)
            const active = selectedId === category.id
            const label = category.name || category.nameAr || category.nameEn
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedId(category.id)}
                className={cn(
                  "flex min-h-[70px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border px-1 py-2 text-xs font-semibold leading-relaxed [overflow-wrap:anywhere] motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-ring sm:text-sm",
                  active
                    ? "border-primary bg-primary/10 text-primary ring-1 ring-primary"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:bg-secondary",
                )}
              >
                <Icon className="size-5" />
                {label}
              </button>
            )
          })
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {quickAmounts.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={amount === value}
            onClick={() => {
              setAmount(value)
              setCustomAmount("")
            }}
            className={cn(
              "min-h-11 rounded-xl border px-1 py-2 text-sm font-semibold motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              amount === value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-foreground hover:border-primary/40",
            )}
          >
            {formatCurrency(value, locale)}
          </button>
        ))}
      </div>

      <div className="mt-3">
        <Input
          type="number"
          inputMode="numeric"
          aria-label={t.quickDonate.customAmountPlaceholder}
          placeholder={t.quickDonate.customAmountPlaceholder}
          value={customAmount}
          onChange={handleCustomAmountChange}
          className="h-11 rounded-xl text-center md:h-11"
        />
      </div>

      <Button
        className="mt-4 h-12 w-full rounded-xl text-base md:h-12 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
        disabled={isDonateDisabled}
        aria-expanded={reviewing && !isDonateDisabled}
        aria-controls="quick-review"
        onClick={() => setReviewing((open) => !open)}
      >
        <ChevronDown aria-hidden="true" className={cn("size-4 motion-safe:transition-transform", reviewing && !isDonateDisabled && "rotate-180")} />
        {t.quickDonate.donateNow}
      </Button>

      <div id="quick-review" role="status">
        {reviewing && !isDonateDisabled && cause && (
          <div className="mt-3 rounded-xl border border-border bg-secondary/50 p-3 text-center text-sm leading-relaxed motion-safe:animate-in motion-safe:fade-in">
            <p className="font-bold text-primary [overflow-wrap:anywhere]">
              {cause.name || cause.nameAr || cause.nameEn} · <bdi>{formatCurrency(selectedAmount, locale)}</bdi>
            </p>
            <p className="mt-1 text-muted-foreground">{t.quickDonate.reviewNote}</p>
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-sm leading-relaxed text-muted-foreground">
        {t.quickDonate.secureNote}{" "}
        <Link href="/donate-no-bank" className="font-bold text-primary underline underline-offset-4">
          {t.donate.directLink}
        </Link>
      </p>
    </div>
  )
}
