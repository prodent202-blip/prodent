'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

const callouts = [
  { label: 'Surgical' },
  { label: 'Orthodontic' },
  { label: 'Rotary & Endodontic' },
]

export function HeroVisual() {
  const stageRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const spotlightRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef({ x: 0, y: 0, active: false })

  useEffect(() => {
    const stage = stageRef.current
    const image = imageRef.current
    const spotlight = spotlightRef.current
    if (!stage || !image || !spotlight) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointerQuery = window.matchMedia('(pointer: coarse)')
    if (motionQuery.matches || pointerQuery.matches) return

    let frame = 0
    const render = () => {
      frame = 0
      const { x, y, active } = pointerRef.current
      image.style.transform = active
        ? `translate3d(${x * 8}px, ${y * 8}px, 0) rotateX(${-y * 1.1}deg) rotateY(${x * 1.1}deg)`
        : 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg)'
      spotlight.style.transform = `translate3d(${x * 42}px, ${y * 42}px, 0)`
      spotlight.style.opacity = active ? '1' : '0'
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(render) }
    const move = (event: PointerEvent) => {
      const bounds = stage.getBoundingClientRect()
      pointerRef.current = {
        x: Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2)),
        y: Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2)),
        active: true,
      }
      spotlight.style.left = `${event.clientX - bounds.left}px`
      spotlight.style.top = `${event.clientY - bounds.top}px`
      schedule()
    }
    const leave = () => { pointerRef.current.active = false; schedule() }
    stage.addEventListener('pointermove', move, { passive: true })
    stage.addEventListener('pointerleave', leave)
    return () => {
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerleave', leave)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={stageRef} className="hero-art relative mx-auto aspect-[4/3] w-full max-w-[620px] overflow-hidden rounded-3xl border border-[#7ddfd2]/20 bg-[#07131b] shadow-[0_30px_90px_-30px_rgba(0,0,0,.72),0_0_55px_-25px_rgba(45,212,191,.4),inset_0_1px_0_rgba(255,255,255,.12)] [perspective:900px] motion-safe:animate-[hero-stage-in_900ms_cubic-bezier(.2,.7,.2,1)_both]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(90deg,rgba(45,212,191,.07)_1px,transparent_1px),linear-gradient(rgba(45,212,191,.07)_1px,transparent_1px)] bg-[size:42px_42px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_82%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -inset-[30%] z-10 opacity-25 motion-safe:animate-[hero-orbit_42s_linear_infinite] motion-reduce:animate-none">
        <div className="absolute inset-[10%] rounded-full border border-teal-200/20" />
        <div className="absolute inset-[20%] rounded-full border border-teal-200/15" />
        <div className="absolute inset-[30%] rounded-full border border-teal-200/10" />
      </div>
      <div ref={imageRef} className="absolute inset-0 transition-transform duration-500 ease-out motion-reduce:transform-none">
        <picture className="absolute inset-0 block">
          <source media="(max-width: 767px)" srcSet="/images/hero/hero-instruments-sm.webp" />
          <img src="/images/hero/hero-instruments.webp" alt="Polished stainless steel dental instruments on a dark surface" width="1600" height="1200" fetchPriority="high" sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 620px" className="size-full object-cover opacity-0 [animation:hero-image-in_900ms_ease_350ms_forwards]" />
        </picture>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_35%,#07131b_115%),linear-gradient(180deg,rgba(7,19,27,.08),rgba(7,19,27,.32))]" />
      <div ref={spotlightRef} aria-hidden="true" className="pointer-events-none absolute z-20 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,.22),transparent_68%)] opacity-0 transition-opacity duration-500" />
      <div className="absolute inset-x-0 bottom-0 z-30 flex flex-wrap justify-center gap-2 p-3 sm:gap-2.5 sm:p-5">
        {callouts.map((callout, index) => (
          <Link key={callout.label} href="/catalog" className="rounded-full border border-white/20 bg-[#07131b]/75 px-3 py-2 text-[9px] font-semibold uppercase tracking-[.15em] text-white shadow-[0_8px_25px_rgba(0,0,0,.25)] backdrop-blur-md transition-colors hover:border-teal-200/60 hover:text-teal-100 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-teal-200 [animation:hero-chip-in_600ms_cubic-bezier(.2,.7,.2,1)_both] motion-reduce:animate-none" style={{ animationDelay: `${650 + index * 140}ms` }}>
            {callout.label}
          </Link>
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-teal-100/40 to-transparent" />
    </div>
  )
}
