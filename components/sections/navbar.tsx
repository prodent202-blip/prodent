'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { navLinks } from '@/lib/site-config'
import { BrandLogo } from '@/components/brand-logo'
import { WhatsAppButton } from '@/components/whatsapp-button'

function ThemeToggle() {
  const [dark, setDark] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const sync = () => {
      let stored: string | null = null
      try { stored = localStorage.getItem('prodent-theme') } catch {}
      const nextDark = stored === 'light' ? false : stored === 'dark' ? true : document.documentElement.classList.contains('dark')
      setDark(nextDark)
      document.documentElement.classList.toggle('dark', nextDark)
      document.documentElement.classList.toggle('light', !nextDark)
      setMounted(true)
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'prodent-theme' || event.key === null) sync()
    }
    sync()
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    document.documentElement.classList.toggle('light', !next)
    try { localStorage.setItem('prodent-theme', next ? 'dark' : 'light') } catch {}
    setDark(next)
  }

  return (
    <button type="button" onClick={toggle} aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`}
      className="inline-flex size-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      {mounted && (dark ? <Sun className="size-4" /> : <Moon className="size-4" />)}
    </button>
  )
}

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the mobile menu after route changes
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusable = () => menuRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    focusable()?.[0]?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
      if (event.key === 'Tab') {
        const items = focusable()
        if (!items?.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const isActive = useCallback((href: string) => href === '/' ? pathname === '/' : pathname.startsWith(href), [pathname])

  return (
    <header className={cn('sticky top-0 z-50 w-full border-b transition-all duration-300',
      open ? 'border-border bg-background' : scrolled ? 'border-border bg-background/80 shadow-sm backdrop-blur-xl' : 'border-transparent bg-transparent')}>
      <nav aria-label="Main" className={cn('relative z-50 mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-[height] duration-300 sm:px-6 lg:px-8', open || !scrolled ? 'h-20' : 'h-16')}>
        <BrandLogo variant="navbar" priority />
        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => <li key={link.href}><Link href={link.href} aria-current={isActive(link.href) ? 'page' : undefined}
            className={cn('rounded-sm text-sm font-medium transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring', isActive(link.href) ? 'text-primary' : 'text-muted-foreground')}>{link.label}</Link></li>)}
        </ul>
        <div className="hidden items-center gap-3 md:flex"><ThemeToggle /><WhatsAppButton label="Get in Touch" /></div>
        <button ref={triggerRef} type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'} className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background/70 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>
      <div ref={menuRef} id="mobile-menu" aria-hidden={!open} inert={!open} className={cn('fixed inset-x-0 top-20 bottom-0 z-40 flex flex-col items-start overflow-y-auto bg-background px-7 pt-[calc(env(safe-area-inset-top)+1rem)] pb-8 md:hidden', open ? 'visible opacity-100' : 'hidden')}>
        <ul className="w-full space-y-4">
          {navLinks.map((link, index) => <li key={link.href}><Link tabIndex={open ? 0 : -1} href={link.href} aria-current={isActive(link.href) ? 'page' : undefined} style={{ animationDelay: `${index * 70}ms` }} className={cn('mobile-menu-link block py-2 font-heading text-4xl font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-ring', isActive(link.href) ? 'text-primary' : 'text-foreground')}>{link.label}</Link></li>)}
        </ul>
        <div className="mt-8 flex w-full items-center gap-4"><WhatsAppButton label="Get in Touch" className="flex-1" /><ThemeToggle /></div>
      </div>
    </header>
  )
}
