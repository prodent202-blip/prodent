import { SectionHeading } from '@/components/section-heading'
import { Reveal } from '@/components/reveal'

const steps = [
  ['Browse the catalog', 'Explore catalogs to find the products you need.'],
  ['Message us on WhatsApp', 'Send the team your enquiry and product details.'],
  ['Confirm availability and pricing', 'We will confirm the details directly with you.'],
]

export function HowToOrder() {
  return <section className="border-t border-border bg-card/30"><div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"><Reveal><SectionHeading eyebrow="How it works" title="Three steps to your order"/></Reveal><ol className="relative mt-12 grid gap-8 md:grid-cols-3"><div aria-hidden="true" className="order-line absolute left-[calc(16.6667%+20px)] right-[calc(16.6667%+20px)] top-5 hidden h-px bg-primary/40 md:block"/><div aria-hidden="true" className="order-line absolute bottom-10 left-5 top-10 w-px origin-top bg-primary/40 md:hidden"/>{steps.map(([title, description], i) => <Reveal as="li" delay={i * 100} key={title} className="relative"><span className="relative z-10 inline-flex size-10 items-center justify-center rounded-full border border-primary/50 bg-background text-sm font-semibold text-primary">{String(i + 1).padStart(2, '0')}</span><h3 className="mt-5 font-heading text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p></Reveal>)}</ol></div></section>
}
