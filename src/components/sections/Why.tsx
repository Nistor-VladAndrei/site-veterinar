import { useRef } from 'react'
import { motion, useScroll } from 'motion/react'
import { why } from '../../content/site'
import { Drift, Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'
import { blobShapes, toneBg } from '../ui/tones'
import { Squiggle } from '../art/Doodles'

export function Why() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return (
    <section ref={ref} aria-labelledby="why-title" className="on-dark section-y grain relative overflow-hidden bg-forest-deep text-cream">
      <Drift progress={scrollYProgress} y={[-120, 160]} rotate={[0, 90]} className="absolute -top-40 -right-40" >
        <div aria-hidden="true" className="animate-blob h-[36rem] w-[36rem] bg-forest opacity-70" />
      </Drift>
      <Drift progress={scrollYProgress} y={[200, -200]} rotate={[0, -60]} className="absolute bottom-10 -left-32">
        <div aria-hidden="true" className="animate-blob h-72 w-72 bg-forest opacity-50 [animation-delay:-8s]" />
      </Drift>
      <div className="wrap relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Eyebrow className="text-sage">{why.eyebrow}</Eyebrow>
            <SplitHeading
              id="why-title"
              text={why.title}
              accent={['grija.']}
              accentClassName="text-sun"
              className="t-h2 mt-5 max-w-[15ch]"
            />
          </div>
          <Reveal className="lg:col-span-4 lg:pb-3" delay={0.2}>
            <Squiggle className="mb-4 w-24 text-peach" />
            <p className="t-lead text-cream/75">Patru lucruri în care credem — și pe care încercăm să le facem bine la fiecare vizită.</p>
          </Reveal>
        </div>

        <ol className="mt-20 grid gap-x-20 gap-y-16 md:grid-cols-2 lg:mt-28">
          {why.items.map((it, i) => (
            <li key={it.title} className={i % 2 === 1 ? 'md:translate-y-28' : ''}>
              <Reveal delay={(i % 2) * 0.12}>
                <motion.div className="group flex flex-col gap-7 sm:flex-row sm:items-start" whileHover="hover">
                  <Drift
                    progress={scrollYProgress}
                    y={i % 2 ? [70, -70] : [30, -40]}
                    rotate={i % 2 ? [-10, 8] : [8, -6]}
                    className="shrink-0"
                  >
                  <div
                    className={`relative h-36 w-36 shrink-0 ${toneBg[it.tone]}`}
                    style={{ borderRadius: blobShapes[(i + 2) % blobShapes.length] }}
                  >
                    <motion.img
                      src={it.image}
                      alt=""
                      width={560}
                      height={560}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-[-6%] h-[112%] w-[112%] object-contain"
                      variants={{ hover: { y: -10, rotate: i % 2 ? 8 : -8, scale: 1.06 } }}
                      transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                    />
                  </div>
                  </Drift>
                  <div className="sm:pt-3">
                    <p className="t-accent text-2xl text-sun">0{i + 1}</p>
                    <h3 className="t-h3 mt-2">{it.title}</h3>
                    <p className="mt-3 max-w-[26rem] text-cream/72">{it.text}</p>
                  </div>
                </motion.div>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="hidden h-28 md:block" aria-hidden="true" />
      </div>
    </section>
  )
}
