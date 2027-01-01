"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { LayoutGrid, Loader2 } from "lucide-react"
import { getPublicCategories } from "@/lib/api/public"
import { useLocale } from "@/components/locale-provider"
import { resolveCategoryIcon } from "@/lib/category-icons"
import type { Category } from "@/components/admin/categories/types"

/** Number of category shortcuts before the all-projects link. */
const PRIMARY_CATEGORY_COUNT = 6

export function CategoryStrip({ initial }: { initial?: Category[] }) {
  const { locale, t } = useLocale()
  const [categories, setCategories] = useState<Category[]>(initial ?? [])
  const [loading, setLoading] = useState(!initial)

  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (locale === "ar" && initial && !attempt) {
      setCategories(initial)
      setFailed(false)
      setLoading(false)
      return
    }
    setLoading(true)
    setFailed(false)
    let cancelled = false

    // Uses the full category listing (not `/projects/categories`), because the
    // Home strip should present the six intended default categories even before
    // any project exists for them. The backend orders by `order` then `nameEn`,
    // so defaults come first without any client-side re-sorting.
    getPublicCategories({ limit: 100 })
      .then((res) => {
        if (!cancelled) setCategories(Array.isArray(res?.data) ? res.data : [])
      })
      .catch(() => { if (!cancelled) setFailed(true) })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [initial, locale, attempt])

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <div className="flex justify-center">
          <Loader2 role="status" aria-label={t.common.loading} className="animate-spin text-primary size-6" />
        </div>
      </section>
    )
  }

  if (failed) return (
    <div role="alert" className="py-6 text-center">
      {t.common.error}
      <button type="button" className="ms-3 min-h-11 underline" onClick={() => retry(n => n + 1)}>{t.common.retry}</button>
    </div>
  )

  // Keep the six configured shortcuts and always offer an unfiltered route.
  const primary = categories.slice(0, PRIMARY_CATEGORY_COUNT)
  const links = [
    ...primary.map(category => ({
      href: `/projects?category=${encodeURIComponent(category.id)}`,
      label: category.name || category.nameAr || category.nameEn,
      Icon: resolveCategoryIcon(category.icon),
    })),
    { href: "/projects", label: t.home.otherCategories, Icon: LayoutGrid },
  ]

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <div className="flex flex-wrap justify-center gap-x-2 gap-y-5 sm:gap-x-6 lg:justify-evenly lg:gap-x-0 xl:justify-between">
        {links.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex w-[calc(25%_-_6px)] min-w-18 flex-col items-center gap-3 rounded-2xl py-3 text-center transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary sm:w-28 lg:w-[120px] only:mx-auto"
          >
            <span className="flex size-16 items-center justify-center rounded-full bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon aria-hidden="true" className="size-6" />
            </span>
            <span className="max-w-full text-xs font-medium text-foreground/80 [overflow-wrap:anywhere] sm:text-sm">
              {label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
