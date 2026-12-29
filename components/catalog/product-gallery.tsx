'use client'

import Image from 'next/image'
import { useCallback, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function ProductGallery({ name, urls }: { name: string; urls: string[] }) {
  const [failed, setFailed] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const valid = urls.filter((url) => url.trim() && !failed.includes(url))
  const activeIndex = Math.min(index, Math.max(valid.length - 1, 0))
  const active = valid[activeIndex]
  const select = useCallback((next: number) => setIndex((next + valid.length) % valid.length), [valid.length])
  if (!active) return <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[#fafafa] shadow-[inset_0_1px_8px_rgba(15,23,42,0.08)]"><Image src="/placeholder.svg" alt={name} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="p-8 object-contain" /></div>
  return <div>
    <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl bg-[#fafafa] shadow-[inset_0_1px_8px_rgba(15,23,42,0.08)]">
      <Image key={active} src={active} alt={name} fill priority={activeIndex === 0} loading={activeIndex === 0 ? 'eager' : 'lazy'} sizes="(max-width: 1024px) 100vw, 50vw" className="p-6 object-contain sm:p-10" onError={() => setFailed((items) => [...items, active])} />
      {valid.length > 1 ? <>
        <button type="button" aria-label="Previous product photo" onClick={() => select(activeIndex - 1)} className="absolute left-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md opacity-100 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 lg:opacity-0 lg:group-hover:opacity-100"><ChevronLeft className="size-5" /></button>
        <button type="button" aria-label="Next product photo" onClick={() => select(activeIndex + 1)} className="absolute right-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md opacity-100 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 lg:opacity-0 lg:group-hover:opacity-100"><ChevronRight className="size-5" /></button>
      </> : null}
    </div>
    {valid.length > 1 ? <div className="mt-3 flex snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible" onKeyDown={(event) => { if (event.key === 'ArrowRight') { event.preventDefault(); select(activeIndex + 1) } if (event.key === 'ArrowLeft') { event.preventDefault(); select(activeIndex - 1) } }}>
      {valid.map((url, i) => <button key={url} type="button" aria-label={`Show ${name} photo ${i + 1}`} aria-current={i === activeIndex} onClick={() => setIndex(i)} className={`relative aspect-square w-20 shrink-0 snap-start overflow-hidden rounded-xl bg-[#fafafa] p-2 shadow-[inset_0_1px_4px_rgba(15,23,42,0.07)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:w-auto ${i === activeIndex ? 'ring-2 ring-primary' : 'border border-border'}`}><Image src={url} alt={`${name} - photo ${i + 1}`} fill sizes="80px" loading="lazy" className="p-2 object-contain" onError={() => setFailed((items) => [...items, url])} /></button>)}
    </div> : null}
    {valid.length > 1 ? <div className="mt-2 flex justify-center gap-2 lg:hidden" aria-hidden="true">{valid.map((url, i) => <span key={url} className={`size-1.5 rounded-full ${i === activeIndex ? 'bg-primary' : 'bg-muted-foreground/35'}`} />)}</div> : null}
  </div>
}
