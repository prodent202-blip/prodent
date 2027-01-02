import type { Metadata } from 'next'
import Link from 'next/link'
import { FaqAccordion } from '@/components/faq-accordion'
import { Reveal } from '@/components/reveal'
import { WhatsAppButton } from '@/components/whatsapp-button'
import { getFaqGroups } from '@/lib/faq'
import { safeGetContactInfo } from '@/lib/supabase/queries'

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Answers about ordering, enquiries and products from Prodent, a dental and surgical supplier in Grand Baie, Mauritius.',
  alternates: { canonical: '/faq' },
}

export default async function FaqPage() {
  const groups = getFaqGroups(await safeGetContactInfo())
  return <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
    <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground"><Link href="/" className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">Home</Link><span className="mx-2">/</span><span aria-current="page" className="text-foreground">FAQ</span></nav>
    <Reveal><div className="flex flex-col items-start gap-3"><span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">FAQ</span><h1 className="text-balance font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Frequently asked questions</h1><p className="max-w-2xl leading-relaxed text-muted-foreground">Quick answers about ordering and our products. Cannot find yours? Message us on WhatsApp.</p></div></Reveal>
    <div className="mt-12 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="FAQ groups" className="scrollbar-none flex gap-2 overflow-x-auto pb-2 lg:sticky lg:top-24 lg:h-fit lg:flex-col lg:overflow-visible"><span className="sr-only">Jump to a question group</span>{groups.map(group => <a key={group.id} href={`#${group.id}`} className="shrink-0 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">{group.title}</a>)}</nav>
      <div className="space-y-10">{groups.map((group, index) => <section key={group.id} id={group.id} className="scroll-mt-24"><h2 className="mb-4 font-heading text-2xl font-bold tracking-tight text-foreground">{group.title}</h2><FaqAccordion items={group.items} openFirst={index === 0} /></section>)}</div>
    </div>
    <Reveal><section className="mt-16 rounded-3xl border border-border bg-card p-8 shadow-sm sm:p-10"><h2 className="font-heading text-2xl font-bold text-foreground">Still have a question?</h2><div className="mt-5 flex flex-col gap-3 sm:flex-row"><WhatsAppButton label="Message us on WhatsApp" message="Hello Prodent, I have a question about:"/><Link href="/catalog" className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-transparent px-5 text-sm font-semibold text-foreground transition hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none">Browse catalog</Link></div></section></Reveal>
  </div>
}
