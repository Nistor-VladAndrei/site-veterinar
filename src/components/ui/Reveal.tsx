import { motion, useReducedMotion, useTransform, type HTMLMotionProps, type MotionValue } from 'motion/react'
import type { ElementType, ReactNode } from 'react'
import { useParallax } from '../../lib/hooks'

export const ease = [0.22, 1, 0.36, 1] as const

type RevealProps = HTMLMotionProps<'div'> & { delay?: number; y?: number; children: ReactNode }

/**
 * Fades and lifts content in once it scrolls into view.
 * Uses a full `transform` string (not `y`) so Motion can hand the animation to
 * the browser (WAAPI) and it runs on the GPU, smooth even while iOS scrolls.
 */
export function Reveal({ delay = 0, y = 28, children, ...rest }: RevealProps) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, transform: reduce ? 'none' : `translateY(${y}px)` }}
      whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay, ease }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

/**
 * Headline whose words rise from behind a mask, one after another.
 * Words listed in `accent` are set in the italic serif.
 */
export function SplitHeading({
  as: Tag = 'h2',
  text,
  accent = [],
  className = '',
  accentClassName = 'text-forest',
  delay = 0,
  immediate = false,
  stagger = 0.055,
  renderAccent,
  id,
}: {
  as?: ElementType
  text: string
  accent?: string[]
  className?: string
  accentClassName?: string
  delay?: number
  immediate?: boolean
  stagger?: number
  renderAccent?: (word: string, node: ReactNode) => ReactNode
  id?: string
}) {
  const words = text.split(' ')
  // Motion's reducedMotion setting skips `x`/`y`, not raw `transform`, so we
  // handle it here: reduced-motion visitors simply see the heading.
  const from = useReducedMotion() ? 'none' : 'translateY(108%)'
  const anim = immediate
    ? { initial: { transform: from }, animate: { transform: 'translateY(0%)' } }
    : {
        initial: { transform: from },
        whileInView: { transform: 'translateY(0%)' },
        viewport: { once: true, margin: '0px 0px -10% 0px' },
      }
  return (
    <Tag className={className} id={id}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => {
          const isAccent = accent.includes(w)
          const inner = (
            <motion.span
              className={`inline-block ${isAccent ? `t-accent ${accentClassName}` : ''}`}
              {...anim}
              transition={{ duration: 0.95, delay: delay + i * stagger, ease }}
            >
              {w}
            </motion.span>
          )
          return (
            <span key={i}>
              <span className="-mb-[0.18em] inline-block overflow-hidden pb-[0.18em] align-bottom">
                {isAccent && renderAccent ? renderAccent(w, inner) : inner}
              </span>
              {i < words.length - 1 ? ' ' : ''}
            </span>
          )
        })}
      </span>
    </Tag>
  )
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`t-eyebrow flex items-center gap-3 ${className}`}>
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current opacity-60" />
      {children}
    </p>
  )
}

/**
 * Scroll-linked drift for a layer: moves (and optionally turns) as the given
 * scroll progress goes 0 → 1. Static on touch devices and for reduced-motion
 * visitors (see useParallax).
 */
export function Drift({
  progress,
  y = [0, 0],
  x = [0, 0],
  rotate = [0, 0],
  scale = [1, 1],
  className = '',
  children,
}: {
  progress: MotionValue<number>
  y?: [number, number]
  x?: [number, number]
  rotate?: [number, number]
  scale?: [number, number]
  className?: string
  children: ReactNode
}) {
  const fx = useParallax()
  const ty = useTransform(progress, [0, 1], y)
  const tx = useTransform(progress, [0, 1], x)
  const tr = useTransform(progress, [0, 1], rotate)
  const ts = useTransform(progress, [0, 1], scale)
  return (
    <motion.div className={className} style={!fx ? undefined : { y: ty, x: tx, rotate: tr, scale: ts }}>
      {children}
    </motion.div>
  )
}
