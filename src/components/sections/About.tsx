import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { about } from '../../content/site'
import { Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'
import { DrawnArrow, HeartDoodle, Spark, Squiggle } from '../art/Doodles'
import { Render } from '../ui/Render'
import { url } from '../../lib/url'
import { useParallax } from '../../lib/hooks'

export function About() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [50, -40])
  const yDoodle = useTransform(scrollYProgress, [0, 1], [-30, 50])
  const fx = useParallax()
  const archScale = useTransform(scrollYProgress, [0, 0.45], [0.86, 1])
  const renderScale = useTransform(scrollYProgress, [0, 0.5], [1.15, 1])
  const badgeRotate = useTransform(scrollYProgress, [0, 1], [-40, 30])

  return (
    <section id="despre" aria-labelledby="despre-title" className="section-y relative overflow-hidden">
      <div className="wrap grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        {/* visual */}
        <div ref={ref} className="relative mx-auto w-full max-w-[34rem] lg:col-span-6 lg:mx-0">
          <motion.div style={!fx ? undefined : { scale: archScale }} className="origin-bottom">
          <Reveal y={40} className="relative aspect-[9/10.6] overflow-hidden rounded-t-[999px] rounded-b-[2.75rem] bg-forest">
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-forest-deep/60 to-transparent" />
            <motion.div style={!fx ? undefined : { y, scale: renderScale }} className="absolute inset-x-[4%] bottom-[-4%] top-[10%] origin-bottom">
              <Render name="about" alt="Un cățel 3D care privește curios în sus, lângă o minge de joacă" className="h-full w-full object-contain object-bottom" />
            </motion.div>
            <motion.div style={!fx ? undefined : { y: yDoodle }} aria-hidden="true">
              <HeartDoodle className="absolute top-[48%] right-[7%] h-10 w-10 rotate-12" color="var(--color-peach)" />
              <Spark className="absolute top-[36%] right-[16%] h-5 w-5" color="var(--color-sun)" />
              <Squiggle className="absolute top-[9%] right-[30%] w-20 rotate-6" color="var(--color-sage)" />
            </motion.div>
            {/* editorial annotation */}
            <div className="pointer-events-none absolute top-[17%] left-[12%] w-40 text-cream" aria-hidden="true">
              <p className="t-accent -rotate-6 text-lg leading-tight sm:text-xl">{about.annotation}</p>
              <DrawnArrow className="mt-1 ml-10 hidden h-14 w-16 rotate-[8deg] text-sun sm:block" />
            </div>
          </Reveal>
          </motion.div>

          <motion.div style={!fx ? undefined : { rotate: badgeRotate }} className="absolute -bottom-7 -left-3 grid h-28 w-28 rotate-[-8deg] place-items-center rounded-full bg-sun text-center sm:-left-8" aria-hidden="true">
            <span className="t-accent text-[1.05rem] leading-[1.05] text-forest-ink">
              fiecare
              <br />
              vizită
              <br />
              contează
            </span>
          </motion.div>
        </div>

        {/* copy */}
        <div className="lg:col-span-6 lg:pl-8">
          <Eyebrow className="text-forest">{about.eyebrow}</Eyebrow>
          <SplitHeading
            id="despre-title"
            text={about.title}
            accent={['ei,']}
            className="t-h2 mt-5 max-w-[13ch] text-forest-ink"
          />
          <Reveal delay={0.15}>
            <blockquote className="t-accent mt-9 border-l-2 border-peach-deep pl-6 text-[clamp(1.4rem,1.1rem+1vw,1.9rem)] leading-[1.25] text-forest">
              „{about.quote}”
            </blockquote>
          </Reveal>
          {about.paragraphs.map((p, i) => (
            <Reveal key={i} delay={0.2 + i * 0.08}>
              <p className="mt-6 max-w-[36rem] text-ink-soft">{p}</p>
            </Reveal>
          ))}
          <Reveal delay={0.35}>
            <ul className="mt-11 grid gap-6 border-t border-ink/12 pt-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-ink/12">
              {about.notes.map((n, i) => (
                <li key={n.title} className="sm:px-5 sm:first:pl-0">
                  <p className="t-accent text-peach-deep">0{i + 1}</p>
                  <p className="t-h4 mt-1 text-forest-ink">{n.title}</p>
                  <p className="t-small mt-1.5 text-ink-soft">{n.text}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.45}>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 font-semibold text-forest">
              <a href={url('/medic/')} className="link-draw">Faceți cunoștință cu medicul</a>
              <a href={url('/cabinet/')} className="link-draw">Vedeți cabinetul</a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
