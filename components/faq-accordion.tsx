import type { FaqItem } from '@/lib/faq'

export function FaqAccordion({ items, openFirst = false }: { items: FaqItem[]; openFirst?: boolean }) {
  return <div className="flex flex-col gap-3">{items.map((item, index) => <details key={item.question} open={openFirst && index === 0} className="group rounded-2xl border border-border bg-card/80 shadow-sm transition-colors hover:border-primary/40 open:border-primary/30 focus-within:border-primary/50 motion-reduce:transition-none">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-details-marker]:hidden">
      <h3 className="text-base font-semibold leading-snug">{item.question}</h3>
      <span aria-hidden="true" className="size-2.5 shrink-0 rotate-45 border-r-2 border-b-2 border-muted-foreground transition-transform duration-200 group-open:-rotate-[135deg] motion-reduce:transition-none" />
    </summary>
    <div className="max-w-3xl px-5 pb-5 text-sm leading-7 text-muted-foreground">{item.answer.split(/\n\n+/).map((paragraph, i) => <p key={i} className={i ? 'mt-3' : ''}>{paragraph}</p>)}</div>
  </details>)}</div>
}
