/*
 * Excerpt examples:
 * "<p></p><p>The Dental Self-Aspirating Syringe is a precision-engineered anesthetic delivery device.</p>"
 *   => "The Dental Self-Aspirating Syringe is a precision-engineered anesthetic delivery device."
 * "<h3>Key Features</h3><p>Reliable design &amp; easy handling.</p>" => "Reliable design & easy handling."
 * "First line<br>Second&nbsp;line" => "First line Second line"
 * "A description that keeps whole words at the character limit..." => "A description that keeps whole words…"
 *
 * Description formatting examples:
 * "<h3>Key Features</h3><p><strong>Manual Aspiration Control:</strong> Traditional thumb-ring operation allows precise control during anesthetic administration.</p>"
 *   => heading "Key Features" + a bulleted item with a bold "Manual Aspiration Control:" lead-in
 * "Key Features Manual Aspiration Control: Traditional thumb-ring operation allows precise control during anesthetic administration."
 *   => heading "Key Features" + a bulleted item with a bold lead-in
 * "Features:\n- Easy to use\n- Compact" => heading + one list containing both items
 */

export type DescriptionBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string; bold?: string[] }
  | { type: 'list'; items: string[] }

const knownSections = [
  'Key Features', 'Features', 'Specifications', 'Indications', 'Applications',
  'Heat Activation', 'Recommended Settings', 'Packaging', 'Sizes', 'Usage', 'Benefits',
]

const entityMap: Record<string, string> = {
  amp: '&', nbsp: ' ', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'",
}

function decode(value: string): string {
  return value.replace(/&(#\d+|#x[\da-f]+|#39|amp|nbsp|lt|gt|quot|apos);/gi, (entity, key: string) => {
    const normalized = key.toLowerCase()
    if (normalized.startsWith('#x')) return String.fromCodePoint(Number.parseInt(normalized.slice(2), 16))
    if (normalized.startsWith('#')) return String.fromCodePoint(Number.parseInt(normalized.slice(1), 10))
    return entityMap[normalized] ?? entity
  })
}

function normalize(value: string): string {
  return decode(value).replace(/\u00a0/g, ' ').replace(/[\t\f\v ]+/g, ' ').replace(/\s+:/g, ':').trim()
}

function htmlToText(value: string): string {
  return decode(value
    .replace(/^(?:\s*<(?:p|div)\b[^>]*>\s*<\/(?:p|div)>\s*)+/i, '')
    .replace(/^\s*(?:<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]\s*>\s*)+/i, ' ')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|section|article|li|h[1-6]|ul|ol|blockquote|tr)\s*>/gi, ' ')
    .replace(/<(?:p|div|section|article|li|h[1-6]|ul|ol|blockquote|tr)\b[^>]*>/gi, ' ')
    .replace(/<[^>]*>/g, ' '))
}

