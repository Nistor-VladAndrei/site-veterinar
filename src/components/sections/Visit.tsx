import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { clinic, visit, openingHours } from '../../content/site'
import { Eyebrow, Reveal, SplitHeading } from '../ui/Reveal'
import { OpeningHours } from './OpeningHours'
import { MapArt } from '../art/MapArt'

function MapCard() {
  const [show, setShow] = useState(false)
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] sm:aspect-[16/10]">
      <AnimatePresence initial={false}>
        {show ? (
          <motion.iframe
            key="map"
            title={`Harta Google: ${clinic.address.full}`}
            src={clinic.mapsEmbedUrl}
            className="absolute inset-0 h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        ) : (
          <motion.div key="art" className="absolute inset-0" exit={{ opacity: 0 }}>
            <MapArt />
            <div className="absolute inset-x-3 bottom-3 flex flex-col gap-2 rounded-[1.4rem] bg-paper/95 p-3 md:backdrop-blur sm:inset-x-4 sm:bottom-4 sm:flex-row sm:items-center sm:justify-between sm:p-2 sm:pl-5">
              <p className="t-small text-ink-soft">
                Hartă ilustrativă. Harta Google se încarcă doar la cererea ta.
              </p>
              <button type="button" onClick={() => setShow(true)} className="btn btn-ghost min-h-0 shrink-0 bg-paper px-4 py-2.5 text-sm">
                Afișează harta Google
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Visit() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="section-y relative">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="self-start lg:sticky lg:top-28 lg:col-span-5">
          <Eyebrow className="text-forest">{visit.eyebrow}</Eyebrow>
          <SplitHeading id="contact-title" text={visit.title} accent={['Craiova.']} className="t-h2 mt-5 max-w-[12ch] text-forest-ink" />
          <Reveal delay={0.1}>
            <p className="t-lead mt-6 max-w-md text-ink-soft">{visit.text}</p>
          </Reveal>

          <Reveal delay={0.15}>
            <dl className="mt-12 flex flex-col gap-9">
              <div>
                <dt className="t-eyebrow text-ink-soft/80">Telefon</dt>
                <dd className="mt-2">
                  <a
                    href={clinic.phone.href}
                    className="font-display text-[clamp(2.2rem,1.6rem+2.4vw,3.4rem)] leading-none font-semibold tracking-[-0.035em] text-forest link-draw"
                  >
                    {clinic.phone.display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="t-eyebrow text-ink-soft/80">Medic veterinar</dt>
                <dd className="t-h4 mt-2 text-forest-ink">{clinic.doctor}</dd>
              </div>
              <div>
                <dt className="t-eyebrow text-ink-soft/80">Adresa</dt>
                <dd className="mt-2">
                  <address className="t-h4 not-italic text-forest-ink">
                    {clinic.address.street}
                    <br />
                    {clinic.address.locality}, {clinic.address.country}
                  </address>
                </dd>
              </div>
            </dl>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href={clinic.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Indicații de orientare
                <span className="sr-only"> (se deschide Google Maps într-o filă nouă)</span>
              </a>
              <a href={clinic.phone.href} className="btn btn-ghost">
                Sună acum
              </a>
            </div>
          </Reveal>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-7 lg:pl-6">
          <Reveal id="program" className="scroll-mt-28 rounded-[2rem] bg-paper p-6 shadow-[inset_0_0_0_1px_rgb(36_74_60/0.08)] sm:p-9">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="t-h3 text-forest-ink">Program</h3>
              {!openingHours.confirmed && (
                <span className="rounded-full bg-peach/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-forest-ink">
                  în curs de confirmare
                </span>
              )}
            </div>
            <OpeningHours />
          </Reveal>
          <Reveal delay={0.1}>
            <MapCard />
            <a href={clinic.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-[0.95rem] font-semibold text-forest link-draw">
              Deschide în Google Maps<span className="sr-only"> (filă nouă)</span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
