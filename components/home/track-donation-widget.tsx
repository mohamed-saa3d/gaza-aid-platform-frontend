"use client"

import { useState, useRef, useEffect } from "react"
import { Search, Clock, AlertCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/components/locale-provider"

export function TrackDonationWidget() {
  const { t } = useLocale()
  const [donationNumber, setDonationNumber] = useState("")
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    // Strictly accept numbers only up to 6 digits
    if (/^\d{0,6}$/.test(val)) {
      setDonationNumber(val)
      if (error) setError(null)
      if (statusMessage) setStatusMessage(null)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validation: Strictly 6 digits
    if (donationNumber.length !== 6) {
      setError(t.home.trackCodeRequired)
      return
    }

    setError(null)
    setStatusMessage(t.home.trackUnavailable)
    setDonationNumber("")
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
      <h3 className="font-heading text-base font-bold text-foreground">{t.home.trackTitle}</h3>
      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
        {t.home.trackSubtitle}
      </p>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
        <div className="relative flex items-center">
          <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            placeholder={t.home.trackPlaceholder}
            aria-label={t.home.trackPlaceholder}
            aria-invalid={Boolean(error)}
            value={donationNumber}
            onChange={handleInputChange}
            className="h-11 rounded-xl pr-9 pl-3 text-sm placeholder:text-muted-foreground"
          />
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-1.5 text-sm font-medium text-destructive motion-safe:animate-in motion-safe:fade-in duration-200">
            <AlertCircle className="size-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {statusMessage && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-sm font-medium leading-relaxed text-amber-950 dark:text-amber-200 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 duration-200">
            <div className="flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{t.home.trackStatusLabel}</span>
            </div>
            <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-bold text-amber-950 dark:text-amber-200">
              {statusMessage}
            </span>
          </div>
        )}

        <Button
          type="submit"
          className="h-11 w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm transition-colors"
        >
          {t.home.trackNow}
        </Button>
      </form>
    </div>
  )
}
