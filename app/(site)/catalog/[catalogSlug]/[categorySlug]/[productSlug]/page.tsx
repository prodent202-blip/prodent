import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon'
import { CatalogBreadcrumb } from '@/components/catalog/breadcrumb'
import { ProductGallery } from '@/components/catalog/product-gallery'
import { CatalogProductCard } from '@/components/catalog/catalog-product-card'
import { StickyProductEnquiry } from '@/components/catalog/sticky-product-enquiry'
import { ProductDescription } from '@/components/catalog/product-description'
import { descriptionPlainText, excerpt } from '@/lib/format-description'
import { productHref } from '@/lib/catalog-links'
import { buildProductWhatsAppLink } from '@/lib/contact'
import { safeGetContactInfo, getProductPageData } from '@/lib/supabase/queries'
import { Reveal } from '@/components/reveal'
import { absoluteUrl } from '@/lib/site-url'

type PageProps = { params: Promise<{ catalogSlug: string; categorySlug: string; productSlug: string }> }
function imageUrls(data: NonNullable<Awaited<ReturnType<typeof getProductPageData>>>): string[] {
  const urls = data.product.images.map((image) => image.image_url).filter((url) => typeof url === 'string' && !!url.trim())
  if (urls.length) return urls
  return data.product.image_url?.trim() ? [data.product.image_url] : []
}
function absoluteImage(value: string): boolean { try { return new URL(value).protocol === 'https:' || new URL(value).protocol === 'http:' } catch { return false } }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { catalogSlug, categorySlug, productSlug } = await params
  const data = await getProductPageData(catalogSlug, categorySlug, productSlug)
  if (!data) return { title: 'Product | Prodent' }
  const description = excerpt(data.product.description, 155) || `${data.product.name} from Prodent: dental and surgical supplies in Mauritius. Enquire on WhatsApp for availability and pricing.`
  const images = imageUrls(data).filter(absoluteImage)
  return { title: { absolute: `${data.product.name} | ${data.category.name} | Prodent` }, description: description.slice(0, 155), openGraph: { title: `${data.product.name} | ${data.category.name} | Prodent`, description: description.slice(0, 155), ...(images[0] ? { images: [images[0]] } : {}) } }
}

