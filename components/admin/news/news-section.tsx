"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import Image from "@/components/content-image"
import { Newspaper, Search } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

import { CreateNewsDialog } from "./create-news-dialog"
import { UpdateNewsDialog } from "./update-news-dialog"
import { DeleteNewsDialog } from "./delete-news-dialog"
import type { NewsItemData } from "./types"
export type { NewsItemData }
import { useNews } from "./use-news"

function NewsSection() {
  const { news: fetchedNews, loading, error } = useNews()
  const [news, setNews] = useState<NewsItemData[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    setNews(Array.isArray(fetchedNews) ? fetchedNews : [])
  }, [fetchedNews])

  const handleAddSuccess = (newItem: NewsItemData) => {
    setNews((prev) => [newItem, ...prev])
  }

  const handleUpdateSuccess = (updatedItem: NewsItemData) => {
    setNews((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    )
  }

  const handleDeleteSuccess = (id: string) => {
    setNews((prev) => prev.filter((item) => item.id !== id))
  }

  const query = searchQuery.trim().toLowerCase()
  const filteredNews = news.filter(
    (item) =>
      item.titleAr?.toLowerCase().includes(query) ||
      item.titleEn?.toLowerCase().includes(query)
  )

  if (loading) return <p role="status" className="rounded-xl bg-card p-5 text-muted-foreground">جارٍ تحميل الأخبار…</p>
  if (error) return <p role="alert" className="rounded-xl border border-destructive/25 bg-destructive/5 p-5 text-destructive">تعذّر تحميل الأخبار حالياً.</p>

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-2">
          <Newspaper className="text-primary" />
          إدارة الأخبار
          <span className="rounded-full bg-primary/10 px-2 py-1 font-sans text-xs font-bold text-primary">{filteredNews.length}</span>
        </CardTitle>
        <CreateNewsDialog onSuccess={handleAddSuccess} />
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="relative">
          <Search className="absolute right-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            className="pr-9"
            aria-label="البحث في الأخبار"
            placeholder="ابحث عن خبر..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {filteredNews.length === 0 && (
          <p role="status" className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            {query ? "لا توجد أخبار مطابقة. جرّب كلمة أخرى." : "لا توجد أخبار حالياً."}
          </p>
        )}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-3">
          {filteredNews.map((item) => (
            <article key={item.id} className="min-w-0 overflow-hidden rounded-xl border">
              <div className="relative h-32">
                <Image src={item.imageUrl} alt={item.titleAr} fill className="object-cover" />
                {item.isUrgent && (
                  <span className="absolute top-2 right-2 rounded bg-destructive px-2 py-0.5 text-xs font-bold text-white">
                    عاجل
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-2 p-3">
                <h3 className="text-sm font-bold leading-6 [overflow-wrap:anywhere]">{item.titleAr || item.titleEn}</h3>
                <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">{item.descriptionAr}</p>
                <div className="flex items-center justify-end gap-3 border-t pt-2 [&_button]:size-9 [&_button]:rounded-lg [&_button]:border">
                  <UpdateNewsDialog item={item} onSuccess={handleUpdateSuccess} />
                  <DeleteNewsDialog newsId={item.id} newsTitle={item.titleAr} onSuccess={handleDeleteSuccess} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default NewsSection
