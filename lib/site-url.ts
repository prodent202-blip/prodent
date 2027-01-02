const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()

export const SITE_URL = (configuredSiteUrl || 'https://prodentmu.com').replace(/\/+$/, '')

export function absoluteUrl(path: string): string {
  return new URL(path.startsWith('/') ? path : `/${path}`, `${SITE_URL}/`).toString()
}
