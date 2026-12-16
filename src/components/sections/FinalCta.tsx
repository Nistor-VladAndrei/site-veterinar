import { useRef, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { clinic, finalCta } from '../../content/site'
import { Reveal, SplitHeading } from '../ui/Reveal'
import { Render } from '../ui/Render'
import { url } from '../../lib/url'

function Layer({
  mx,
  my,
  depth,
  className,
  children,
}: {
  mx: MotionValue<number>
  my: MotionValue<number>
  depth: number
  className: string
  children: React.ReactNode
}) {
  const x = useTransform(mx, (v) => v * depth)
  const y = useTransform(my, (v) => v * depth)
  return (
    <motion.div style={{ x, y }} className={className}>
      {children}
    </motion.div>
  )
}

export function FinalCta() {
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const reduce = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'start 0.25'] })
  const cardScale = useTransform(scrollYProgress, [0, 1], [0.9, 1])
  const cardRadius = useTransform(scrollYProgress, [0, 1], [140, 56])
  const duoY = useTransform(scrollYProgress, [0, 1], [120, 0])
  const duoRotate = useTransform(scrollYProgress, [0, 1], [6, 0])
  const mx = useSpring(px, { stiffness: 70, damping: 16 })
  const my = useSpring(py, { stiffness: 70, damping: 16 })

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    px.set(((e.clientX - r.left) / r.width - 0.5) * 2)
    py.set(((e.clientY - r.top) / r.height - 0.5) * 2)
  }

  return (
    <section ref={sectionRef} aria-labelledby="final-title" className="px-3 pb-3 sm:px-5 sm:pb-5">
      <motion.div
        ref={ref}
        style={reduce ? undefined : { scale: cardScale, borderRadius: cardRadius }}
        onPointerMove={onMove}
        onPointerLeave={() => {
          px.set(0)
          py.set(0)
        }}
        className="grain relative origin-top overflow-hidden rounded-[2.5rem] bg-peach md:rounded-[3.5rem]"
      >
        <div className="wrap grid items-center gap-6 pt-20 pb-6 md:pt-28 lg:grid-cols-12 lg:pb-20">
          <div className="relative z-10 lg:col-span-6">
            <SplitHeading
              id="final-title"
              text={finalCta.title}
              accent={['lume']}
              className="t-h2 max-w-[13ch] text-forest-ink"
            />
            <Reveal delay={0.2}>
              <p className="t-lead mt-7 max-w-md text-forest-ink/80">{finalCta.text}</p>
              <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
                <a href={url('/#programare')} className="btn btn-primary">
                  {finalCta.cta}
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sun" />
                </a>
                <a href={clinic.phone.href} className="px-2 font-semibold text-forest-ink link-draw">
                  sau sună la {clinic.phone.display}
                </a>
              </div>
            </Reveal>
          </div>

          <motion.div style={reduce ? undefined : { y: duoY, rotate: duoRotate }} className="relative mx-auto aspect-[4/3] w-full max-w-[40rem] lg:col-span-6">
            <Layer mx={mx} my={my} depth={-10} className="absolute inset-[8%_6%_10%_8%]">
              <div className="animate-blob h-full w-full bg-cream/70" />
            </Layer>
            <Layer mx={mx} my={my} depth={14} className="absolute inset-0">
              <Reveal y={60} className="h-full w-full">
                <Render name="duo" alt="Cățelul și pisica Afrem, fericiți, unul lângă altul" className="h-full w-full object-contain" />
              </Reveal>
            </Layer>
            <Layer mx={mx} my={my} depth={30} className="absolute top-[4%] left-[2%] w-[16%]">
              <Render name="paw" className="w-full animate-[float-y_6s_ease-in-out_infinite] [--r:-14deg]" />
            </Layer>
            <Layer mx={mx} my={my} depth={-24} className="absolute right-[2%] bottom-[16%] w-[15%]">
              <Render name="bone" className="w-full animate-[float-y_7s_ease-in-out_infinite] [--r:10deg] [animation-delay:-2s]" />
            </Layer>
            <Layer mx={mx} my={my} depth={22} className="absolute top-[12%] right-[6%] w-[11%]">
              <Render name="capsule" className="w-full animate-[float-y_5s_ease-in-out_infinite] [--r:20deg] [animation-delay:-1s]" />
            </Layer>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
