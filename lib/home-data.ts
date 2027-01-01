import type { Category } from "@/components/admin/categories/types"
import type { Project } from "@/components/admin/projects/types"

// Mirror the same-origin rewrite only when that is the configured client path.
// Never forward cookies, visit a redirect or include viewer-specific ratings.
async function readList<T extends { id: string }>(path: string): Promise<T[] | undefined> {
  const configured = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "").replace(/\/api$/, "/api/v1")
  const base = configured === "/api/v1" ? "https://gaza-aid-platform-backend-five.vercel.app/api/v1" : configured
  if (!base || !/^https?:\/\//.test(base)) return
  try {
    const response = await fetch(base + path + "&locale=ar", {
      next: { revalidate: 60 },
      redirect: "error",
      signal: AbortSignal.timeout(3500),
    })
    if (!response.ok) return
    const body = await response.json()
    if (body?.success && Array.isArray(body.data) && body.data.every((item: T) => typeof item?.id === "string")) {
      return body.data
    }
  } catch {
    // An unavailable list falls back to its own browser request.
    console.warn("Anonymous homepage list unavailable", path)
  }
}

export function loadHomeLists() {
  return Promise.all([
    readList<Category>("/categories?limit=100"),
    readList<Project>("/projects?limit=6"),
  ])
}
