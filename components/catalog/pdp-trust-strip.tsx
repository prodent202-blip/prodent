import { pdpContent } from '@/lib/site-config'

export function PdpTrustStrip() {
  return (
    <div className="bg-accent px-4 py-1.5 text-center">
      <p className="text-[0.65rem] font-semibold tracking-[0.22em] text-accent-foreground uppercase sm:text-xs">
        {pdpContent.trustLine}
      </p>
    </div>
  )
}
