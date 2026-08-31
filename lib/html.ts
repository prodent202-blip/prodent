import DOMPurify from 'isomorphic-dompurify'

const ALLOWED_TAGS = ['p', 'br', 'strong', 'b', 'em', 'i', 'ul', 'ol', 'li', 'h3', 'h4', 'a']
const ALLOWED_ATTR = ['href', 'target', 'rel']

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

/** Sanitize admin-authored HTML for public render and for storage. */
export function sanitizeProductHtml(html: string | null | undefined): string | null {
  if (!html || !html.trim()) return null

  try {
    const clean = DOMPurify.sanitize(html, {
      ALLOWED_TAGS,
      ALLOWED_ATTR,
      ALLOW_DATA_ATTR: false,
    }).trim()

    if (!htmlToPlainText(clean)) return null
    return clean
  } catch {
    return null
  }
}
