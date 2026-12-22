import { Newspaper, FolderKanban, Radio, CircleHelp, Phone } from "lucide-react"
import NewsSection from "@/components/admin/news/news-section"
import { ProjectsSection } from "@/components/admin/projects/projects-section"
import { LivestreamsSection } from "@/components/admin/livestreams/livestreams-section"
import { FaqsSection } from "@/components/admin/faqs/faqs-section"
import { SettingsSection } from "@/components/admin/settings/settings-section"

const sections = [
  { id: "news", label: "الأخبار", icon: Newspaper, component: NewsSection },
  { id: "projects", label: "المشاريع", icon: FolderKanban, component: ProjectsSection },
  { id: "streams", label: "البث المباشر", icon: Radio, component: LivestreamsSection },
  { id: "faq", label: "الأسئلة الشائعة", icon: CircleHelp, component: FaqsSection },
  { id: "contact", label: "التواصل", icon: Phone, component: SettingsSection },
]

export default function ContentPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold leading-relaxed sm:text-3xl">
          تعديل المحتوى والبيانات
        </h1>
        <nav aria-label="أقسام المحتوى" className="mt-4 flex flex-wrap gap-2">
          {sections.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#${id}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl border bg-card px-3 text-sm font-semibold text-primary hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary motion-safe:transition-colors">
              <Icon aria-hidden className="size-4" />
              {label}
            </a>
          ))}
        </nav>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        {sections.map(({ id, label, component: Section }, index) => (
          <section
            key={id}
            id={id}
            tabIndex={-1}
            aria-label={label}
            className={`min-w-0 scroll-mt-24 rounded-xl target:ring-2 target:ring-primary/40 ${index > 1 ? "xl:col-span-2" : ""}`}
          >
            <Section />
          </section>
        ))}
      </div>
    </div>
  )
}
