import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/site-url'

export default function robots(): MetadataRoute.Robots {
  // Netlify deploy previews and branch deploys are not production and must stay out of search.
  if (process.env.NETLIFY && process.env.CONTEXT !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }

  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/design-system'] },
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
