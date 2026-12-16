import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { url } from '../../lib/url'

/** Thin reading-progress line with a paw riding its tip. */
export function ScrollProgress() {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 })
  const x = useTransform(p, (v) => `${v * 100}%`)
  const opacity = useTransform(scrollYProgress, [0, 0.02], [0, 1])
  if (reduce) return null
  return (
    <motion.div aria-hidden="true" style={{ opacity }} className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[9px] overflow-hidden">
      <motion.div style={{ scaleX: p }} className="h-[3px] origin-left bg-forest" />
      {/* full-width track translated by progress; the paw sits at its left edge */}
      <motion.div style={{ x }} className="absolute inset-0">
        <img
          src={url('/renders/paw.webp')}
          alt=""
          width={480}
          height={480}
          className="absolute top-[-7px] left-0 h-4 w-4 -translate-x-1/2"
        />
      </motion.div>
    </motion.div>
  )
}
