import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { clinic, doctor } from '../content/site'
import { Drift, Eyebrow, Reveal, SplitHeading, ease } from '../components/ui/Reveal'
import { Render } from '../components/ui/Render'
import { Soon } from '../components/ui/Soon'
import { HeartDoodle, Spark, Squiggle, Underline } from '../components/art/Doodles'
import { FinalCta } from '../components/sections/FinalCta'
import { url } from '../lib/url'
import { useParallax } from '../lib/hooks'

export function MedicPage() {
  return (
    <>
      <MedicHero />
      <Story />
      <VisitSteps />
      <Questions />
      <FinalCta />
    </>
  )
}

/* ─── Hero ─────────────────────────────────────────────────────────────── */

function MedicHero() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const fx = useParallax()
  const archY = useTransform(scrollYProgress, [0, 1], [0, 90])
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -40])
  const [firstName, ...rest] = doctor.name.replace('Dr. ', '').split(' ')

  return (
    <section ref={ref} aria-labelledby="medic-title" className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-28">
      <div aria-hidden="true" className="animate-blob absolute -top-40 -right-40 h-[34rem] w-[34rem] bg-mint/70" />
      <div className="wrap relative grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <motion.div style={!fx ? undefined : { y: copyY }} className="lg:col-span-6">
          <Eyebrow className="text-forest">{doctor.eyebrow}</Eyebrow>
          <SplitHeading
            as="h1"
            id="medic-title"
            immediate
            delay={0.1}
            text={doctor.title}
            accent={[`${firstName}`, `${rest.join(' ')}.`]}
            className="t-display mt-6 max-w-[12ch] text-forest-ink"
          />
          <Reveal delay={0.5} className="mt-8">
            <p className="t-lead max-w-[34rem] text-ink-soft">{doctor.intro}</p>
            <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
              <a href={url('/#programare')} className="btn btn-primary">
                Programează o vizită
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sun" />
              </a>
              <a href={clinic.phone.href} className="px-2 font-semibold text-forest link-draw">
                sau sună la {clinic.phone.display}
              </a>
            </div>
          </Reveal>
        </motion.div>

        <div className="relative mx-auto w-full max-w-[30rem] lg:col-span-5 lg:col-start-8">
          <motion.div style={!fx ? undefined : { y: archY }}>
            <Portrait />
          </motion.div>
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: -8 }}
            transition={{ delay: 0.9, type: 'spring', stiffness: 220, damping: 14 }}
            className="absolute -bottom-5 -left-2 rounded-[1.4rem] bg-paper px-5 py-4 shadow-[0_18px_40px_-18px_rgb(18_39_31/0.35)] sm:-left-10"
          >
            <p className="font-display text-lg font-semibold leading-tight text-forest-ink">{doctor.name}</p>
            <p className="t-accent text-peach-deep">{doctor.role}</p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function Portrait() {
  if (doctor.photo) {
    return (
      <motion.div
        initial={{ clipPath: 'inset(100% 0 0 0 round 2.5rem)' }}
        animate={{ clipPath: 'inset(0% 0 0 0 round 2.5rem)' }}
        transition={{ duration: 1.2, delay: 0.2, ease }}
        className="mx-auto aspect-[607/909] max-w-[24rem] overflow-hidden rounded-[2.5rem] bg-forest"
      >
        <img src={doctor.photo} width={607} height={909} alt={`${doctor.name}, ${doctor.role.toLowerCase()}, cu un cățel în brațe`} className="h-full w-full object-cover" />
      </motion.div>
    )
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.1, delay: 0.2, ease }}
      className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2.75rem] bg-forest"
      role="img"
      aria-label="Fotografia medicului va fi adăugată în curând"
    >
      <div aria-hidden="true" className="absolute inset-[18%_12%_22%] animate-blob bg-forest-deep/70" />
      <Render name="dog-happy" className="absolute bottom-[-2%] left-[-6%] w-[64%] -rotate-3" eager />
      <Render name="cat-happy" className="absolute right-[-4%] bottom-[-1%] w-[54%] rotate-3" eager />
      <div aria-hidden="true">
        <HeartDoodle className="absolute top-[26%] left-[46%] h-9 w-9 -rotate-6" color="var(--color-peach)" />
        <Spark className="absolute top-[18%] left-[24%] h-5 w-5" color="var(--color-sun)" />
        <Squiggle className="absolute top-[12%] right-[22%] w-16 rotate-6" color="var(--color-sage)" />
      </div>
      <div className="absolute inset-x-0 top-[38%] flex justify-center">
        <Soon tone="cream">fotografie în curând</Soon>
      </div>
    </motion.div>
  )
}

/* ─── Story + facts ────────────────────────────────────────────────────── */

