'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, FolderOpen, LayoutDashboard, Package, Settings, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type AdminNavLink = {
  href: string
  label: string
  exact?: boolean
  icon: LucideIcon
}

export const ADMIN_NAV_LINKS: AdminNavLink[] = [
  { href: '/admin', label: 'Dashboard', exact: true, icon: LayoutDashboard },
  { href: '/admin/catalogs', label: 'Catalogs', icon: BookOpen },
  { href: '/admin/categories', label: 'Categories', icon: FolderOpen },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export function isAdminNavActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname.startsWith(href)
}

export function AdminNav({ className }: { className?: string }) {
  const pathname = usePathname()

  return (
    <nav className={cn('hidden items-center gap-4 sm:flex', className)}>
      {ADMIN_NAV_LINKS.map((link) => {
        const active = isAdminNavActive(pathname, link.href, link.exact)
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'text-sm font-medium transition-colors hover:text-primary',
              active ? 'text-primary' : 'text-muted-foreground',
            )}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
