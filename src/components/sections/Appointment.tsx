import { useRef } from 'react'
import { useScroll } from 'motion/react'
import { clinic, urgentNote } from '../../content/site'
import { Drift, Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'
import { Wizard } from '../appointment/Wizard'
import { Spark } from '../art/Doodles'

export function Appointment() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return (
    <section ref={ref} id="programare" aria-labelledby="programare-title" className="section-y grain relative overflow-hidden bg-mint">
      <Drift progress={scrollYProgress} y={[-150, 150]} rotate={[0, 45]} className="absolute -bottom-48 -left-40">
        <div aria-hidden="true" className="animate-blob h-[30rem] w-[30rem] bg-sage/40" />
      </Drift>
      <Drift progress={scrollYProgress} y={[120, -160]} className="absolute top-40 -right-24">
        <div aria-hidden="true" className="animate-blob h-64 w-64 bg-paper/40 [animation-delay:-5s]" />
      </Drift>
      <Drift progress={scrollYProgress} y={[60, -80]} rotate={[0, 270]} scale={[0.6, 1.3]} className="absolute top-24 right-[8%]">
        <Spark className="h-8 w-8 text-sun" />
      </Drift>
      <div className="wrap relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow className="text-forest">Programare online</Eyebrow>
            <SplitHeading
              id="programare-title"
              text="Hai să pregătim vizita."
              accent={['vizita.']}
              className="t-h2 mt-5 max-w-[12ch] text-forest-ink"
            />
            <Reveal delay={0.15}>
              <p className="t-lead mt-6 max-w-lg text-ink-soft">
                Câteva întrebări scurte, cam un minut. Apoi te sunăm noi ca să confirmăm ziua și ora.
              </p>
            </Reveal>
          </div>
          <Reveal className="lg:col-span-5" delay={0.2}>
            <div className="flex flex-col gap-4 rounded-[1.75rem] bg-peach p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 lg:flex-col lg:items-start xl:flex-row xl:items-center">
              <div>
                <p className="t-h4 text-forest-ink">{urgentNote.short}</p>
                <p className="mt-1 text-[0.95rem] text-forest-ink/80">{urgentNote.text}</p>
              </div>
              <a href={clinic.phone.href} className="btn btn-primary shrink-0">
                {clinic.phone.display}
              </a>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-12 lg:mt-16" y={40}>
          <Wizard />
        </Reveal>
      </div>
    </section>
  )
}
