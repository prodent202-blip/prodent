import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

type BrandLogoProps = {
  variant: 'navbar' | 'footer'
  className?: string
  priority?: boolean
}

export function BrandLogo({ variant, className, priority = false }: BrandLogoProps) {
  const isFooter = variant === 'footer'

  return (
    <Link
      href="/"
      aria-label="Pro-Dent home"
      className={cn(
        'inline-flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
        className,
      )}
    >
      <Image
        src={isFooter ? '/prodent-mark-white.svg' : '/prodent-mark.svg'}
        alt=""
        width={46}
        height={40}
        priority={priority}
        className="h-8 w-auto shrink-0 object-contain sm:h-10"
      />
      <span
        className={cn(
          'font-heading text-[1.65rem] font-bold leading-none tracking-[-0.065em] sm:text-[1.875rem]',
          isFooter ? 'text-white' : 'text-foreground',
        )}
      >
        Pro-Dent
      </span>
    </Link>
  )
}
