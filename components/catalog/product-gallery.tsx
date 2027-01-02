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
      <Image key={active} src={active} alt={name} fill priority={activeIndex === 0} loading={activeIndex === 0 ? 'eager' : 'lazy'} sizes="(max-width: 1024px) 100vw, 50vw" className="p-6 object-contain mix-blend-multiply sm:p-10" onError={() => setFailed((items) => [...items, active])} />
      {valid.length > 1 ? <>
        <button type="button" aria-label="Previous product photo" onClick={() => select(activeIndex - 1)} className="absolute left-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white shadow-md ring-1 ring-white/35 backdrop-blur opacity-100 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"><ChevronLeft className="size-5" /></button>
        <button type="button" aria-label="Next product photo" onClick={() => select(activeIndex + 1)} className="absolute right-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white shadow-md ring-1 ring-white/35 backdrop-blur opacity-100 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"><ChevronRight className="size-5" /></button>
        <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-2" aria-label="Product photo pagination">{valid.map((url, i) => <button key={url} type="button" aria-label={`Show photo ${i + 1} of ${valid.length}`} aria-current={i === activeIndex ? 'true' : undefined} onClick={() => setIndex(i)} className={`size-2 rounded-full ring-1 ring-white/60 transition-colors ${i === activeIndex ? 'bg-slate-900' : 'bg-slate-900/35 hover:bg-slate-900/60'}`} />)}</div>
      </> : null}
    </div>
    {valid.length > 1 ? <div className="mt-3 flex snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible" onKeyDown={(event) => { if (event.key === 'ArrowRight') { event.preventDefault(); select(activeIndex + 1) } if (event.key === 'ArrowLeft') { event.preventDefault(); select(activeIndex - 1) } }}>
      {valid.map((url, i) => <button key={url} type="button" aria-label={`Show ${name} photo ${i + 1}`} aria-current={i === activeIndex ? 'true' : undefined} onClick={() => setIndex(i)} className={`relative aspect-square w-20 shrink-0 snap-start overflow-hidden rounded-xl bg-[#fafafa] p-2 shadow-[inset_0_1px_4px_rgba(15,23,42,0.07)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:w-auto ${i === activeIndex ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : 'border border-border'}`}><Image src={url} alt={`${name} - photo ${i + 1}`} fill sizes="80px" loading="lazy" className="p-2 object-contain mix-blend-multiply" onError={() => setFailed((items) => [...items, url])} /></button>)}
    </div> : null}
  </div>
}
