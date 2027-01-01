"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Heart, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Breadcrumb } from "@/components/breadcrumb"
import { useLocale } from "@/components/locale-provider"
import { CompletionRateCard } from "@/components/updates/completion-rate-card"
import dynamic from "next/dynamic"
import { CompletedUpdateCard } from "@/components/updates/completed-update-card"
import { getPublicProjects } from "@/lib/api/public"
import type { Project } from "@/components/admin/projects/types"

const ProgressOverTimeChart = dynamic(
  () => import("@/components/updates/progress-over-time-chart").then(m => m.ProgressOverTimeChart),
  { loading: () => <div aria-busy="true" className="min-h-80 animate-pulse bg-muted rounded-xl" /> }
)

export default function UpdatesPage() {
  const { locale, t } = useLocale()
  const [completedProjects, setCompletedProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let active = true
    setLoading(true)
    setFailed(false)
    async function fetchCompleted() {
      try {
        const res = await getPublicProjects({ status: "COMPLETED" })
        const data = Array.isArray(res?.data) ? res.data : []
        if (active) setCompletedProjects(data)
      } catch {
        if (active) setFailed(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    fetchCompleted()
    return () => { active = false }
  }, [locale, attempt])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb label="updates" />

      <div className="mb-10 text-center">
        <h1 className="font-heading text-3xl font-bold text-balance sm:text-4xl">
          {t.pages.updatesTitle}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-pretty text-muted-foreground">
          {t.pages.updatesSubtitle}
        </p>
        <div className="mx-auto mt-5 flex items-center justify-center gap-3">
          <span className="h-px w-16 bg-border" aria-hidden="true" />
          <Heart className="size-5 text-accent-foreground" aria-hidden="true" />
          <span className="h-px w-16 bg-border" aria-hidden="true" />
        </div>
      </div>

      <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
        <CompletionRateCard />
        <ProgressOverTimeChart />
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-heading text-2xl font-bold">{t.updates.latestCompleted}</h2>
        <Button asChild variant="outline" className="gap-2 rounded-full">
          <Link href="/projects">
            {t.home.viewAllProjects}
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 role="status" aria-label={t.common.loading} className="animate-spin text-primary size-8" />
        </div>
      ) : failed ? (
        <div role="alert" className="flex items-center justify-center gap-3">
          {t.common.error}
          <Button onClick={() => retry(n => n + 1)}>{t.common.retry}</Button>
        </div>
      ) : completedProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {completedProjects.map((project) => (
            <CompletedUpdateCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border p-12 text-center">
          <CheckCircle2 className="size-10 text-muted-foreground/60 mb-3" />
          <p className="text-base font-semibold text-foreground">{t.updates.noneTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.updates.noneBody}
          </p>
        </div>
      )}
    </div>
  )
}
