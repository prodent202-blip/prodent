const ALLOWED_TAGS = ['p', 'br', 'strong', 'b', 'em', 'i', 'ul', 'ol', 'li', 'h3', 'h4', 'a']

function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
}

/** Strip tags from admin HTML (or entity-encoded HTML) for card previews and search. */
export function htmlToPlainText(html: string | null | undefined): string {
  if (!html) return ''
  let text = decodeEntities(html)
  if (text.includes('&lt;')) text = decodeEntities(text)
  return text
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|h3|h4|li|div|ul|ol)>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function safeHref(raw: string): string | null {
  const href = decodeEntities(raw).trim()
  if (/^https?:\/\//i.test(href) || /^mailto:/i.test(href)) return href
  return null
}

function skipDisallowedBlock(html: string, start: number, tag: string): number {
  const needle = `</${tag.toLowerCase()}`
  const idx = html.toLowerCase().indexOf(needle, start)
  if (idx === -1) return html.length
  const gt = html.indexOf('>', idx)
  return gt === -1 ? html.length : gt + 1
}

/**
 * Allowlist sanitizer for Tiptap product HTML.
 * Avoids isomorphic-dompurify/jsdom, which crash Next.js 16 builds on Netlify.
 */
export function sanitizeProductHtml(html: string | null | undefined): string | null {
  if (!html || !html.trim()) return null

  let input = html.trim()
  if (!input.includes('<') && input.includes('&lt;')) input = decodeEntities(input)

  const allowed = new Set(ALLOWED_TAGS)
  const voidTags = new Set(['br'])
  const stack: string[] = []
  let result = ''
  let i = 0

  while (i < input.length) {
    if (input.startsWith('<!--', i)) {
      const end = input.indexOf('-->', i + 4)
      i = end === -1 ? input.length : end + 3
      continue
    }

    if (input[i] !== '<') {
      const next = input.indexOf('<', i)
      const text = next === -1 ? input.slice(i) : input.slice(i, next)
      result += text.replace(/</g, '&lt;')
      i = next === -1 ? input.length : next
      continue
    }

    const gt = input.indexOf('>', i)
    if (gt === -1) break

    const raw = input.slice(i, gt + 1)
    i = gt + 1

    const closeMatch = raw.match(/^<\/([a-z][a-z0-9]*)\s*>$/i)
    if (closeMatch) {
      const tag = closeMatch[1].toLowerCase()
      const idx = stack.lastIndexOf(tag)
      if (idx === -1) continue
      while (stack.length > idx) {
        result += `</${stack.pop()}>`
      }
      continue
    }

    const openMatch = raw.match(/^<([a-z][a-z0-9]*)\b([^>]*)(\/?)\s*>$/i)
    if (!openMatch) continue

    const tag = openMatch[1].toLowerCase()
    const attrs = openMatch[2] ?? ''
    const selfClosing = openMatch[3] === '/' || voidTags.has(tag)

    if (!allowed.has(tag)) {
      if (!selfClosing && !voidTags.has(tag)) {
        i = skipDisallowedBlock(input, i, tag)
      }
      continue
    }

    if (tag === 'a') {
      const hrefMatch = attrs.match(/\bhref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i)
      const href = hrefMatch ? safeHref(hrefMatch[2] ?? hrefMatch[3] ?? hrefMatch[4] ?? '') : null
      if (!href) {
        if (!selfClosing) i = skipDisallowedBlock(input, i, 'a')
        continue
      }
      result += `<a href="${escapeAttribute(href)}" target="_blank" rel="noopener noreferrer nofollow">`
      stack.push('a')
      continue
    }

    if (selfClosing || voidTags.has(tag)) {
      result += tag === 'br' ? '<br>' : `<${tag}>`
      continue
    }

    result += `<${tag}>`
    stack.push(tag)
  }

  while (stack.length) result += `</${stack.pop()}>`

  const clean = result.trim()
  if (!htmlToPlainText(clean)) return null
  return clean
}