function plainText(value: string | null | undefined): string {
  let text = htmlToText(value ?? '')
  const trimmed = text.trimStart()
  const leadingHeading = knownSections.find((heading) => trimmed.toLowerCase().startsWith(heading.toLowerCase()))
  if (leadingHeading && (trimmed.length === leadingHeading.length || /[\s:]/.test(trimmed[leadingHeading.length]))) {
    text = trimmed.slice(leadingHeading.length).replace(/^\s*:?\s*/, '')
  }
  return normalize(text.replace(/^\s{0,3}(?:#{1,6}\s+|>\s?|[-*+\u2022\u2013]\s+|\d+[.)]\s+|```.*)$/gm, ' '))
}
export function excerpt(description: string | null | undefined, maxChars = 140): string {
  const text = plainText(description)
  if (text.length <= maxChars) return text
  const limit = Math.max(0, maxChars - 1)
  const cut = text.slice(0, limit + 1).search(/\s+\S*$/)
  if (cut <= 0) return text
  const prefix = text.slice(0, cut).trimEnd().replace(/[\s.,;:!?-]+$/u, '')
  return `${prefix}…`
}

function splitKnownHeadings(line: string): { heading?: string; remainder: string } {
  const lower = line.toLowerCase()
  const section = knownSections.find((word) => lower.startsWith(word.toLowerCase()) &&
    (line.length === word.length || /[\s:]/.test(line[word.length])))
  if (!section) return { remainder: line }
  return { heading: section, remainder: line.slice(section.length).replace(/^\s*:?\s*/, '') }
}

function leadIn(text: string): { label: string; rest: string } | null {
  const match = text.match(/^([^:]{1,60}:)\s*(.+)$/)
  if (!match || /[.!?]$/.test(match[1].slice(0, -1))) return null
  return { label: match[1], rest: match[2] }
}

export function formatDescription(input: string | null | undefined): DescriptionBlock[] {
  const source = (input ?? '').trim()
  if (!source) return []
  const blocks: DescriptionBlock[] = []
  let pendingLeadIn: string | null = null
  const addListItem = (value: string) => {
    const text = normalize(value)
    if (!text) return
    const last = blocks[blocks.length - 1]
    if (last?.type === 'list') {
      const prior = last.items[last.items.length - 1]
      const splitAt = prior?.lastIndexOf('. ') ?? -1
      const tail = splitAt >= 0 ? prior.slice(splitAt + 2).replace(/\.$/, '') : ''
      if (splitAt > 0 && /^[\p{L}\p{N}][\p{L}\p{N}&' -]{1,59}$/u.test(tail)) {
        last.items[last.items.length - 1] = prior.slice(0, splitAt + 1)
        last.items.push(`${tail}: ${text}`)
      } else last.items.push(text)
    }
    else blocks.push({ type: 'list', items: [text] })
  }
  const addLine = (raw: string, explicitHeading = false, explicitList = false) => {
    let line = normalize(raw)
    if (!line) return
    if (pendingLeadIn && !explicitHeading) {
      line = `${pendingLeadIn} ${line}`
      pendingLeadIn = null
    }
    const known = splitKnownHeadings(line)
    if (known.heading) {
      blocks.push({ type: 'heading', text: known.heading })
      line = known.remainder
      if (!line) return
      explicitHeading = false
      const headingLeadIn = line.match(/^([^:]{1,60}:)$/)
      if (headingLeadIn) { pendingLeadIn = headingLeadIn[1]; return }
    }
    if (explicitHeading) {
      const heading = normalize(line).replace(/\s*:+\s*$/, '')
      if (heading) blocks.push({ type: 'heading', text: heading })
      return
    }
    if (/^#{1,6}\s+/.test(line)) {
      const heading = normalize(line.replace(/^#{1,6}\s+/, '')).replace(/\s*:+\s*$/, '')
      if (heading) blocks.push({ type: 'heading', text: heading })
      return
    }
    const bullet = line.match(/^(?:[-*+•–]|\d+[.)])\s+(.+)$/)
    if (bullet || explicitList) {
      addListItem(bullet?.[1] ?? line)
      return
    }
    const item = leadIn(line)
    if (item) {
      addListItem(`${item.label} ${item.rest}`)
      return
    }
    if (/^[\p{L}\p{N}][^.!?]{0,59}:$/u.test(line)) {
      const heading = line.replace(/\s*:+\s*$/, '')
      if (heading) blocks.push({ type: 'heading', text: heading })
      return
    }
    blocks.push({ type: 'paragraph', text: line })
  }

  // Convert tags to line boundaries while preserving headings and list items.
  const tokens = source.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .match(/<\/?[a-z][^>]*>|[^<]+/gi) ?? [source]
  let line = ''
  let inHeading = false
  let inListItem = false
  let boldLead = ''
  const flush = () => {
    const value = line
    line = ''
    if (value.trim()) value.split(/\r?\n/).forEach((part) => addLine(part, inHeading, inListItem))
  }
  for (const token of tokens) {
    const tag = token.match(/^<\/?([a-z0-9]+)/i)
    const name = tag?.[1]?.toLowerCase()
    const closing = /^<\//.test(token)
    if (name && /^h[1-6]$/.test(name)) {
      if (closing) { flush(); inHeading = false } else { flush(); inHeading = true }
    } else if (name === 'p' || name === 'div' || name === 'br') {
      if (closing || name === 'br') flush()
      else flush()
    } else if (name === 'li') {
      if (closing) { flush(); inListItem = false } else { flush(); inListItem = true }
    } else if (name === 'strong' || name === 'b') {
      if (!closing) boldLead = ''
    } else if (!token.startsWith('<')) {
      const decoded = decode(token)
      if (boldLead && line.startsWith(boldLead)) line = line.slice(boldLead.length)
      line += decoded
      if (boldLead) line = `${boldLead}${line}`
    }
  }
  flush()
  return blocks.filter((block) => block.type === 'list' ? block.items.length > 0 : !!block.text.trim())
}

export function descriptionPlainText(value: string | null | undefined): string {
  return plainText(value)
}