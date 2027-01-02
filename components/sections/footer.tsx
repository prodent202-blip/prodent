import Link from 'next/link'
import type { ContactInfo } from '@/lib/contact'
import { buildWhatsAppLink } from '@/lib/contact'
import { navLinks, siteConfig } from '@/lib/site-config'
import { ContactDetails } from '@/components/contact-details'
import { SocialLinks } from '@/components/social-links'
import { safeGetCatalogs } from '@/lib/supabase/queries'
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon'
import { BrandLogo } from '@/components/brand-logo'

function formatWhatsAppNumber(value: string): string {
  const digits = value.replace(/\D/g, '')
  if (digits.startsWith('230') && digits.length === 11) return `+230 ${digits.slice(3, 7)} ${digits.slice(7)}`
  if (digits.length > 7 && digits.length <= 15) return `+${digits.slice(0, digits.length - 7)} ${digits.slice(-7, -4)} ${digits.slice(-4)}`
  return digits || value
}

type FooterProps = { contact: ContactInfo }
const footerHeadingClass = 'text-sm font-semibold uppercase tracking-wide text-white'

export async function Footer({ contact }: FooterProps) {
  const year = new Date().getFullYear()
  const catalogs = (await safeGetCatalogs()).slice(0, 6)
  return <footer className="border-t border-white/15 bg-[#101a2b] text-white"><div className="mx-auto max-w-6xl px-4 pt-6 pb-5 sm:px-6 lg:px-8 lg:pt-8 lg:pb-8"><div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
    <div className="flex flex-col gap-4"><BrandLogo variant="footer" /><p className="max-w-xs text-pretty text-sm leading-relaxed text-white/80">{siteConfig.tagline}</p></div>
    <nav aria-label="Quick links" className="flex flex-col gap-4"><h2 className={footerHeadingClass}>Quick links</h2><ul className="flex flex-col gap-2.5">{navLinks.flatMap((link) => [<li key={link.href}><Link href={link.href} className="text-sm text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white">{link.label}</Link></li>, ...(link.href === '/about' ? [<li key="/faq"><Link href="/faq" className="text-sm text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white">FAQ</Link></li>] : [])])}</ul></nav>
    <nav aria-label="Catalogs" className="flex flex-col gap-4"><h2 className={footerHeadingClass}>Catalogs</h2><ul className="flex flex-col gap-2.5">{catalogs.map((catalog) => <li key={catalog.id}><Link href={`/catalog/${catalog.slug}`} className="text-sm text-white/85 hover:text-white focus-visible:outline-2 focus-visible:outline-white">{catalog.name}</Link></li>)}</ul></nav>
    <div className="flex flex-col gap-4"><h2 className={footerHeadingClass}>Contact</h2><ContactDetails contact={contact} variant="inverted"/><a href={buildWhatsAppLink(contact)} target="_blank" rel="noopener noreferrer" aria-label="Chat with Prodent on WhatsApp" className="flex items-center gap-3 text-sm text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><WhatsAppIcon className="size-4 shrink-0 text-white/80"/><span>{formatWhatsAppNumber(contact.whatsappNumber)}</span></a><SocialLinks className="mt-1" tone="inverted"/></div>
    </div><div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/20 pt-6 sm:flex-row"><p className="text-sm text-white/80">&copy; {year} {siteConfig.legalName}. All rights reserved.</p><p className="text-sm text-white/80">Grand Baie, Mauritius</p></div></div></footer>
}
