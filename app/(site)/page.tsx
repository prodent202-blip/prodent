import { Hero } from '@/components/sections/hero'
import { AboutTeaser } from '@/components/sections/about-teaser'
import { CatalogTeaser } from '@/components/sections/catalog-teaser'
import { WhyChooseUs } from '@/components/sections/why-choose-us'
import { CtaSection } from '@/components/sections/cta-section'
import { CategoryStrip } from '@/components/sections/category-strip'
import { HowToOrder } from '@/components/sections/how-to-order'

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoryStrip />
      <CatalogTeaser />
      <WhyChooseUs />
      <AboutTeaser />
      <HowToOrder />
      <CtaSection />
    </>
  )
}