export default async function ProductPage({ params }: PageProps) {
  const { catalogSlug, categorySlug, productSlug } = await params
  const [data, contact] = await Promise.all([getProductPageData(catalogSlug, categorySlug, productSlug), safeGetContactInfo()])
  if (!data) notFound()
  const { product, category, catalog, related } = data
  const urls = imageUrls(data)
  const canonical = productHref(catalog.slug, category.slug, product.slug)
  const whatsappHref = buildProductWhatsAppLink(contact, product.name)
  const description = descriptionPlainText(product.description)
  const summary = excerpt(product.description)
  const emailBody = `Hello Prodent,\n\nI'd like to enquire about: ${product.name}\n\nPlease share availability and pricing.`
  const breadcrumbItems = [
    { label: 'Home', href: '/' }, { label: 'Catalog', href: '/catalog' },
    { label: catalog.name, href: `/catalog/${catalog.slug}` },
    { label: category.name, href: `/catalog/${catalog.slug}/${category.slug}` }, { label: product.name },
  ]
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: breadcrumbItems.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.label, item: absoluteUrl(i < breadcrumbItems.length - 1 ? item.href! : canonical) })) },
    { '@context': 'https://schema.org', '@type': 'Product', name: product.name, ...(description ? { description: excerpt(product.description, 300) } : {}), image: urls.filter(absoluteImage), category: category.name, url: absoluteUrl(canonical) },
  ]

  return <>
    <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
    <div className="relative isolate overflow-hidden border-b border-border/70 bg-card/35">
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-[-8%] size-[28rem] rounded-full bg-primary/10 blur-[100px]" />
      <div className="relative mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:px-8">
        <CatalogBreadcrumb items={breadcrumbItems} />
      </div>
      <section className="relative mx-auto grid max-w-6xl grid-cols-1 gap-7 px-4 pb-10 pt-5 sm:px-6 sm:pb-14 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:pb-16 lg:pt-9">
        <Reveal className="order-2 lg:order-1"><ProductGallery name={product.name} urls={urls} /></Reveal>
        <Reveal delay={100} className="order-1 flex flex-col justify-center lg:order-2">
          <Link href={`/catalog/${catalog.slug}/${category.slug}`} className="mb-3 w-fit text-xs font-bold uppercase tracking-[0.2em] text-primary hover:underline">{category.name}</Link>
          <h1 className="text-balance font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
            <Link href={`/catalog/${catalog.slug}`} className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-muted-foreground hover:text-primary">{catalog.name}</Link>
            <Link href={`/catalog/${catalog.slug}/${category.slug}`} className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-muted-foreground hover:text-primary">{category.name}</Link>
            <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-primary">Quotes on WhatsApp</span>
          </div>
          {summary ? <p className="mt-5 max-w-prose text-pretty leading-relaxed text-muted-foreground">{summary}</p> : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#128c45] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(18,140,69,.22)] transition hover:-translate-y-0.5 hover:bg-[#08783a] hover:shadow-[0_0_24px_rgba(18,140,69,.28)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#128c45]"><WhatsAppIcon className="size-5 shrink-0" />Enquire on WhatsApp</a>
            <a href={`mailto:${contact.email}?subject=${encodeURIComponent(`Enquiry: ${product.name}`)}&body=${encodeURIComponent(emailBody)}`} className="inline-flex h-12 items-center rounded-full border border-border bg-background/45 px-5 text-sm font-semibold text-foreground transition hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary">Enquire by email</a>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">We confirm availability and pricing directly.</p>
        </Reveal>
      </section>
    </div>
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 pb-28 sm:px-6 sm:py-14 lg:space-y-16 lg:px-8 lg:py-16 lg:pb-16">
      <section aria-labelledby="product-details-heading"><h2 id="product-details-heading" className="mb-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Product details</h2><div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)] lg:gap-12"><div className="max-w-prose">{product.description ? <ProductDescription description={product.description} /> : <p className="leading-7 text-muted-foreground">Contact us for more information about this product.</p>}</div><aside className="hidden lg:block"><div className="sticky top-24 rounded-3xl border border-border bg-card/70 p-6 shadow-lg shadow-foreground/5 backdrop-blur-xl"><h3 className="text-xl font-bold tracking-tight text-foreground">{product.name}</h3><p className="mt-2 text-sm text-muted-foreground">We confirm availability and pricing directly.</p><div className="mt-5 flex flex-col gap-2"><a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#128c45] px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#08783a] hover:shadow-[0_0_24px_rgba(18,140,69,.28)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#128c45]"><WhatsAppIcon className="size-5 shrink-0" />Enquire on WhatsApp</a><a href={`mailto:${contact.email}?subject=${encodeURIComponent(`Enquiry: ${product.name}`)}&body=${encodeURIComponent(emailBody)}`} className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-background/50 px-4 text-sm font-semibold text-foreground transition hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary">Enquire by email</a></div><div className="mt-5 flex flex-wrap gap-2 text-xs font-medium"><Link href={`/catalog/${catalog.slug}`} className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-muted-foreground hover:text-primary">{catalog.name}</Link><Link href={`/catalog/${catalog.slug}/${category.slug}`} className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-muted-foreground hover:text-primary">{category.name}</Link></div></div></aside></div></section>
      <section aria-labelledby="how-to-order-heading" className="rounded-3xl border border-border bg-card/55 p-6 shadow-sm sm:p-8"><h2 id="how-to-order-heading" className="text-2xl font-bold tracking-tight text-foreground">How to order</h2><ol className="mt-5 grid gap-4 sm:grid-cols-3">{['Browse the catalog and find what you need.', 'Message us on WhatsApp with your enquiry.', 'We confirm availability and pricing directly.'].map((step, i) => <li key={step} className="flex gap-3"><span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{i + 1}</span><p className="pt-1 text-sm leading-relaxed text-muted-foreground">{step}</p></li>)}</ol></section>
      {related.length ? <section aria-labelledby="related-products-heading"><h2 id="related-products-heading" className="mb-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">More in {category.name}</h2><ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((item, i) => <Reveal as="li" key={item.id} delay={i * 70} className="h-full"><CatalogProductCard product={item} contact={contact} catalogSlug={catalog.slug} categorySlug={category.slug} /></Reveal>)}</ul></section> : null}
    </div>
    <StickyProductEnquiry name={product.name} href={whatsappHref} />
  </>
}
