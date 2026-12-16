import { useRef, type InputHTMLAttributes, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Tone } from '../../content/site'
import { blobShapes, toneBg } from '../ui/tones'
import { maxDateISO, todayISO, type Interval } from '../../lib/appointment'
import { url } from '../../lib/url'

/* ─── hand-drawn check ───────────────────────────────────────────────────── */
export function Tick({ className = '' }: { className?: string }) {
  return (
    <span className={`grid h-7 w-7 place-items-center rounded-full bg-forest ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <motion.path
          d="M5 12.5l4.2 4.2L19 7"
          stroke="var(--color-cream)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.35, delay: 0.05 }}
        />
      </svg>
    </span>
  )
}

/* ─── roving-tabindex radiogroup helper ─────────────────────────────────── */
function useRoving(count: number) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
    if (e.key in keys) {
      e.preventDefault()
      refs.current[(i + keys[e.key] + count) % count]?.focus()
    } else if (e.key === 'Home') {
      e.preventDefault()
      refs.current[0]?.focus()
    } else if (e.key === 'End') {
      e.preventDefault()
      refs.current[count - 1]?.focus()
    }
  }
  return { refs, onKeyDown }
}

/* ─── big choice tiles ──────────────────────────────────────────────────── */
export interface Choice<T extends string> {
  value: T
  label: string
  sub?: string
  image: string
  tone: Tone
}

export function ChoiceGrid<T extends string>({
  label,
  choices,
  value,
  onPick,
  size = 'lg',
  errorId,
}: {
  label: string
  choices: Choice<T>[]
  value?: T
  onPick: (v: T) => void
  size?: 'lg' | 'md'
  errorId?: string
}) {
  const { refs, onKeyDown } = useRoving(choices.length)
  const focusIndex = Math.max(0, choices.findIndex((c) => c.value === value))
  const lg = size === 'lg'

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-describedby={errorId}
      className={`grid gap-3 sm:gap-4 ${lg ? 'grid-cols-3' : 'grid-cols-2 lg:grid-cols-3'}`}
    >
      {choices.map((c, i) => {
        const selected = value === c.value
        return (
          <motion.button
            key={c.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={i === focusIndex ? 0 : -1}
            onClick={() => onPick(c.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            whileTap={{ scale: 0.96, y: 2 }}
            className={`group relative flex rounded-[1.4rem] border-2 border-b-[5px] text-left transition-[border-color,background-color,transform] duration-200 sm:rounded-[1.6rem] ${
              lg ? 'flex-col items-center px-2 pt-3 pb-4 sm:px-3 sm:pb-5' : 'flex-col items-start p-3 sm:p-4'
            } ${
              selected
                ? 'border-forest bg-mint/70'
                : 'border-ink/12 bg-paper hover:-translate-y-0.5 hover:border-forest/35'
            }`}
          >
            <span
              className={`relative shrink-0 ${lg ? 'h-24 w-full sm:h-36' : 'h-14 w-14 sm:h-24 sm:w-24'}`}
              aria-hidden="true"
            >
              <span
                className={`absolute ${lg ? 'inset-x-[14%] inset-y-[8%]' : 'inset-[8%]'} ${toneBg[c.tone]} opacity-70 transition-transform duration-500 group-hover:scale-110`}
                style={{ borderRadius: blobShapes[i % blobShapes.length] }}
              />
              <img
                src={url(`/renders/${c.image}.webp`)}
                alt=""
                width={lg ? 520 : 720}
                height={lg ? 600 : 720}
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-contain transition-transform duration-300 ${
                  selected ? 'scale-110 -rotate-3' : 'group-hover:scale-105'
                }`}
              />
            </span>
            <span className={`flex flex-col ${lg ? 'mt-2 items-center text-center' : 'mt-2 sm:mt-3'}`}>
              <span className={`font-display font-semibold tracking-[-0.02em] text-forest-ink ${lg ? 'text-[1.05rem] sm:text-xl' : 'text-[1.05rem] sm:text-lg'}`}>
                {c.label}
              </span>
              {c.sub && <span className="text-[0.82rem] leading-snug text-ink-soft sm:text-sm">{c.sub}</span>}
            </span>
            <kbd
              className={`absolute top-2.5 hidden h-6 min-w-6 place-items-center rounded-md border border-ink/15 px-1 font-sans text-xs text-ink/45 md:grid ${lg ? 'left-3' : 'right-3'} ${selected ? 'opacity-0' : ''}`}
              aria-hidden="true"
            >
              {i + 1}
            </kbd>
            <AnimatePresence>
              {selected && (
                <motion.span
                  className="absolute -top-2.5 -right-2.5"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                >
                  <Tick />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        )
      })}
    </div>
  )
}

