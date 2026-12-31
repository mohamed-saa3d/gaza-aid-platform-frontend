/**
 * Public API functions for unauthenticated frontend pages.
 *
 * These wrap the base `http` client (no admin auth scope) so that
 * public GET requests never trigger an admin-scoped token refresh
 * on 401.  The backend endpoints below are all public (no requireAdmin).
 */
import http, { getActiveLocale } from "@/lib/http"
import type { FAQ, FAQListResponse } from "@/components/admin/faqs/types"
import type { LiveStream, LiveStreamListResponse } from "@/components/admin/livestreams/types"
import type { Project, ProjectCategory, ProjectsListResponse } from "@/components/admin/projects/types"
import type { News, NewsListResponse } from "@/components/admin/news/types"
import type { Category, CategoryListResponse } from "@/components/admin/categories/types"
import type { ApiResponse } from "@/lib/http"

function publicGet<T>(url: string, options: { params?: object } = {}) {
  const proxy = process.env.NEXT_PUBLIC_PROXY_LISTS === "1" &&
    ["/categories", "/projects", "/projects/stats", "/settings"].includes(url)
  return http.get<T>(url, { ...options, ...(proxy ? { baseURL: "/api/v1" } : {}), skipRefresh: true })
}

// ── FAQ ────────────────────────────────────────────────────────────

export async function getPublicFaqs(params?: {
  page?: number
  limit?: number
}): Promise<FAQListResponse> {
  const response = await publicGet<FAQListResponse>("/faqs", { params })
  return response.data
}

// ── Live Streams ───────────────────────────────────────────────────

export async function getPublicLiveStreams(params?: {
  page?: number
  limit?: number
}): Promise<LiveStreamListResponse> {
  const response = await publicGet<LiveStreamListResponse>("/live-streams", { params })
  return response.data
}

// ── Projects ───────────────────────────────────────────────────────

export async function getPublicProjects(params?: {
  page?: number
  limit?: number
  status?: string
  urgent?: boolean
  /**
   * Filters by category. Omit it entirely for "All" so uncategorized projects
   * (those whose category was deleted) are still returned.
   */
  categoryId?: string
}): Promise<ProjectsListResponse> {
  const response = await publicGet<ProjectsListResponse>("/projects", { params })
  return response.data
}

/** Categories that still own live projects — powers the public filter bar. */
export async function getPublicProjectCategories(): Promise<ApiResponse<ProjectCategory[]>> {
  const response = await publicGet<ApiResponse<ProjectCategory[]>>("/projects/categories")
  return response.data
}

export async function getPublicProjectById(id: string): Promise<ApiResponse<Project>> {
  const response = await publicGet<ApiResponse<Project>>(`/projects/${id}`)
  return response.data
}

// ── News ───────────────────────────────────────────────────────────

export async function getPublicNews(params?: {
  page?: number
  limit?: number
}): Promise<NewsListResponse> {
  const response = await publicGet<NewsListResponse>("/news", { params })
  return response.data
}

export async function getPublicNewsById(id: string): Promise<ApiResponse<News>> {
  const response = await publicGet<ApiResponse<News>>(`/news/${id}`)
  return response.data
}

// ── Categories ─────────────────────────────────────────────────────

const pendingCategories = new Map<string, Promise<CategoryListResponse>>()

export function getPublicCategories(params?: {
  page?: number
  limit?: number
  search?: string
}): Promise<CategoryListResponse> {
  const fetchList = () => publicGet<CategoryListResponse>("/categories", { params }).then(r => r.data)
  if (typeof window === "undefined") return fetchList()
  const key = JSON.stringify([getActiveLocale(), params?.page, params?.limit, params?.search])
  const pending = pendingCategories.get(key)
  if (pending) return pending
  const request = fetchList().finally(() => pendingCategories.delete(key))
  pendingCategories.set(key, request)
  return request
}

// ── Project Stats ──────────────────────────────────────────────────

export interface ProjectStats {
  totalProjects: number
  completedProjects: number
  completionPercentage: number
}

export async function getPublicProjectStats(): Promise<ApiResponse<ProjectStats>> {
  const response = await publicGet<ApiResponse<ProjectStats>>("/projects/stats")
  return response.data
}

// ── Project history (real monthly series for the progress chart) ───

export interface ProjectHistoryPoint {
  /** Month bucket in `YYYY-MM` form, computed from real `createdAt` values. */
  month: string
  /** Cumulative projects existing by the end of that month. */
  total: number
  /** Of those, how many are now COMPLETED. */
  completed: number
}

/**
 * Real monthly project history derived from the database — not a mock series.
 * `months` is server-clamped to 1..24.
 */
export async function getPublicProjectHistory(
  months = 12
): Promise<ApiResponse<ProjectHistoryPoint[]>> {
  const response = await publicGet<ApiResponse<ProjectHistoryPoint[]>>("/projects/history", {
    params: { months },
  })
  return response.data
}

// ── Settings ───────────────────────────────────────────────────────

export interface PlatformSettings {
  id: string
  aboutUsTextAr: string
  aboutUsTextEn: string
  contactPhone: string | null
  contactEmail: string | null
  totalBeneficiaries: number
  foodBaskets: number
  yearsOfGiving: number
  updatedAt: string
}

const pendingSettings = new Map<string, Promise<ApiResponse<PlatformSettings>>>()

export function getPublicSettings(): Promise<ApiResponse<PlatformSettings>> {
  const read = () => publicGet<ApiResponse<PlatformSettings>>("/settings").then(r => r.data)
  if (typeof window === "undefined") return read()
  const key = getActiveLocale()
  const pending = pendingSettings.get(key)
  if (pending) return pending
  const request = read().finally(() => pendingSettings.delete(key))
  pendingSettings.set(key, request)
  return request
}

// ── Platform Ratings ───────────────────────────────────────────────

export interface PlatformRatingAggregate {
  /** Real database average, rounded to one decimal. `0` when no ratings exist. */
  average: number
  /** Real number of stored ratings. */
  totalRatings: number
  /** Whether the current viewer (user or guest) has already rated. */
  hasRated: boolean
  /** The viewer's own score, or `null` when they have not rated. */
  viewerRating: number | null
}

/**
 * Public aggregate for the home page rating card.
 * Works for guests: the guest identity travels in an httpOnly cookie that the
 * browser attaches automatically (`withCredentials: true` on the shared client).
 */
export async function getPublicRatingAggregate(): Promise<ApiResponse<PlatformRatingAggregate>> {
  const response = await publicGet<ApiResponse<PlatformRatingAggregate>>("/ratings/stats")
  return response.data
}

/**
 * Submits (or updates) the viewer's platform rating.
 * Allowed for both guests and authenticated users — no login required.
 */
export async function submitPlatformRating(
  value: number,
  comment?: string
): Promise<ApiResponse<{ value: number; aggregate: PlatformRatingAggregate }>> {
  const response = await http.post<ApiResponse<{ value: number; aggregate: PlatformRatingAggregate }>>(
    "/ratings",
    { value, ...(comment ? { comment } : {}) }
  )
  return response.data
}
