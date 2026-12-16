import { motion } from 'motion/react'
import { ease } from '../ui/Reveal'

/** Hand-drawn underline that draws itself in. */
export function Underline({ className = '', delay = 0.6, color = 'var(--color-peach-deep)' }: { className?: string; delay?: number; color?: string }) {
  return (
    <svg viewBox="0 0 270 20" fill="none" preserveAspectRatio="none" className={className} aria-hidden="true">
      <motion.path
        d="M3 13.5C46 5.5 98 4 146 8.2c40 3.4 82 6.5 121-2.4"
        stroke={color}
        strokeWidth="7"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, delay, ease }}
      />
    </svg>
  )
}

export function Squiggle({ className = '', color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 120 24" fill="none" className={className} aria-hidden="true">
      <motion.path
        d="M3 14c8-14 16-14 24 0s16 14 24 0 16-14 24 0 16 14 24 0 12-10 18-6"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease }}
      />
    </svg>
  )
}

export function HeartDoodle({ className = '', color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 60 56" fill="none" className={className} aria-hidden="true">
      <motion.path
        d="M30 50C18 41 5 31 5 18.5 5 10 11.5 5 18.5 5c5.6 0 9.4 3.4 11.5 8 2-4.6 5.9-8 11.5-8C48.6 5 55 10 55 18.5 55 31 42 41 30 50Z"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease, delay: 0.3 }}
      />
    </svg>
  )
}

/** Loose, hand-drawn pointer used for editorial annotations. */
export function DrawnArrow({ className = '', color = 'currentColor', delay = 0.4 }: { className?: string; color?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 120 90" fill="none" className={className} aria-hidden="true">
      <motion.path
        d="M8 10c30-6 66 2 82 22 10 12 12 28 8 44"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay, ease }}
      />
      <motion.path
        d="M86 64l12 13 11-16"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: delay + 0.9, ease }}
      />
    </svg>
  )
}

export function Spark({ className = '', color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path fill={color} d="M20 0c1.2 10.6 4.4 15.6 20 20-15.6 4.4-18.8 9.4-20 20-1.2-10.6-4.4-15.6-20-20C15.6 15.6 18.8 10.6 20 0Z" />
    </svg>
  )
}

/** Slowly rotating circular label. */
export function CircleText({ text, className = '', children }: { text: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="animate-spin-slow h-full w-full">
        <defs>
          <path id="circle-path" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
        </defs>
        <text className="fill-current font-display text-[17px] font-semibold uppercase" letterSpacing="4.2">
          <textPath href="#circle-path">{text}</textPath>
        </text>
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}
