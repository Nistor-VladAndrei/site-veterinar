import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { clinic, services, servicesIntro, type Service } from '../../content/site'
import { Eyebrow, Reveal, SplitHeading, ease } from '../ui/Reveal'
import { blobShapes, toneBg, toneSoft } from '../ui/tones'
import { Spark } from '../art/Doodles'
import { useParallax } from '../../lib/hooks'

function Stage({ index }: { index: number }) {
  const s = services[index]
  return (
    <div className="relative aspect-[1/1.08] w-full">
      <motion.div
        className="absolute inset-0 rounded-[3rem]"
        animate={{ backgroundColor: toneHex[s.tone] }}
        transition={{ duration: 0.7, ease }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute inset-[12%] bg-paper/55"
        animate={{ borderRadius: blobShapes[index], rotate: index * 24 }}
        transition={{ duration: 1.1, ease }}
      />
      <AnimatePresence mode="popLayout">
        <motion.img
          key={s.id}
          src={s.image}
          alt={s.imageAlt}
          width={720}
          height={720}
          className="absolute inset-[10%] h-[80%] w-[80%] object-contain drop-shadow-[0_30px_30px_rgb(37_41_35/0.12)]"
          initial={{ opacity: 0, scale: 0.75, rotate: -12, y: 40 }}
          animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, rotate: 10, y: -30 }}
          transition={{ type: 'spring', stiffness: 170, damping: 19 }}
        />
      </AnimatePresence>
      <div className="absolute top-7 left-8 flex items-baseline gap-1 text-forest-ink/80">
        <AnimatePresence mode="wait">
          <motion.span
            key={s.id}
            className="t-accent text-6xl"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
          >
            0{index + 1}
          </motion.span>
        </AnimatePresence>
        <span className="text-sm font-medium opacity-60">/ 0{services.length}</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={s.id}
          className="absolute bottom-7 left-8 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-forest"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.35 }}
        >
          {s.kicker}
        </motion.p>
      </AnimatePresence>
      <Spark className="absolute top-10 right-10 h-7 w-7 text-paper" />
    </div>
  )
}

const toneHex: Record<Service['tone'], string> = {
  mint: '#DCE9DB',
  peach: '#F2BDA7',
  sun: '#F4D98A',
  sage: '#B8CBB2',
  cream: '#F0EADF',
  forest: '#244A3C',
}

function Row({
  s,
  i,
  active,
  onActivate,
}: {
  s: Service
  i: number
  active: boolean
  onActivate: () => void
}) {
  const ref = useRef<HTMLLIElement>(null)

  // Scrolling a row into the reading zone makes it the active one.
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && onActivate(), {
      rootMargin: '-48% 0px -48% 0px',
    })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [onActivate])

  return (
    <li
      ref={ref}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onActivate()}
      onFocus={onActivate}
      className="group relative border-t border-ink/12 py-9 first:border-t-0 md:py-11 lg:first:border-t"
    >
      <Reveal y={20} className="grid grid-cols-[1fr_auto] items-start gap-x-5 lg:grid-cols-[4.5rem_1fr]">
        <span
          className={`t-accent hidden pt-1 text-3xl transition-colors duration-500 lg:block ${
            active ? 'text-peach-deep' : 'text-ink/30'
          }`}
          aria-hidden="true"
        >
          0{i + 1}
        </span>
        <div className="min-w-0">
          <p
            className={`mb-3 inline-flex rounded-full px-3 py-1 text-[0.8rem] font-semibold text-forest-ink ${toneSoft[s.tone]} ${
              s.urgent ? '!bg-peach' : ''
            }`}
          >
            {s.kicker}
          </p>
          <h3
            className={`t-h3 transition-colors duration-500 ${active ? 'text-forest-ink' : 'text-ink/75 lg:text-ink/55'}`}
          >
            {s.title}
          </h3>
          <p
            className={`mt-3 max-w-[34rem] text-ink-soft transition-opacity duration-500 ${
              active ? 'opacity-100' : 'lg:opacity-60'
            }`}
          >
            {s.description}
          </p>
          {s.urgent && (
            <a href={clinic.phone.href} className="btn btn-primary mt-5 min-h-0 px-5 py-3.5 text-[0.98rem]">
              Sună acum · {clinic.phone.display}
            </a>
          )}
        </div>
        {/* inline visual for small screens */}
        <div
          className={`relative h-24 w-24 shrink-0 sm:h-32 sm:w-32 lg:hidden ${toneBg[s.tone]}`}
          style={{ borderRadius: blobShapes[i] }}
        >
          <img
            src={s.image}
            alt=""
            width={720}
            height={720}
            loading="lazy"
            decoding="async"
            className="absolute inset-[-8%] h-[116%] w-[116%] object-contain"
          />
        </div>
      </Reveal>
      <span
        aria-hidden="true"
        className={`absolute top-[-1px] left-0 hidden h-[2px] bg-forest transition-[width] duration-700 ease-[var(--ease-out-soft)] lg:block ${
          active ? 'w-full' : 'w-0'
        }`}
      />
    </li>
  )
}

export function Services() {
  const [active, setActive] = useState(0)
  const fx = useParallax()
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const stageRotate = useTransform(scrollYProgress, [0, 1], [-5, 5])
  const stageY = useTransform(scrollYProgress, [0, 1], [40, -40])
  const headX = useTransform(scrollYProgress, [0, 0.4], [-60, 0])
  const setters = useRef(services.map((_, i) => () => setActive(i))).current

  return (
    <section ref={sectionRef} id="servicii" aria-labelledby="servicii-title" className="section-y relative">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <motion.div style={!fx ? undefined : { x: headX }} className="lg:col-span-7">
            <Eyebrow className="text-forest">{servicesIntro.eyebrow}</Eyebrow>
            <SplitHeading
              id="servicii-title"
              text={servicesIntro.title}
              accent={['singur', 'loc.']}
              className="t-h2 mt-5 max-w-[14ch] text-forest-ink"
            />
          </motion.div>
          <Reveal className="lg:col-span-5 lg:pb-2" delay={0.2}>
            <p className="t-lead text-ink-soft">{servicesIntro.text}</p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 lg:mt-24 lg:grid-cols-12 lg:gap-16">
          <div className="hidden lg:col-span-5 lg:block">
            <motion.div className="sticky top-28" style={!fx ? undefined : { rotate: stageRotate, y: stageY }}>
              <Stage index={active} />
            </motion.div>
          </div>
          <ol className="lg:col-span-7">
            {services.map((s, i) => (
              <Row key={s.id} s={s} i={i} active={active === i} onActivate={setters[i]} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