/* ─── text field ─────────────────────────────────────────────────────────── */
export function Field({
  id,
  label,
  optional,
  error,
  hint,
  className = '',
  ...input
}: InputHTMLAttributes<HTMLInputElement> & {
  id: string
  label: string
  optional?: boolean
  error?: string
  hint?: string
}) {
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between gap-3 font-semibold text-forest-ink">
        {label}
        {optional && <span className="text-sm font-normal text-ink-soft">opțional</span>}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={`h-16 w-full rounded-2xl border-2 border-b-4 bg-cream px-5 text-lg text-ink transition-colors outline-none placeholder:text-ink/35 focus:bg-paper ${
          error ? 'border-alert/70 focus:border-alert' : 'border-ink/12 focus:border-forest'
        }`}
        {...input}
      />
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            key="err"
            id={`${id}-err`}
            className="mt-2 text-[0.92rem] font-medium text-alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.p>
        ) : hint ? (
          <p key="hint" id={`${id}-hint`} className="mt-2 text-[0.9rem] text-ink-soft">
            {hint}
          </p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/* ─── day picker ─────────────────────────────────────────────────────────── */
const wd = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm']
const mo = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec']
const iso = (d: Date) => {
  const z = new Date(d)
  z.setMinutes(z.getMinutes() - z.getTimezoneOffset())
  return z.toISOString().slice(0, 10)
}

export function DayPicker({
  value,
  onChange,
  error,
  showOther,
  setShowOther,
}: {
  value: string
  onChange: (v: string) => void
  error?: string
  showOther: boolean
  setShowOther: (v: boolean) => void
}) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i + 1)
    return d
  })
  const isoDays = days.map(iso)
  const otherActive = showOther || (!!value && !isoDays.includes(value))
  const { refs, onKeyDown } = useRoving(days.length + 1)
  const focusIndex = otherActive ? days.length : Math.max(0, isoDays.indexOf(value))

  return (
    <div>
      <p id="day-label" className="mb-3 font-semibold text-forest-ink">
        Ziua preferată
      </p>
      <div
        role="radiogroup"
        aria-labelledby="day-label"
        aria-describedby={error ? 'date-err' : undefined}
        className="no-scrollbar -mx-1 flex gap-2.5 overflow-x-auto px-1 pt-1 pb-2"
      >
        {days.map((d, i) => {
          const selected = !otherActive && value === isoDays[i]
          return (
            <motion.button
              key={isoDays[i]}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={new Intl.DateTimeFormat('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' }).format(d)}
              tabIndex={i === focusIndex ? 0 : -1}
              onKeyDown={(e) => onKeyDown(e, i)}
              onClick={() => {
                setShowOther(false)
                onChange(isoDays[i])
              }}
              whileTap={{ scale: 0.94 }}
              className={`flex w-[4.6rem] shrink-0 flex-col items-center rounded-2xl border-2 border-b-4 py-3 transition-colors ${
                selected ? 'border-forest bg-forest text-cream' : 'border-ink/12 bg-paper text-forest-ink hover:border-forest/35'
              }`}
            >
              <span className="text-xs font-semibold uppercase tracking-wider opacity-75">{wd[d.getDay()]}</span>
              <span className="font-display text-2xl leading-tight font-semibold">{d.getDate()}</span>
              <span className="text-xs opacity-75">{mo[d.getMonth()]}</span>
            </motion.button>
          )
        })}
        <motion.button
          ref={(el) => {
            refs.current[days.length] = el
          }}
          type="button"
          role="radio"
          aria-checked={otherActive}
          tabIndex={focusIndex === days.length ? 0 : -1}
          onKeyDown={(e) => onKeyDown(e, days.length)}
          onClick={() => {
            setShowOther(true)
            if (isoDays.includes(value)) onChange('')
          }}
          whileTap={{ scale: 0.94 }}
          className={`flex w-[5.2rem] shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-b-4 border-dashed px-2 py-3 text-center transition-colors ${
            otherActive ? 'border-forest bg-mint/70 text-forest-ink' : 'border-ink/20 bg-paper text-forest-ink hover:border-forest/40'
          }`}
        >
          <span className="font-display text-[0.95rem] leading-tight font-semibold">Altă zi</span>
        </motion.button>
      </div>
      <AnimatePresence initial={false}>
        {otherActive && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <label htmlFor="date-other" className="mt-3 mb-2 block text-[0.92rem] font-medium text-ink-soft">
              Alege data din calendar
            </label>
            <input
              id="date-other"
              type="date"
              min={todayISO()}
              max={maxDateISO()}
              value={isoDays.includes(value) ? '' : value}
              onChange={(e) => onChange(e.target.value)}
              aria-invalid={!!error}
              className="h-14 w-full max-w-xs rounded-2xl border-2 border-b-4 border-ink/12 bg-cream px-4 text-lg outline-none focus:border-forest focus:bg-paper"
            />
          </motion.div>
        )}
      </AnimatePresence>
      {error && (
        <p id="date-err" className="mt-2 text-[0.92rem] font-medium text-alert">
          {error}
        </p>
      )}
    </div>
  )
}

