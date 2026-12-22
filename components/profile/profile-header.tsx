"use client"

import Image from "next/image"
import { LogOut, Pencil, Settings } from "lucide-react"
import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/context/auth-context"
import { getErrorMessage, http } from "@/lib/http"
import { useLocale } from "@/components/locale-provider"
import { toast } from "sonner"

export function ProfileHeader({ onSettings }: { onSettings: () => void }) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const { user, logout, updateUser } = useAuth()
  const { t } = useLocale()
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)

  const displayName = user?.name || t.profilePage.defaultName
  const displayRole = user?.role === "ADMIN" ? t.profilePage.roleAdmin : t.profilePage.roleUser

  async function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append("avatar", file)

    try {
      setIsUploadingAvatar(true)
      const res = await http.patch<{ data?: { avatar?: string }; user?: { avatar?: string } }>("/users/me/avatar", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      const nextAvatar = res.data.data?.avatar || res.data.user?.avatar || URL.createObjectURL(file)
      updateUser({ avatar: nextAvatar })
      toast.success(t.profilePage.avatarUpdated)
    } catch (error) {
      toast.error(getErrorMessage(error) || t.profilePage.avatarFailed)
    } finally {
      setIsUploadingAvatar(false)
      event.target.value = ""
    }
  }

  async function handleLogout() {
    await logout("user")
    router.push("/login")
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center md:flex-row md:justify-between md:text-start">
      <div className="flex min-w-0 max-w-full flex-col items-center gap-4 md:flex-row">
        <div className="relative">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="group relative block overflow-hidden rounded-full border-4 border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={t.profilePage.avatarChangeAria}
            disabled={isUploadingAvatar}
          >
            <div className="relative size-20 overflow-hidden rounded-full">
              <Image src={user?.avatar || "/placeholder.svg"} alt={displayName} fill className="object-cover" unoptimized />
            </div>
            <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100">
              {isUploadingAvatar ? "..." : <Pencil className="size-4" />}
            </span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </div>
        <div className="min-w-0 max-w-full [overflow-wrap:anywhere]">
          <h1 dir="auto" className="font-heading text-xl font-bold sm:text-2xl">{displayName}</h1>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2 md:justify-start">
            <Badge variant="secondary" className="rounded-full">
              {displayRole}
            </Badge>
            {user?.email && (
              <bdi dir="ltr" className="min-w-0 text-sm text-muted-foreground">{user.email}</bdi>
            )}
          </div>
        </div>
      </div>

      <div className="flex max-w-full shrink-0 flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={onSettings} className="min-h-11 gap-2 rounded-full">
          <Settings className="size-4" aria-hidden="true" />
          {t.profilePage.settingsButton}
        </Button>
        <Button variant="outline" onClick={handleLogout} className="min-h-11 gap-2 rounded-full text-destructive hover:text-destructive">
          <LogOut className="size-4" aria-hidden="true" />
          {t.profilePage.logoutButton}
        </Button>
      </div>
    </div>
  )
}
