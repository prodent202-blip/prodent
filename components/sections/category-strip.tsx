import { safeGetCatalogs } from '@/lib/supabase/queries'

export async function CategoryStrip() {
  const catalogs = await safeGetCatalogs()
  const names = catalogs.length ? catalogs.map((catalog) => catalog.name) : ['Dental instruments', 'Surgical instruments', 'Dental materials']
  const text = names.join(' · ')
  const duration = `${Math.max(1, text.length * 0.7)}s`
  return <div aria-label="Catalog categories" className="overflow-hidden border-y border-border bg-card/50 py-3"><div className="catalog-marquee"><div aria-hidden="true" className="catalog-marquee-track" style={{ '--catalog-marquee-duration': duration } as React.CSSProperties}><span>{text} · </span><span>{text} · </span></div></div></div>
}
