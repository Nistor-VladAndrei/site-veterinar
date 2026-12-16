import { useRef } from 'react'
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react'
import { Render } from '../ui/Render'

const words = ['Consultații', 'Urgențe', 'Chirurgie', 'Detartraj', 'Vaccinări', 'Prevenție']
const props = ['paw', 'bone', 'heart', 'capsule', 'paw', 'bone']
const wrap = (min: number, max: number, v: number) => {
  const r = max - min
  return ((((v - min) % r) + r) % r) + min
}

/** Decorative ribbon that speeds up, reverses and leans with your scroll. */
export function Marquee() {
  const reduce = useReducedMotion()
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const boost = useTransform(velocity, [0, 1000], [0, 4], { clamp: false })
  const skewX = useTransform(velocity, [-2500, 2500], [10, -10])
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`)
  const dir = useRef(-1)

  useAnimationFrame((_, delta) => {
    if (reduce) return
    const b = boost.get()
    if (b < 0) dir.current = 1
    else if (b > 0) dir.current = -1
    let move = dir.current * 1.4 * (delta / 1000)
    move += move * Math.abs(b)
    baseX.set(baseX.get() + move)
  })

  const row = (
    <div className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={w} className="flex items-center">
          <span className="px-6 font-display text-[clamp(1.6rem,1.1rem+1.8vw,2.6rem)] font-semibold tracking-[-0.03em] md:px-10">
            {w}
          </span>
          <Render name={props[i]} className="h-12 w-12 md:h-16 md:w-16" />
        </span>
      ))}
    </div>
  )
  return (
    <div aria-hidden="true" className="relative z-10 -my-4 -rotate-[1.5deg] overflow-hidden bg-forest py-4 text-cream md:py-5">
      <motion.div style={reduce ? undefined : { x, skewX }} className="flex w-max will-change-transform">
        {row}
        {row}
      </motion.div>
    </div>
  )
}
