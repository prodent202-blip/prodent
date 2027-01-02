'use client'

import { useState } from 'react'
import { formatDescription } from '@/lib/format-description'

function InlineText({ text, bold = [] }: { text: string; bold?: string[] }) {
  if (!bold.length) return <>{text}</>
  const pieces: React.ReactNode[] = []
  let rest = text
  while (rest) {
    const matches = bold.map((value) => ({ value, index: rest.indexOf(value) })).filter((item) => item.index >= 0).sort((a, b) => a.index - b.index)
    if (!matches.length) { pieces.push(rest); break }
    const match = matches[0]
    if (match.index) pieces.push(rest.slice(0, match.index))
    pieces.push(<strong key={`${pieces.length}-${match.index}`} className="font-semibold text-foreground">{match.value}</strong>)
    rest = rest.slice(match.index + match.value.length)
  }
  return <>{pieces}</>
}

export function ProductDescription({ description }: { description: string | null }) {
  const blocks = formatDescription(description)
  const [expanded, setExpanded] = useState(false)
  const visible = blocks.length > 8 && !expanded ? blocks.slice(0, 6) : blocks
  return <div>
    <div className="space-y-5">
      {visible.map((block, index) => block.type === 'heading'
        ? <h3 key={index} className="pt-2 text-xl font-semibold text-foreground"><InlineText text={block.text} /></h3>
        : block.type === 'list'
          ? <ul key={index} className="space-y-3 pl-1">{block.items.map((item, i) => { const separator = item.indexOf(':'); const hasLeadIn = separator > 0 && separator <= 60; return <li key={i} className="flex gap-3 leading-relaxed text-muted-foreground"><span className="mt-[.65em] size-1.5 shrink-0 rounded-full bg-primary" /><span>{hasLeadIn ? <><strong className="font-semibold text-foreground">{item.slice(0, separator + 1)}</strong>{` ${item.slice(separator + 1).trimStart()}`}</> : item}</span></li> })}</ul>
          : <p key={index} className="max-w-prose leading-7 text-muted-foreground"><InlineText text={block.text} bold={block.bold} /></p>)}
    </div>
    {blocks.length > 8 ? <button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)} className="mt-5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Show {expanded ? 'less' : 'more'}</button> : null}
  </div>
}
