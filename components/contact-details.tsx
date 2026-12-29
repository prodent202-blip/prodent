import { Mail, MapPin, Phone } from 'lucide-react'
import type { ContactInfo } from '@/lib/contact'
import { cn } from '@/lib/utils'

type ContactDetailsProps = {
  contact: ContactInfo
  className?: string
  /** Visual variant for light or inverted backgrounds. */
  variant?: 'default' | 'inverted'
}

export function ContactDetails({ contact, className, variant = 'default' }: ContactDetailsProps) {
  const isInverted = variant === 'inverted'

  const itemClass = cn(
    'flex items-center gap-3 text-sm',
    isInverted ? 'text-white/85' : 'text-muted-foreground',
  )

  const linkClass = cn(
    'transition-colors',
    isInverted ? 'text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white' : 'transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  )

  const iconClass = cn(
    'size-4 shrink-0',
    isInverted ? 'text-white/80' : 'text-primary',
  )

  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      <div className={itemClass}>
        <MapPin className={iconClass} aria-hidden="true" />
        <a href={`https://maps.google.com/?q=${encodeURIComponent(contact.location)}`} className={linkClass} target="_blank" rel="noopener noreferrer">{contact.location}</a>
      </div>
      <div className={itemClass}>
        <Mail className={iconClass} aria-hidden="true" />
        <a href={`mailto:${contact.email}`} className={linkClass}>
          {contact.email}
        </a>
      </div>
      <div className={itemClass}>
        <Phone className={iconClass} aria-hidden="true" />
        <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className={linkClass}>
          {contact.phone}
        </a>
      </div>
    </div>
  )
}
