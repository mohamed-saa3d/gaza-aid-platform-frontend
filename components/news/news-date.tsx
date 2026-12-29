import { CalendarDays } from "lucide-react"
import { useLocale } from "@/components/locale-provider"

const formats = {
  ar: new Intl.DateTimeFormat("ar-EG", { dateStyle: "long", timeZone: "Asia/Gaza" }),
  en: new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "Asia/Gaza" }),
}

export function NewsDate({ value, featured = false }: { value?: string; featured?: boolean }) {
  const { locale } = useLocale()
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return (
    <time
      dateTime={date.toISOString()}
      className={`flex items-center gap-1.5 text-muted-foreground ${featured ? "text-sm" : "text-xs"}`}
    >
      <CalendarDays className="size-3.5" aria-hidden="true" />
      {formats[locale].format(date)}
    </time>
  )
}
