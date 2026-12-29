import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { Reveal } from '@/components/reveal'

const audiences = [
  ['Dentists', 'Dental instruments and materials for day-to-day practice.'],
  ['Clinics', 'Supplies for clinical teams and their patients.'],
  ['Surgical buyers', 'Surgical instruments for professional needs.'],
]

export function AboutTeaser() {
  return <section className="border-t border-border"><div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24"><Reveal><SectionHeading eyebrow="About Prodent" align="left" title="Built for the people who practise dentistry in Mauritius" description="Prodent Ltd supplies dental and surgical instruments and dental materials to dentists, clinics and surgical buyers across Mauritius, with enquiries handled directly on WhatsApp."/><Link href="/about" className="mt-7 inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-ring">About us <ArrowRight className="size-4"/></Link></Reveal><Reveal delay={100}><ul className="divide-y divide-border rounded-3xl border border-border bg-card/70 px-6">{audiences.map(([title, description]) => <li key={title} className="py-5"><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{description}</p></li>)}</ul></Reveal></div></section>
}
