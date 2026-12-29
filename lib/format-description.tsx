'use client'

import { useState } from 'react'

/* Representative cases:
 * "A useful item." => [{ type: "paragraph", text: "A useful item." }]
 * "Features:\n- Easy to use\n- Compact" => heading + one list
 * "## Usage\nApply as directed." => heading + paragraph
 * "Key FeaturesDurable design" => heading + paragraph
 * "<p>Clear <strong>detail</strong>.</p>" => paragraph with safe bold text
 * "<script>alert(1)</script><p>Safe</p>" => paragraph "Safe"
 * "• First\n• Second" => one list with two items
 * "   " => []
 */

export type DescriptionBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string; bold?: string[] }
  | { type: 'list'; items: string[] }

const entityMap: Record<string, string> = { amp: '&', nbsp: ' ', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'" }
function decode(value: string): string {
  return value.replace(/&(#39|amp|nbsp|lt|gt|quot|apos);/gi, (entity, key: string) => entityMap[key.toLowerCase()] ?? entity)
}
function clean(value: string): string { return decode(value).replace(/\s+/g, ' ').trim() }
function useful(value: string): boolean { return !!value.trim() && /[\p{L}\p{N}]/u.test(value) }

export function formatDescription(input: string | null | undefined): DescriptionBlock[] {
  const source = (input ?? '').trim()
  if (!source) return []
  const blocks: DescriptionBlock[] = []
  const addParagraph = (text: string, bold: string[] = []) => {
    const normalized = clean(text)
    if (useful(normalized)) blocks.push(bold.length ? { type: 'paragraph', text: normalized, bold } : { type: 'paragraph', text: normalized })
  }
  const safeSource = source.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
  if (/<\/?(?:h[1-6]|p|li|br|strong|b)\b/i.test(safeSource)) {
    const tokenPattern = /<\/?(?:h[1-6]|p|li|br|strong|b)\b[^>]*>|<[^>]*>|[^<]+/gi
    let mode: 'paragraph' | 'heading' | 'list' = 'paragraph'
    let text = ''
    let boldText = ''
    let bold: string[] = []
    let inBold = false
    const flush = () => {
      if (mode === 'heading') { const value = clean(text).replace(/\s*:?\s*$/, ''); if (useful(value)) blocks.push({ type: 'heading', text: value }) }
      else if (mode === 'list') { const value = clean(text); if (useful(value)) { const last = blocks[blocks.length - 1]; if (last?.type === 'list') last.items.push(value); else blocks.push({ type: 'list', items: [value] }) } }
      else addParagraph(text, bold)
      text = ''; bold = []; boldText = ''; inBold = false
    }
    for (const token of safeSource.match(tokenPattern) ?? []) {
      const tag = token.match(/^<\/?([a-z0-9]+)/i)
      const name = tag?.[1]?.toLowerCase()
      const closing = /^<\//.test(token)
      if (name && /^h[1-6]$/.test(name)) { if (!closing) { flush(); mode = 'heading' } else { flush(); mode = 'paragraph' } }
      else if (name === 'p') { if (!closing) { flush(); mode = 'paragraph' } else flush() }
      else if (name === 'li') { if (!closing) { flush(); mode = 'list' } else flush() }
      else if (name === 'br') { text += ' ' }
      else if (name === 'strong' || name === 'b') { if (!closing) { boldText = ''; inBold = true } else { if (boldText) bold.push(boldText); boldText = ''; inBold = false } }
      else if (!token.startsWith('<')) { const decoded = decode(token); text += decoded; if (inBold) boldText += decoded }
    }
    flush()
    return blocks
  }
  const known = ['Key Features', 'Recommended Settings', 'Heat Activation', 'Specifications', 'Indications', 'Applications', 'Packaging', 'Benefits', 'Features', 'Sizes', 'Usage']
  let list: string[] = []
  const flushList = () => { if (list.length) blocks.push({ type: 'list', items: list }); list = [] }
  for (const rawLine of source.replace(/\r/g, '').split('\n')) {
    let line = rawLine.trim()
    if (!line) { flushList(); continue }
    const merged = known.find((word) => line.toLowerCase().startsWith(word.toLowerCase()) && line.length > word.length && !/[\s:]/.test(line[word.length]))
    if (merged) { flushList(); blocks.push({ type: 'heading', text: merged }); line = line.slice(merged.length).trim() }
    if (!line) continue
    if (/^#{1,6}\s+/.test(line)) { flushList(); blocks.push({ type: 'heading', text: clean(line.replace(/^#{1,6}\s+/, '')).replace(/\s*:?\s*$/, '') }); continue }
    const item = line.match(/^(?:[-*•–]|\d+[.)])\s+(.+)$/)
    if (item) { list.push(clean(item[1])); continue }
    flushList()
    if (/^[\p{L}\p{N}][^.!?]{0,59}:$/u.test(line)) { blocks.push({ type: 'heading', text: clean(line).replace(/\s*:?\s*$/, '') }); continue }
    if (line.length <= 60 && /^[A-Z][\p{L}\p{N}\s&/()'-]*$/u.test(line) && !/[.!?]$/.test(line)) { blocks.push({ type: 'heading', text: clean(line) }); continue }
    addParagraph(line)
  }
  flushList()
  return blocks.filter((block) => block.type === 'list' ? block.items.some(useful) : useful(block.text))
}

export function descriptionPlainText(value: string | null | undefined): string {
  return formatDescription(value).map((block) => block.type === 'list' ? block.items.join(' ') : block.text).join(' ').replace(/\s+/g, ' ').trim()
}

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

export function DescriptionContent({ description }: { description: string | null }) {
  const blocks = formatDescription(description)
  const [expanded, setExpanded] = useState(false)
  const visible = blocks.length > 8 && !expanded ? blocks.slice(0, 6) : blocks
  return <div>
    <div className="space-y-5">
      {visible.map((block, index) => block.type === 'heading'
        ? <h3 key={index} className="pt-2 text-xl font-semibold text-foreground"><InlineText text={block.text} /></h3>
        : block.type === 'list'
          ? <ul key={index} className="space-y-2 pl-1">{block.items.map((item, i) => <li key={i} className="flex gap-3 leading-relaxed text-muted-foreground"><span className="mt-[.65em] size-1.5 shrink-0 rounded-full bg-primary" /><span>{item}</span></li>)}</ul>
          : <p key={index} className="max-w-prose leading-7 text-muted-foreground"><InlineText text={block.text} bold={block.bold} /></p>)}
    </div>
    {blocks.length > 8 ? <button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)} className="mt-5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Show {expanded ? 'less' : 'more'}</button> : null}
  </div>
}
