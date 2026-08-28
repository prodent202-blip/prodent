'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { BookOpen, FolderOpen, Loader2, Package, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

type DashboardStats = {
  catalogs: number | null
  categories: number | null
  products: number | null
  contactEmail: string
}

function formatCount(value: number | null) {
  return value == null ? '—' : String(value)
}

export function AdminDashboardCards({ stats }: { stats: DashboardStats }) {
  const router = useRouter()
  const [pendingHref, setPendingHref] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const cards = [
    {
      href: '/admin/catalogs',
      title: 'Catalogs',
      description: 'Create and manage product catalogs',
      insight: formatCount(stats.catalogs),
      insightLabel: 'catalogs',
      icon: BookOpen,
    },
    {
      href: '/admin/categories',
      title: 'Categories',
      description: 'Organize products into categories',
      insight: formatCount(stats.categories),
      insightLabel: 'categories',
      icon: FolderOpen,
    },
    {
      href: '/admin/products',
      title: 'Products',
      description: 'Add products with images and descriptions',
      insight: formatCount(stats.products),
      insightLabel: 'products',
      icon: Package,
    },
    {
      href: '/admin/settings',
      title: 'Settings',
      description: 'Update contact details and site settings',
      insight: stats.contactEmail,
      icon: Settings,
    },
  ]

  function navigate(href: string, event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    if (isPending) return
    setPendingHref(href)
    startTransition(() => {
      router.push(href)
    })
  }

  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {cards.map((card) => {
        const pending = isPending && pendingHref === card.href
        const Icon = card.icon
        return (
          <li key={card.href}>
            <a
              href={card.href}
              aria-busy={pending || undefined}
              onClick={(event) => navigate(card.href, event)}
              className={cn(
                'flex cursor-pointer items-start gap-4 rounded-md border border-border bg-card p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] transition-all',
                'hover:shadow-[0px_8px_24px_rgba(0,0,0,0.08)] active:scale-[0.99]',
                pending && 'pointer-events-none opacity-70',
                isPending && pendingHref !== card.href && 'pointer-events-none',
              )}
            >
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--admin-primary-fixed)] text-accent">
                {pending ? <Loader2 className="size-5 animate-spin" /> : <Icon className="size-5" />}
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-foreground">{card.title}</h2>
                <p className="mt-1 truncate text-2xl font-semibold tracking-tight text-foreground">{card.insight}</p>
                {card.insightLabel ? (
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{card.insightLabel}</p>
                ) : null}
                <p className="mt-1 text-sm text-muted-foreground">
                  {pending ? 'Opening…' : card.description}
                </p>
              </div>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
