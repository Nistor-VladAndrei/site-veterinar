import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { clinic, hero } from '../../content/site'
import { useCan3D, useWindowPointer } from '../../lib/hooks'
import { SplitHeading, ease } from '../ui/Reveal'
import { Underline } from '../art/Doodles'
import { url } from '../../lib/url'

const HeroCanvas = lazy(() => import('../../three/HeroCanvas'))

function HeroVisual() {
  const can3D = useCan3D()
  const pointer = useWindowPointer()
  const box = useRef<HTMLDivElement>(null)
  const [mount3D, setMount3D] = useState(false)
  const [ready, setReady] = useState(false)
  const [inView, setInView] = useState(true)

  // Start the 3D chunk only once the page is idle — never compete with LCP.
  useEffect(() => {
    if (!can3D) return
    const start = () => setMount3D(true)
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 2500 })
      return () => window.cancelIdleCallback(id)
    }
    const t = setTimeout(start, 1200)
    return () => clearTimeout(t)
  }, [can3D])

  // Pause rendering when the hero is off-screen or the tab is hidden.
  useEffect(() => {
    if (!box.current) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    io.observe(box.current)
    const vis = () => setInView(!document.hidden)
    document.addEventListener('visibilitychange', vis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', vis)
    }
  }, [])

  return (
    <div ref={box} className="relative mx-auto aspect-[10/11] w-full max-w-[38rem]">
      {/* organic backdrop */}
      <motion.div
        aria-hidden="true"
        className="animate-blob absolute inset-[11%_3%_9%_5%] bg-sage"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease, delay: 0.1 }}
      />
      <motion.div
        aria-hidden="true"
        className="animate-blob absolute bottom-[6%] left-[-4%] h-[34%] w-[34%] bg-peach/80 [animation-delay:-6s]"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1, ease, delay: 0.35 }}
      />
      <div aria-hidden="true" className="absolute inset-x-[12%] bottom-[9%] h-[18%] rounded-[50%] bg-mint/70 blur-2xl" />

      {/* still — LCP image and fallback */}
      <motion.img
        src={url('/renders/hero-poster.webp')}
        srcSet={`${url('/renders/hero-poster-sm.webp')} 560w, ${url('/renders/hero-poster.webp')} 1000w`}
        sizes="(min-width: 1024px) 38rem, 92vw"
        width={1000}
        height={1100}
        alt="Un cățel zâmbitor și o pisică gri modelați 3D, înconjurați de o lăbuță, o inimă și un os care plutesc"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full select-none"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: ready ? 0 : 1, y: 0, scale: 1 }}
        transition={{ duration: ready ? 0.8 : 1.1, ease, delay: ready ? 0 : 0.2 }}
      />

      {mount3D && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: ready ? 1 : 0 }}
          transition={{ duration: 0.8, ease }}
        >
          <Suspense fallback={null}>
            <HeroCanvas pointer={pointer} active={inView} onReady={() => setReady(true)} />
          </Suspense>
        </motion.div>
      )}

      {/* hello sticker */}
      <motion.div
        aria-hidden="true"
        className="absolute -bottom-[1%] right-[2%] hidden sm:block"
        initial={{ opacity: 0, y: 20, rotate: 8 }}
        animate={{ opacity: 1, y: 0, rotate: -4 }}
        transition={{ duration: 0.9, ease, delay: 1.1 }}
      >
        <span className="block rounded-2xl bg-paper px-4 py-2.5 shadow-[0_10px_30px_-12px_rgb(36_74_60/0.35)]">
          <span className="t-accent text-xl text-forest">Salut, prietene!</span>
        </span>
      </motion.div>
    </div>
  )
}

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const reduce = useReducedMotion()
  const yText = useTransform(scrollYProgress, [0, 1], [0, -90])
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15])
  const yVisual = useTransform(scrollYProgress, [0, 1], [0, 80])
  const scaleVisual = useTransform(scrollYProgress, [0, 1], [1, 0.88])
  const rotateVisual = useTransform(scrollYProgress, [0, 1], [0, -4])

  return (
    <section ref={ref} id="acasa" aria-labelledby="hero-title" className="relative overflow-hidden pt-24 pb-14 sm:pt-28 lg:pt-36 lg:pb-24">
      <div className="wrap grid items-center gap-x-10 gap-y-6 lg:grid-cols-12">
        <motion.div style={reduce ? undefined : { y: yText, opacity: textOpacity }} className="relative z-10 lg:col-span-7">
          <SplitHeading
            as="h1"
            id="hero-title"
            text={hero.headline}
            accent={[hero.highlight]}
            immediate
            delay={0.15}
            stagger={0.06}
            className="t-display mt-6 max-w-[13ch] text-forest-ink lg:text-[clamp(3.5rem,1rem+4.9vw,6.6rem)]"
            renderAccent={(_, node) => (
              <span className="relative inline-block">
                {node}
                <Underline className="absolute -bottom-[0.06em] left-0 h-[0.2em] w-[96%]" delay={0.9} />
              </span>
            )}
          />

          <motion.p
            className="t-lead mt-7 max-w-[34rem] text-ink-soft"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.7 }}
          >
            {hero.text}
          </motion.p>

          <motion.div
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.85 }}
          >
            <a href="#programare" className="btn btn-primary">
              {hero.primaryCta}
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sun" />
            </a>
            <a href="#servicii" className="btn btn-ghost">
              {hero.secondaryCta}
            </a>
          </motion.div>

          <motion.dl
            className="mt-10 hidden max-w-xl grid-cols-2 gap-6 border-t border-ink/10 pt-6 lg:grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.1 }}
          >
            <div>
              <dt className="t-eyebrow text-ink-soft/80">Sună-ne</dt>
              <dd className="mt-1.5">
                <a href={clinic.phone.href} className="font-display text-2xl font-semibold tracking-tight text-forest link-draw">
                  {clinic.phone.display}
                </a>
              </dd>
            </div>
            <div>
              <dt className="t-eyebrow text-ink-soft/80">Ne găsești</dt>
              <dd className="mt-1.5 text-[0.98rem] leading-snug">
                <a href="#contact" className="link-draw">
                  {clinic.address.street}, {clinic.address.locality}
                </a>
              </dd>
            </div>
          </motion.dl>
        </motion.div>

        <motion.div style={reduce ? undefined : { y: yVisual, scale: scaleVisual, rotate: rotateVisual }} className="relative lg:col-span-5">
          <HeroVisual />
        </motion.div>

        {/* compact contact strip for small screens */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-paper px-5 py-4 shadow-[inset_0_0_0_1px_rgb(36_74_60/0.08)] lg:hidden">
          <div>
            <p className="t-eyebrow text-ink-soft/80">Sună-ne</p>
            <a href={clinic.phone.href} className="font-display text-xl font-semibold text-forest">
              {clinic.phone.display}
            </a>
          </div>
          <a href="#contact" className="t-small max-w-[12rem] text-right text-ink-soft underline decoration-ink/20 underline-offset-4">
            {clinic.address.street}, {clinic.address.locality}
          </a>
        </div>
      </div>
    </section>
  )
}
