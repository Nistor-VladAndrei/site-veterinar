/**
 * Marchează vizibil un loc care așteaptă conținut real (bio, fotografii,
 * recenzii). Nu înlocuiți niciodată cu text inventat — completați site.ts.
 */
export function Soon({ children = 'în curând', className = '', tone = 'ink' }: { children?: string; className?: string; tone?: 'ink' | 'cream' }) {
  const t = tone === 'cream' ? 'border-cream/45 text-cream/85' : 'border-ink/30 text-ink-soft'
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border border-dashed px-3 py-1 text-[0.8rem] font-medium whitespace-nowrap ${t} ${className}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-peach-deep" />
      {children}
    </span>
  )
}
