/** The AFREM mark: a soft, pointy-eared head with a heart for a nose. */
export function Mark({ className = '', nose = 'var(--color-cream)' }: { className?: string; nose?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 26.5C8 20 9 14.2 11 9.3c1-2.6 3.6-3 5.6-1L20.6 13c2.3-.6 4.5-.6 6.8 0l4-4.7c2-2 4.6-1.6 5.6 1 2 4.9 3 10.7 3 17.2C40 36 33 42 24 42S8 36 8 26.5Z"
      />
      <path
        fill={nose}
        d="M24 33.2c-.4 0-.8-.2-1.1-.5l-2.8-2.9c-1.1-1.2-.8-3 .6-3.6 1.1-.5 2.3-.1 3 .8l.3.4.3-.4c.7-.9 1.9-1.3 3-.8 1.4.6 1.7 2.4.6 3.6l-2.8 2.9c-.3.3-.7.5-1.1.5Z"
      />
    </svg>
  )
}

export function Wordmark({ className = '', tone = 'forest' }: { className?: string; tone?: 'forest' | 'cream' }) {
  const color = tone === 'cream' ? 'text-cream' : 'text-forest'
  const nose = tone === 'cream' ? 'var(--color-forest-deep)' : 'var(--color-cream)'
  return (
    <span className={`inline-flex items-center gap-2.5 ${color} ${className}`}>
      <Mark className="h-9 w-9 shrink-0 -translate-y-px" nose={nose} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.6rem] font-bold tracking-[-0.05em]">afrem</span>
        <span className="mt-0.5 text-[0.62rem] font-semibold whitespace-nowrap uppercase tracking-[0.22em] opacity-70">
          cabinet veterinar
        </span>
      </span>
    </span>
  )
}
