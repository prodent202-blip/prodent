'use client'

import { useEffect, useState } from 'react'
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon'

export function StickyProductEnquiry({ name, href }: { name: string; href: string }) {
  const [footerVisible, setFooterVisible] = useState(false)
  useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), { threshold: 0.01 })
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])
  return <div aria-hidden={footerVisible} inert={footerVisible} className={`fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/85 px-4 pt-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(10,25,45,.12)] backdrop-blur-xl transition-transform lg:hidden ${footerVisible ? 'translate-y-full' : 'translate-y-0'}`}>
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
      <span className="min-w-0 truncate text-sm font-semibold text-foreground">{name}</span>
      <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#128c45] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#08783a] hover:shadow-[0_0_24px_rgba(18,140,69,.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128c45]"><WhatsAppIcon className="size-5 shrink-0" />Enquire</a>
    </div>
  </div>
}
