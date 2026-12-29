import Link from 'next/link'
import { ArrowDown, ArrowRight, Check } from 'lucide-react'
import { WhatsAppButton } from '@/components/whatsapp-button'
import { HeroVisual } from '@/components/sections/hero-visual'

const trustPoints = ['Stocked in Mauritius', 'Quotes on WhatsApp', 'Dentists, clinics & surgical buyers']

export function Hero() {
  return (
    <section id="home" className="hero-stage relative isolate -mt-20 min-h-[100svh] overflow-hidden scroll-mt-20 pt-20">
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0 -z-20" />
      <div aria-hidden="true" className="hero-noise pointer-events-none absolute inset-0 -z-10" />
      <div className="mx-auto grid max-w-7xl items-center gap-5 px-5 pb-10 pt-7 sm:px-8 sm:pt-8 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.12fr_.88fr] lg:gap-5 lg:px-10 lg:pb-12 xl:px-12">
        <div className="relative z-10 flex flex-col items-start">
          <div className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-border/70 bg-card/60 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-muted-foreground shadow-[inset_0_1px_0_color-mix(in_oklch,var(--foreground)_5%,transparent)] backdrop-blur sm:mb-7 sm:text-[11px]">
            <span className="size-1.5 rounded-full bg-primary shadow-[0_0_12px_var(--primary)]" /> Dental &amp; Surgical Supply · Mauritius
          </div>
          <h1 className="max-w-[820px] text-balance font-heading text-[clamp(2.5rem,7.4vw,5.5rem)] font-semibold leading-[.99] tracking-[-.065em] text-foreground lg:text-[clamp(3.5rem,5vw,4.5rem)] lg:leading-[.96]">
            Precision instruments for <span className="hero-title-accent">modern dental practice.</span>
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:mt-7 sm:text-base lg:mt-5 lg:text-base xl:text-lg">
            Prodent supplies dental and surgical instruments and dental materials to dentists, clinics and surgical buyers across Mauritius.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-8 lg:mt-6">
            <WhatsAppButton label="Chat on WhatsApp" size="lg" className="h-12 px-5 text-sm shadow-[0_0_0_rgba(37,211,102,0)] hover:shadow-[0_0_24px_rgba(37,211,102,.28)] sm:px-6 sm:text-base" />
            <Link href="/catalog" className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border/80 bg-card/35 px-5 text-sm font-semibold text-foreground shadow-[inset_0_1px_0_color-mix(in_oklch,var(--foreground)_6%,transparent)] backdrop-blur transition-all hover:border-primary/50 hover:bg-card/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-6 sm:text-base">
              Browse catalog <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 sm:mt-8 sm:gap-x-6 lg:mt-6">
            {trustPoints.map((point) => <li key={point} className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm"><span className="inline-flex size-4 items-center justify-center rounded-full border border-primary/30 text-primary"><Check className="size-2.5" strokeWidth={2.5} aria-hidden="true" /></span>{point}</li>)}
          </ul>
        </div>
        <div className="relative -my-2 w-full lg:my-0"><HeroVisual /></div>
      </div>
      <a href="#about" aria-label="Scroll to learn about Prodent" className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[10px] font-medium uppercase tracking-[.18em] text-muted-foreground/75 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:flex">
        Scroll to explore <ArrowDown className="size-3.5" aria-hidden="true" />
      </a>
    </section>
  )
}
