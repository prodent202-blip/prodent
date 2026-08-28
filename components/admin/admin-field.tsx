import { cn } from '@/lib/utils'

type AdminFieldProps = React.LabelHTMLAttributes<HTMLLabelElement> & {
  label: string
  children: React.ReactNode
  className?: string
}

export function AdminField({ label, children, className, ...props }: AdminFieldProps) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)} {...props}>
      <span className="text-xs font-medium tracking-wide text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

export const adminInputClass =
  'h-11 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20'

export const adminTextareaClass =
  'min-h-24 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20'

export const adminCardClass =
  'rounded-lg border border-border bg-card shadow-[0px_4px_20px_rgba(0,0,0,0.05)]'

export const adminHeaderButtonClass = 'h-11 rounded-lg px-6 font-semibold tracking-[0.05em]'
