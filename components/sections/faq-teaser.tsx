import Link from 'next/link'
import { FaqAccordion } from '@/components/faq-accordion'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { getFaqGroups } from '@/lib/faq'
import { safeGetContactInfo } from '@/lib/supabase/queries'

export async function FaqTeaser() {
  const contact = await safeGetContactInfo()
  const items = getFaqGroups(contact).flatMap(group => group.items).slice(0, 5)
  return <section><div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"><Reveal><SectionHeading eyebrow="FAQ" title="Questions before you enquire" /></Reveal><Reveal delay={80}><div className="mx-auto mt-10 max-w-4xl"><FaqAccordion items={items} /><div className="mt-6 text-center"><Link href="/faq" className="inline-flex rounded-full border border-border bg-transparent px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none">See all questions</Link></div></div></Reveal></div></section>
}