function Story() {
  return (
    <section aria-labelledby="poveste-title" className="section-y relative">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Eyebrow className="text-forest">Povestea ei</Eyebrow>
          <SplitHeading
            id="poveste-title"
            text="Din dragoste pentru cei care nu pot vorbi."
            accent={['dragoste']}
            className="t-h2 mt-5 max-w-[12ch] text-forest-ink"
          />
        </div>

        <div className="lg:col-span-7">
          <Reveal>
            {doctor.story ? (
              <div className="space-y-5 text-[1.12rem] text-ink-soft">
                {doctor.story.split('\n\n').map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            ) : (
              <div className="relative rounded-[2rem] border-2 border-dashed border-ink/15 p-7 md:p-10">
                <Soon />
                <p className="t-accent mt-5 text-[clamp(1.4rem,1.1rem+1vw,1.9rem)] leading-[1.25] text-forest">
                  Aici, Dr. Afrem își va spune povestea, în cuvintele ei: cum a ajuns medic veterinar și ce o bucură cel mai mult la meseria asta.
                </p>
                <div aria-hidden="true" className="mt-7 space-y-3">
                  <span className="block h-3 w-[92%] rounded-full bg-ink/6" />
                  <span className="block h-3 w-[78%] rounded-full bg-ink/6" />
                  <span className="block h-3 w-[85%] rounded-full bg-ink/6" />
                </div>
              </div>
            )}
          </Reveal>

          <dl className="mt-12 grid grid-cols-2 gap-3 sm:gap-4">
            {doctor.facts.map((f, i) => (
              <Reveal key={f.label} delay={0.08 * i} className="rounded-[1.6rem] bg-paper p-5 sm:p-6 shadow-[0_1px_0_rgb(37_41_35/0.06)]">
                <dt className="t-eyebrow text-sage-deep">{f.label}</dt>
                <dd className="mt-3">
                  {f.value ? <span className="t-h4 text-forest-ink">{f.value}</span> : <Soon />}
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

/* ─── How a visit goes ─────────────────────────────────────────────────── */

const stepRenders = ['dog-worried', 'dog-curious', 'cat-curious', 'cat-happy']

function VisitSteps() {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.6'] })
  const fx = useParallax()
  const reduce = useReducedMotion()
  const line = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <section aria-labelledby="vizita-title" className="px-3 sm:px-5">
      <div className="on-dark grain relative overflow-hidden rounded-[2.5rem] bg-forest py-20 text-cream md:rounded-[3.5rem] md:py-28">
        <div className="wrap">
          <Eyebrow className="text-sage">{doctor.visit.eyebrow}</Eyebrow>
          <SplitHeading
            id="vizita-title"
            text={doctor.visit.title}
            accent={['pas']}
            accentClassName="text-sun"
            className="t-h2 mt-5 max-w-[14ch] text-cream"
          />

          <div className="relative mt-16">
            <div aria-hidden="true" className="absolute top-[4.25rem] right-0 left-0 hidden h-px bg-cream/15 lg:block" />
            <motion.div
              aria-hidden="true"
              style={!fx ? undefined : { scaleX: line }}
              className="absolute top-[4.25rem] right-0 left-0 hidden h-px origin-left bg-sun lg:block"
            />
            <ol ref={ref} className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {doctor.visit.steps.map((s, i) => (
                <motion.li
                  key={s.title}
                  initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(40px)' }}
                  whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
                  viewport={{ once: true, margin: '0px 0px -12% 0px' }}
                  transition={{ duration: 0.9, delay: 0.12 * i, ease }}
                  className="relative"
                >
                    <div className="flex items-end gap-3">
                      <span className="relative z-10 grid h-[8.5rem] w-[8.5rem] shrink-0 place-items-center rounded-full bg-forest-deep">
                        <Render name={stepRenders[i]} className="h-[7.5rem] w-[7.5rem]" />
                      </span>
                      <span className="t-accent mb-2 text-5xl text-sun">0{i + 1}</span>
                    </div>
                    <h3 className="t-h3 mt-6 text-cream">{s.title}</h3>
                    <p className="mt-2 max-w-[18rem] text-cream/75">{s.text}</p>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─── Q&A ──────────────────────────────────────────────────────────────── */

function Questions() {
  const [open, setOpen] = useState<number | null>(0)
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })

  return (
    <section ref={ref} aria-labelledby="intrebari-title" className="section-y relative overflow-hidden">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="relative lg:col-span-5">
          <Eyebrow className="text-forest">Întrebări pentru doctor</Eyebrow>
          <h2 id="intrebari-title" className="t-h2 mt-5 max-w-[12ch] text-forest-ink">
            Ce ne-ați{' '}
            <span className="relative inline-block">
              <span className="t-accent text-forest">întreba</span>
              <Underline className="absolute -bottom-2 left-0 w-full" />
            </span>{' '}
            des.
          </h2>
          <p className="mt-6 max-w-sm text-ink-soft">Răspunsurile vin direct de la Dr. Afrem. Până atunci, la telefon vă răspundem cu drag la orice întrebare.</p>
          <Drift progress={scrollYProgress} y={[60, -60]} rotate={[-8, 6]} className="mt-10 hidden w-48 lg:block">
            <Render name="rabbit-curious" alt="" className="w-full" />
          </Drift>
        </div>

        <ul className="lg:col-span-7">
          {doctor.qa.map((item, i) => (
            <QaItem key={item.q} item={item} index={i} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </ul>
      </div>
    </section>
  )
}

function QaItem({ item, index, open, onToggle }: { item: (typeof doctor.qa)[number]; index: number; open: boolean; onToggle: () => void }) {
  const id = useId()
  const reduce = useReducedMotion()
  return (
    <motion.li
      initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(24px)' }}
      whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.8, delay: 0.06 * index, ease }}
      className="border-b border-ink/12 first:border-t"
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className="group flex w-full items-baseline gap-5 py-6 text-left"
        >
          <span className="t-accent w-8 shrink-0 text-peach-deep">0{index + 1}</span>
          <span className="t-h4 flex-1 text-forest-ink transition-colors group-hover:text-forest">{item.q}</span>
          <span aria-hidden="true" className="relative mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mint transition-colors group-hover:bg-sage">
            <span className="absolute h-0.5 w-3 rounded-full bg-forest" />
            <motion.span
              className="absolute h-3 w-0.5 rounded-full bg-forest"
              animate={{ scaleY: open ? 0 : 1 }}
              transition={{ duration: 0.3, ease }}
            />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            role="region"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease }}
            className="overflow-hidden"
          >
            <div className="pb-7 pl-13">
              {item.a ? <p className="max-w-[36rem] text-ink-soft">{item.a}</p> : <Soon>răspuns în curând</Soon>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  )
}
