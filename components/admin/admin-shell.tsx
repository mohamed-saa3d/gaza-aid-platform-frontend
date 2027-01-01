'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Bell,
  CircleHelp,
  FileText,
  LogOut,
  HeartHandshake,
  Newspaper,
  Menu,
  Tags,
  Globe,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/auth-context'
import { Loader2 } from 'lucide-react'

// Admin is the only dashboard role, so every item is always visible.
const allNavItems = [
  { href: '/admin/content', label: 'إدارة المحتوى', icon: FileText },
  { href: '/admin/categories', label: 'إدارة الفئات', icon: Tags },
  { href: '/admin/newsletter', label: 'النشرة البريدية', icon: Newspaper },
  { href: '/admin/notifications', label: 'الإشعارات والتقارير', icon: Bell },
  { href: '/admin/website-profile', label: 'ملف الموقع', icon: Globe },
]

function AdminBrand() {
  return (
    <div className='flex min-h-24 shrink-0 items-center gap-2 bg-primary ps-4 pe-14 py-4 text-primary-foreground lg:gap-3 lg:px-6 lg:py-5'>
      <span className='grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#e7b54d] lg:size-11'>
        <HeartHandshake aria-hidden className='size-6' />
      </span>
      <div>
        <p className='font-heading text-sm font-bold lg:text-base'>مؤسسة قدس للإغاثة</p>
        <p className='mt-1 text-xs text-white/90'>لوحة الإدارة</p>
      </div>
    </div>
  )
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout, isAuthenticated, isLoading } = useAuth()
  const [sheetOpen, setSheetOpen] = useState(false)
  const isAdmin = user?.role === 'ADMIN'
  const shouldBypassLoginScreen = pathname === '/admin/login'

  useEffect(() => {
    if (shouldBypassLoginScreen) {
      return
    }

    if (!isLoading && !isAuthenticated) {
      router.push('/admin/login?callbackUrl=' + encodeURIComponent(pathname))
      return
    }

    if (!isLoading && isAuthenticated && !isAdmin) {
      router.push('/profile')
    }
  }, [isAdmin, isAuthenticated, isLoading, pathname, router, shouldBypassLoginScreen])

  if (shouldBypassLoginScreen) {
    return <>{children}</>
  }

  const handleLogout = async () => {
    await logout('admin')
    router.push('/admin/login')
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/50">
        <Loader2 role="status" aria-label="جارٍ تحميل لوحة الإدارة" className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!isAuthenticated || !isAdmin) {
    return null
  }

  const currentSection = allNavItems.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  )

  const NavList = (
    <>
      {allNavItems.map(({ href, label, icon: Icon }) => {
        const active = currentSection?.href === href
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            onClick={() => setSheetOpen(false)}
            className={cn(
              'flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon aria-hidden className='size-5 shrink-0' />
            {label}
            {active && <span aria-hidden className='ms-auto size-2 shrink-0 rounded-full bg-[#e7b54d]' />}
          </Link>
        )
      })}
    </>
  )

  const footer = (
    <div className='mt-auto flex flex-col gap-1 border-t p-4'>
      <a
        href={`https://wa.me/201092731005?text=${encodeURIComponent("السلام عليكم عندي استفسار بخصوص لوحات التحكم او غيره الخاصه بمشروع غزه")}`}
        target="_blank"
        rel="noopener noreferrer"
        className='flex min-h-12 items-center gap-3 rounded-lg px-3 py-3 text-sm text-muted-foreground hover:bg-muted focus-visible:outline-primary'
      >
        <CircleHelp className='size-5' /> مركز المساعدة
      </a>
      <button
        type='button'
        onClick={handleLogout}
        className='flex min-h-12 w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-destructive hover:bg-destructive/5 text-right'
      >
        <LogOut className='size-5' /> تسجيل الخروج
      </button>
    </div>
  )

  return (
    <div dir='rtl' className='min-h-screen bg-muted/50 text-foreground'>
      {/* Mobile Sheet navigation */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetTrigger asChild>
          <button
            className='fixed top-3.5 end-4 z-30 flex size-11 items-center justify-center rounded-xl border bg-card text-primary lg:hidden'
            aria-label='فتح قائمة الإدارة'
          >
            <Menu className='size-6' />
          </button>
        </SheetTrigger>
        <SheetContent side='right' className='w-full max-w-72 gap-0 overflow-y-auto bg-card p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-72 [&>button]:size-11 [&>button]:text-white [&>button:hover]:bg-white/15' dir='rtl'>
          <SheetTitle className='sr-only'>قائمة الإدارة</SheetTitle>
          <AdminBrand />
          <nav aria-label='القائمة الرئيسية' className='flex flex-1 flex-col gap-2 p-4'>{NavList}</nav>
          {footer}
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar – RTL aware */}
      <aside className='fixed inset-y-0 start-0 z-20 hidden w-72 overflow-y-auto border-e bg-card lg:flex lg:flex-col'>
        <AdminBrand />
        <nav aria-label='القائمة الرئيسية' className='flex flex-1 flex-col gap-2 p-4'>
          {NavList}
        </nav>
        {footer}
      </aside>

      {/* Main content */}
      <div className='min-w-0 lg:ms-72'>
        <header className='sticky top-0 z-10 flex h-18 items-center justify-between gap-3 border-b bg-card ps-4 pe-18 lg:px-8'>
          <div className='flex min-w-0 items-center gap-3'>
            <Avatar className='size-10'>
              <AvatarFallback className='bg-primary/10 text-primary font-bold'>
                {user?.name ? user.name.slice(0, 1) : 'أ'}
              </AvatarFallback>
            </Avatar>
            <div className='hidden min-w-0 sm:block'>
              <p className='truncate text-sm font-bold'>{user?.name || 'مدير المنصة'}</p>
              <p className='text-xs text-muted-foreground'>مسؤول النظام</p>
            </div>
          </div>
          <div className='flex min-w-0 items-center gap-2 text-primary sm:gap-3'>
            <span className='text-balance font-heading text-sm font-bold leading-snug sm:text-base'>
              {currentSection?.label ?? 'لوحة الإدارة'}
            </span>
            <Link href='/admin/notifications' aria-label="الإشعارات والتقارير" className='grid size-11 shrink-0 place-items-center rounded-xl border hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'>
              <Bell className='size-5 text-primary' />
            </Link>
          </div>
        </header>
        <div className='mx-auto max-w-7xl p-4 md:p-8'>{children}</div>
      </div>
    </div>
  )
}
