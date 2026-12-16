import { useRef } from 'react'
import { useScroll } from 'motion/react'
import { clinic, navLinks, openingHours } from '../../content/site'
import { Drift } from '../ui/Reveal'
import { openPrivacy } from '../../lib/privacy'
import { Mark, Wordmark } from '../ui/Wordmark'
import { hoursText } from '../sections/OpeningHours'
import { url } from '../../lib/url'

export function Footer() {
  const year = new Date().getFullYear()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  return (
    <footer ref={ref} className="on-dark relative overflow-hidden bg-forest-deep pt-20 text-cream md:pt-28">
      <div className="wrap grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <Wordmark tone="cream" />
          <p className="mt-4 text-[0.95rem] text-cream/70">
            {clinic.name}
          </p>
          <p className="t-accent mt-6 max-w-[16rem] text-2xl leading-snug text-cream/85">
            Grijă cu suflet, pentru cei care nu pot vorbi.
          </p>
          <a href={url('/#programare')} className="btn btn-sun mt-8 min-h-0 px-5 py-3.5 text-[0.98rem]">
            Programează-te
          </a>
        </div>

        <nav aria-label="Navigație subsol" className="md:col-span-2">
          <h2 className="t-eyebrow text-sage">Navigație</h2>
          <ul className="mt-5 flex flex-col gap-2.5">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-cream/80 link-draw hover:text-cream">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="t-eyebrow text-sage">Contact</h2>
          <ul className="mt-5 flex flex-col gap-3 text-cream/80">
            <li>
              <a href={clinic.phone.href} className="font-display text-2xl font-semibold text-cream link-draw">
                {clinic.phone.display}
              </a>
            </li>
            <li>
              <address className="not-italic">
                {clinic.address.street}
                <br />
                {clinic.address.locality}, {clinic.address.country}
              </address>
            </li>
            <li>
              <a href={clinic.directionsUrl} target="_blank" rel="noopener noreferrer" className="link-draw">
                Indicații de orientare<span className="sr-only"> (filă nouă)</span>
              </a>
            </li>
            <li>
              <a href={clinic.facebookUrl} target="_blank" rel="noopener noreferrer" className="link-draw">
                Facebook<span className="sr-only"> (filă nouă)</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="t-eyebrow text-sage">Program</h2>
          {openingHours.confirmed ? (
            <ul className="mt-5 flex flex-col gap-1.5 text-[0.95rem] text-cream/80">
              {openingHours.days.map((d) => (
                <li key={d.day} className="flex justify-between gap-4">
                  <span>{d.short}</span>
                  <span className="tabular-nums">{hoursText(d.hours)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-cream/80">
              În curs de confirmare. Sună-ne înainte să vii — îți spunem cu drag când te putem primi.
            </p>
          )}
        </div>
      </div>

      <div className="wrap mt-20 flex flex-col-reverse items-start justify-between gap-4 border-t border-cream/12 py-7 text-sm text-cream/60 md:flex-row md:items-center">
        <p>
          © {year} {clinic.name}. Toate drepturile rezervate.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <button type="button" onClick={openPrivacy} className="link-draw hover:text-cream">
            Politica de confidențialitate
          </button>
          <span>
            {clinic.address.locality}, {clinic.address.country}
          </span>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none flex items-end justify-center gap-[2vw] text-[#21473a] select-none">
        <Drift progress={scrollYProgress} y={[160, 0]} rotate={[-25, 0]} className="mb-[3.2vw] shrink-0">
          <Mark className="h-[17vw] w-[17vw]" nose="var(--color-forest-deep)" />
        </Drift>
        <Drift progress={scrollYProgress} y={[220, 0]} className="-mb-[5.6vw]">
          <span className="block font-display text-[27vw] leading-none font-bold tracking-[-0.06em]">afrem</span>
        </Drift>
      </div>
    </footer>
  )
}
