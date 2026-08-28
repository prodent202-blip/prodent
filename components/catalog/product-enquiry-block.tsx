import { MessageCircle } from 'lucide-react'
import { pdpContent } from '@/lib/site-config'
import { WhatsAppButton } from '@/components/whatsapp-button'

type ProductEnquiryBlockProps = {
  productName: string
}

export function ProductEnquiryBlock({ productName }: ProductEnquiryBlockProps) {
  return (
    <div className="mt-8 space-y-3">
      <WhatsAppButton
        size="md"
        label="Enquire on WhatsApp"
        message={`Hello Prodent, I'd like to enquire about: ${productName}`}
      />
      <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary/70 px-4 py-3.5">
        <MessageCircle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-secondary-foreground">
          {pdpContent.availabilityNote}
        </p>
      </div>
    </div>
  )
}
