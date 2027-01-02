export function isSafeMapEmbedUrl(url: unknown): url is string {
  if (typeof url !== 'string' || url.length > 2000) return false
  try {
    const parsed = new URL(url)
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'www.google.com' || parsed.hostname === 'maps.google.com') &&
      parsed.pathname.startsWith('/maps/embed') &&
      !parsed.username &&
      !parsed.password
    )
  } catch {
    return false
  }
}
