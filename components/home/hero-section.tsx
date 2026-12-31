"use client"

import Image from "next/image"
import Link from "next/link"
import { Heart, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { QuickDonateWidget } from "@/components/home/quick-donate-widget"
import { useLocale } from "@/components/locale-provider"

import type { Category } from "@/components/admin/categories/types"

export function HeroSection({ initial }: { initial?: Category[] }) {
  const { t } = useLocale()

  return (
    <section aria-labelledby="hero-title" className="bg-primary">
      <div className="mx-auto grid max-w-7xl items-center gap-5 px-4 py-5 sm:gap-6 sm:px-8 sm:py-8 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-10 lg:py-0">
        <div className="relative isolate flex min-h-[360px] min-w-0 flex-col items-start justify-between gap-20 overflow-hidden rounded-3xl bg-[#082c20] p-5 sm:min-h-[440px] sm:p-8 lg:col-start-2 lg:row-start-1 lg:min-h-[560px] lg:self-stretch lg:rounded-none lg:p-10">
          <Image
            src="/images/hero-child.webp"
            sizes="(min-width: 1280px) 796px, (min-width: 1024px) calc(100vw - 484px), 100vw"
            alt={t.hero.imageAlt}
            fill
            preload
            className="-z-20 object-cover object-[center_38%]"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#031e15]/95 via-[#05271b]/45 to-transparent" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 hidden from-primary/60 to-transparent lg:block lg:bg-linear-to-r rtl:lg:bg-linear-to-l" />

          <div className="flex items-center gap-1.5 self-end rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {t.hero.locationBadge}
          </div>

          <div className="flex w-full flex-col gap-3 sm:gap-4">
            <h1 id="hero-title" className="max-w-lg text-balance font-heading text-[clamp(1.55rem,5vw,3rem)] font-extrabold leading-[1.45] text-white">
              {t.hero.title}
            </h1>
            <p className="max-w-md text-pretty text-sm leading-relaxed text-white sm:text-base">
              {t.hero.subtitle}
            </p>
            <div className="mt-1 flex flex-wrap gap-2 sm:gap-3">
              <Button asChild size="lg" className="min-h-11 rounded-full bg-accent px-4 font-bold text-accent-foreground hover:bg-accent/95 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
                <Link href="/donate">
                  <Heart className="size-4" data-icon="inline-start" aria-hidden="true" />
                  {t.hero.donateNow}
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="min-h-11 rounded-full border-white/70 bg-black/25 px-4 text-white hover:bg-white/15 hover:text-white motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
              >
                <Link href="/projects">{t.hero.browseProjects}</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:py-6">
          <QuickDonateWidget initial={initial} />
        </div>
      </div>
    </section>
  )
}
