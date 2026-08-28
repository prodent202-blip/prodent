'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogOut, Menu, Plus, Settings, X } from 'lucide-react'
import { ADMIN_NAV_LINKS, isAdminNavActive } from '@/components/admin/admin-nav'
import { Logo } from '@/components/logo'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen])

  return (
    <div className="admin-app flex min-h-screen bg-background text-foreground">
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 cursor-pointer bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-muted px-4 py-8 transition-transform duration-200',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="mb-8 flex items-start justify-between gap-2 px-2">
          <div>
            <Logo href="/admin" />
            <p className="mt-1 text-xs font-medium text-muted-foreground">Mauritius</p>
          </div>
          <button
            type="button"
            className="cursor-pointer rounded-lg p-1.5 text-muted-foreground hover:bg-secondary lg:hidden"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          >
            <X className="size-5" />
          </button>
        </div>

        <Link
          href="/admin/products?new=1"
          className="mb-4 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold tracking-[0.05em] text-primary-foreground shadow-sm transition-colors hover:bg-accent"
        >
          <Plus className="size-4" />
          Add product
        </Link>

        <nav className="flex flex-1 flex-col gap-1">
          {ADMIN_NAV_LINKS.map((link) => {
            const active = isAdminNavActive(pathname, link.href, link.exact)
            const Icon = link.icon
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold tracking-wide transition-colors',
                  active
                    ? 'bg-[var(--admin-primary-container)] text-[var(--admin-on-primary-container)]'
                    : 'text-muted-foreground hover:bg-[var(--admin-surface-high)]',
                )}
              >
                <Icon className="size-5 shrink-0" />
                {link.label}
              </Link>
            )
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:ml-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-4 sm:px-8 lg:px-12">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="cursor-pointer rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-5" />
            </button>
            <Link
              href="/admin"
              className="truncate text-xl font-bold tracking-tight text-accent"
            >
              {siteConfig.legalName}
            </Link>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href="/admin/settings"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
              aria-label="Settings"
            >
              <Settings className="size-5" />
            </Link>
            <LogoutIconButton />
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col px-4 py-8 sm:px-8 lg:px-12">{children}</main>

        <footer className="border-t border-border bg-card px-4 py-4 text-xs font-medium text-muted-foreground sm:px-8 lg:px-12">
          © {new Date().getFullYear()} {siteConfig.legalName}
        </footer>
      </div>
    </div>
  )
}

function LogoutIconButton() {
  const [pending, setPending] = useState(false)

  async function handleLogout() {
    setPending(true)
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/admin/login'
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
    >
      <LogOut className="size-4" />
      <span className="hidden sm:inline">{pending ? 'Signing out...' : 'Log out'}</span>
    </button>
  )
}