/* ─── interval picker with tiny sun-position illustrations ──────────────── */
const sunPos: Record<Interval, [number, number][]> = {
  morning: [[16, 26]],
  midday: [[40, 10]],
  afternoon: [[64, 26]],
  any: [
    [18, 28],
    [40, 14],
    [62, 28],
  ],
}

function SunArt({ which, active }: { which: Interval; active: boolean }) {
  return (
    <svg viewBox="0 0 80 40" className="h-9 w-[4.5rem]" aria-hidden="true">
      <path d="M6 34c10-22 58-22 68 0" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" strokeDasharray="3 4" strokeLinecap="round" />
      <path d="M2 35h76" stroke="currentColor" strokeOpacity=".35" strokeWidth="2.5" strokeLinecap="round" />
      {sunPos[which].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={which === 'any' ? 4.5 : 7.5} fill={active ? 'var(--color-sun)' : 'var(--color-peach)'} />
      ))}
    </svg>
  )
}

export function IntervalPicker({
  value,
  onChange,
  labels,
  error,
}: {
  value?: Interval
  onChange: (v: Interval) => void
  labels: Record<Interval, string>
  error?: string
}) {
  const keys = Object.keys(labels) as Interval[]
  const { refs, onKeyDown } = useRoving(keys.length)
  const focusIndex = Math.max(0, keys.findIndex((k) => k === value))
  return (
    <div>
      <p id="interval-label" className="mb-3 font-semibold text-forest-ink">
        Intervalul preferat
      </p>
      <div
        role="radiogroup"
        aria-labelledby="interval-label"
        aria-describedby={error ? 'interval-err' : undefined}
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {keys.map((k, i) => {
          const selected = value === k
          return (
            <motion.button
              key={k}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={i === focusIndex ? 0 : -1}
              onKeyDown={(e) => onKeyDown(e, i)}
              onClick={() => onChange(k)}
              whileTap={{ scale: 0.95 }}
              className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 border-b-4 px-2 py-3 transition-colors ${
                selected ? 'border-forest bg-forest text-cream' : 'border-ink/12 bg-paper text-forest-ink hover:border-forest/35'
              }`}
            >
              <SunArt which={k} active={selected} />
              <span className="font-display text-[0.98rem] font-semibold">{labels[k]}</span>
            </motion.button>
          )
        })}
      </div>
      {error && (
        <p id="interval-err" className="mt-2 text-[0.92rem] font-medium text-alert">
          {error}
        </p>
      )}
    </div>
  )
}
