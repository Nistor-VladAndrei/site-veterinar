import { motion } from 'motion/react'
import { clinic, openingHours, type DayHours } from '../../content/site'

const todayIndex = () => (new Date().getDay() + 6) % 7

export function hoursText(h: DayHours) {
  if (h.kind === 'open') return `${h.open} – ${h.close}`
  if (h.kind === 'closed') return 'Închis'
  return 'De confirmat'
}

/**
 * Configurable opening hours (src/content/site.ts → openingHours).
 * While `confirmed` is false it says so plainly and points to the phone.
 */
export function OpeningHours({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const today = todayIndex()
  const dark = tone === 'dark'
  return (
    <div>
      {!openingHours.confirmed && (
        <p
          className={`mb-5 flex gap-3 rounded-2xl px-4 py-3 text-[0.92rem] leading-snug ${
            dark ? 'bg-cream/8 text-cream/85' : 'bg-sun/45 text-forest-ink'
          }`}
        >
          <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-peach-deep" />
          <span>
            {openingHours.note}{' '}
            <a href={clinic.phone.href} className="font-semibold whitespace-nowrap underline underline-offset-4">
              {clinic.phone.display}
            </a>
          </span>
        </p>
      )}
      <dl className="flex flex-col">
        {openingHours.days.map((d, i) => {
          const isToday = i === today
          const tbd = d.hours.kind === 'tbd'
          return (
            <motion.div
              key={d.day}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className={`flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 ${
                isToday ? (dark ? 'bg-cream/10' : 'bg-mint') : ''
              }`}
            >
              <dt className="flex items-center gap-2.5 font-medium">
                {d.day}
                {isToday && (
                  <span className={`rounded-full px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider ${dark ? 'bg-sun text-forest-ink' : 'bg-forest text-cream'}`}>
                    azi
                  </span>
                )}
              </dt>
              <dd
                className={`tabular-nums ${
                  tbd
                    ? `text-[0.92rem] italic ${dark ? 'text-cream/55' : 'text-ink-soft/80'}`
                    : 'font-semibold'
                }`}
              >
                {hoursText(d.hours)}
              </dd>
            </motion.div>
          )
        })}
      </dl>
    </div>
  )
}
