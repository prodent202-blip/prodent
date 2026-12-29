import { MapPin, MessageCircle, Layers3, Headset } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { Reveal } from '@/components/reveal'

const features = [
  { title: 'Stocked locally', description: 'Based in Grand Baie, supplying practices across Mauritius.', icon: MapPin },
  { title: 'Quotes on WhatsApp', description: 'Message us, and we confirm availability and pricing directly.', icon: MessageCircle },
  { title: 'Range for the whole practice', description: 'Dental instruments, surgical instruments and dental materials in one place.', icon: Layers3 },
  { title: 'Direct support', description: 'Talk to the team that sources and supplies your products.', icon: Headset },
]

export function WhyChooseUs() {
  return <section id="why-us" className="scroll-mt-20 border-t border-border bg-card/30"><div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"><Reveal><SectionHeading eyebrow="Why Prodent" title="A dependable supply partner for Mauritian dental practice"/></Reveal><ul className="mt-12 grid gap-4 sm:grid-cols-2">{features.map((feature, i) => <Reveal as="li" key={feature.title} delay={i * 90} className="rounded-2xl border border-border bg-card/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"><feature.icon className="size-5 text-primary" aria-hidden="true"/><h3 className="mt-5 font-semibold">{feature.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.description}</p></Reveal>)}</ul></div></section>
}
