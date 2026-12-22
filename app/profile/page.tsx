"use client"

import { useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { Breadcrumb } from "@/components/breadcrumb"
import { useLocale } from "@/components/locale-provider"
import { ProfileHeader } from "@/components/profile/profile-header"
import { NotificationsCard } from "@/components/profile/notifications-card"
import { MonthlyDonationCard } from "@/components/profile/monthly-donation-card"
import { DonationHistoryList } from "@/components/profile/donation-history-list"
import { MyProjectsGrid } from "@/components/profile/my-projects-grid"
import { SecurityCard } from "@/components/profile/security-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/context/auth-context"
import { GuestProfilePrompt } from "@/components/profile/guest-profile-prompt"

const tabStyle = "min-h-11 min-w-0 flex-auto whitespace-normal text-center text-xs leading-snug text-muted-foreground motion-reduce:transition-none data-active:bg-primary data-active:text-primary-foreground sm:px-5 sm:text-sm"

export default function ProfilePage() {
  const [tab, setTab] = useState("settings")
  const settingsTab = useRef<HTMLButtonElement>(null)

  function openSettings() {
    setTab("settings")
    settingsTab.current?.focus({ preventScroll: true })
    settingsTab.current?.scrollIntoView({ block: "nearest" })
  }

  const { isAuthenticated, isLoading } = useAuth()
  const { t } = useLocale()

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-[420px] max-w-7xl items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div role="status" className="flex items-center gap-3 rounded-full border border-border bg-card px-4 py-3 text-sm text-muted-foreground shadow-sm">
          <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
          {t.profile.loading}
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return <GuestProfilePrompt />
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb label="profile" />

      <div className="mb-8">
        <ProfileHeader onSettings={openSettings} />
      </div>

      <Tabs value={tab} onValueChange={(value) => {
        if (typeof value === "string") setTab(value)
      }}>
        <TabsList
          aria-label={t.pages.profileTitle}
          className="mb-4 grid w-full grid-cols-[1fr_0.8fr_1fr] gap-1 rounded-xl bg-muted p-1 group-data-horizontal/tabs:h-auto sm:mb-6 sm:flex sm:w-fit"
        >
          <TabsTrigger className={tabStyle} value="history">{t.profile.tabHistory}</TabsTrigger>
          <TabsTrigger className={tabStyle} value="projects">{t.profile.tabProjects}</TabsTrigger>
          <TabsTrigger className={tabStyle} value="settings" ref={settingsTab}>{t.profile.tabSettings}</TabsTrigger>
        </TabsList>

        <TabsContent value="history">
          <DonationHistoryList />
        </TabsContent>

        <TabsContent value="projects">
          <MyProjectsGrid />
        </TabsContent>

        <TabsContent value="settings" className="flex flex-col gap-6">
          <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">
              {t.profilePage.previewNotice}
            </p>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <NotificationsCard />
            <MonthlyDonationCard />
          </div>
          <SecurityCard />
        </TabsContent>
      </Tabs>
    </main>
  )
}
