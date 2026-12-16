import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { clinic } from '../../content/site'
import {
  emptyForm,
  formatDateRo,
  intervalLabel,
  reasonLabel,
  speciesLabel,
  submitAppointmentRequest,
  validateStep,
  appointmentEndpoint,
  type AppointmentForm,
  type Errors,
  type Reason,
  type Species,
  type SubmitResult,
} from '../../lib/appointment'
import { openPrivacy } from '../../lib/privacy'
import { ChoiceGrid, DayPicker, Field, IntervalPicker, type Choice } from './controls'
import { Companion, type Mood } from './Companion'
import { url } from '../../lib/url'

const STEPS = 6

const steps = [
  { q: 'Pe cine aducem la vizită?', hint: 'Alege companionul tău.' },
  { q: 'Cu ce te putem ajuta?', hint: 'Alege motivul principal — detaliile le discutăm la telefon.' },
  { q: 'Cum îl cheamă pe micuțul pacient?', hint: 'Și cum te cheamă pe tine, ca să știm cum să ne adresăm.' },
  { q: 'Cum luăm legătura cu tine?', hint: 'Te sunăm ca să confirmăm împreună ziua și ora.' },
  { q: 'Când ți-ar fi cel mai ușor să ajungi?', hint: 'E doar o preferință — o confirmăm telefonic, în funcție de disponibilitate.' },
  { q: 'Perfect! Mai avem doar un pas.', hint: 'Verifică datele și trimite solicitarea.' },
]

const speciesChoices: Choice<Species>[] = [
  { value: 'dog', label: 'Cățel', image: 'dog-full', tone: 'peach' },
  { value: 'cat', label: 'Pisică', image: 'cat-full', tone: 'mint' },
  { value: 'other', label: 'Alt animal', image: 'rabbit-full', tone: 'sun' },
]

const reasonChoices: Choice<Reason>[] = [
  { value: 'consult', label: 'Consultație', sub: 'un control sau o problemă nouă', image: 'stethoscope', tone: 'mint' },
  { value: 'vaccine', label: 'Vaccinare', sub: 'prima doză sau un rapel', image: 'syringe', tone: 'cream' },
  { value: 'dental', label: 'Detartraj', sub: 'igienă dentară', image: 'tooth', tone: 'sage' },
  { value: 'surgery', label: 'Chirurgie', sub: 'o intervenție discutată', image: 'bandage', tone: 'sun' },
  { value: 'emergency', label: 'Urgență', sub: 'ceva nu e în regulă acum', image: 'siren', tone: 'peach' },
  { value: 'other', label: 'Alt motiv', sub: 'ne povestești la telefon', image: 'bubble', tone: 'cream' },
]

const speciesReply: Record<Species, string> = {
  dog: 'Ham-ham! Abia așteptăm să-l cunoaștem.',
  cat: 'Miau! O pisică — ne-ai câștigat deja.',
  other: 'Toți prietenii sunt bineveniți! Ne spui mai multe la telefon.',
}
const reasonReply: Record<Reason, string> = {
  consult: 'Un control atent, fără grabă. Notat!',
  vaccine: 'Protecția la timp e cea mai bună grijă.',
  dental: 'Un zâmbet curat e un zâmbet fericit!',
  surgery: 'Îți explicăm totul, pas cu pas.',
  emergency: 'Dacă e urgent, te rugăm să ne suni chiar acum.',
  other: 'Nicio problemă — ne povestești la telefon.',
}

type Status = 'idle' | 'sending' | 'success' | 'error'
type FailReason = Extract<SubmitResult, { ok: false }>['reason']

export function Wizard() {
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [form, setForm] = useState<AppointmentForm>(emptyForm)
  const [showErrors, setShowErrors] = useState(false)
  const [shake, setShake] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const [fail, setFail] = useState<FailReason>()
  const [urgentOk, setUrgentOk] = useState(false)
  const [returnToSummary, setReturnToSummary] = useState(false)
  const [showOtherDay, setShowOtherDay] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const latest = useRef({ step, returnToSummary })
  latest.current = { step, returnToSummary }
  const autoTimer = useRef<number>(undefined)
  const firstRender = useRef(true)
  /** Only move focus after the visitor has actually interacted with the form. */
  const interacted = useRef(false)

  const errors: Errors = useMemo(() => validateStep(step, form), [step, form])
  const stepValid = Object.keys(errors).length === 0
  const visibleErrors: Errors = showErrors ? errors : {}
  const urgentBlock = step === 1 && form.reason === 'emergency' && !urgentOk

  const set = <K extends keyof AppointmentForm>(k: K, v: AppointmentForm[K]) => setForm((f) => ({ ...f, [k]: v }))

  const go = useCallback((to: number, d: number) => {
    interacted.current = true
    window.clearTimeout(autoTimer.current)
    setDir(d)
    setShowErrors(false)
    setStep(to)
  }, [])

  // Bring the panel back into view when the step changes on small screens.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const top = rootRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [step, status])

  // Each new question (or the success screen) receives focus when it appears.
  const focusOnMount = useCallback((el: HTMLHeadingElement | null) => {
    if (el && interacted.current) el.focus({ preventScroll: true })
  }, [])

  useEffect(() => () => window.clearTimeout(autoTimer.current), [])

  const submit = async () => {
    interacted.current = true
    setStatus('sending')
    const res = await submitAppointmentRequest(form)
    if (res.ok) setStatus('success')
    else {
      setFail(res.reason)
      setStatus('error')
    }
  }

  const next = () => {
    if (status === 'sending') return
    if (!stepValid) {
      setShowErrors(true)
      setShake((s) => s + 1)
      return
    }
    if (urgentBlock) return
    if (step === STEPS - 1) {
      void submit()
      return
    }
    if (returnToSummary) {
      setReturnToSummary(false)
      go(STEPS - 1, 1)
      return
    }
    go(step + 1, 1)
  }

  const back = () => {
    if (step === 0) return
    setStatus('idle')
    go(returnToSummary ? STEPS - 1 : step - 1, -1)
    setReturnToSummary(false)
  }

  const edit = (to: number) => {
    setStatus('idle')
    setReturnToSummary(true)
    go(to, -1)
  }

  /** Choice steps advance by themselves — effortless, but never on emergencies. */
  const pick = <K extends 'species' | 'reason'>(k: K, v: AppointmentForm[K]) => {
    set(k, v)
    setShowErrors(false)
    window.clearTimeout(autoTimer.current)
    if (k === 'reason' && v === 'emergency') return
    const from = step
    autoTimer.current = window.setTimeout(() => {
      const { step: now, returnToSummary: r } = latest.current
      if (now !== from) return
      if (r) {
        setReturnToSummary(false)
        go(STEPS - 1, 1)
      } else go(now + 1, 1)
    }, 750)
  }

  // Number keys pick options on choice steps.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status !== 'idle' || e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return
      if (!rootRef.current?.contains(t) && t !== document.body) return
      const n = Number(e.key)
      if (step === 0 && n >= 1 && n <= 3) pick('species', speciesChoices[n - 1].value)
      if (step === 1 && n >= 1 && n <= 6) pick('reason', reasonChoices[n - 1].value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    next()
  }

  const reset = () => {
    setForm(emptyForm)
    setStatus('idle')
    setFail(undefined)
    setUrgentOk(false)
    setShowOtherDay(false)
    go(0, -1)
  }

  /* ─── companion mood + words ─────────────────────────────────────────── */
  const { mood, message, messageKey } = useMemo((): { mood: Mood; message: string; messageKey: string } => {
    if (status === 'success') return { mood: 'excited', message: 'Am primit! Vorbim curând.', messageKey: 'ok' }
    if (status === 'error') return { mood: 'worried', message: 'Of, ceva nu a mers. Hai să încercăm din nou.', messageKey: 'err' }
    if (status === 'sending') return { mood: 'curious', message: 'Trimit solicitarea… țin lăbuțele încrucișate!', messageKey: 'send' }
    if (showErrors && !stepValid) return { mood: 'worried', message: 'Hmm, mai lipsește ceva. Uite mai jos.', messageKey: `e${step}` }
    switch (step) {
      case 0:
        return form.species
          ? { mood: 'happy', message: speciesReply[form.species], messageKey: `s-${form.species}` }
          : { mood: 'neutral', message: 'Salut! Hai să pregătim vizita împreună.', messageKey: 's0' }
      case 1:
        if (!form.reason) return { mood: 'curious', message: 'Spune-ne ce plănuiești — sau ce te îngrijorează.', messageKey: 'r0' }
        return {
          mood: form.reason === 'emergency' ? 'worried' : 'happy',
          message: reasonReply[form.reason],
          messageKey: `r-${form.reason}`,
        }
      case 2: {
        const pet = form.petName.trim()
        if (stepValid) return { mood: 'happy', message: `Încântați de cunoștință, ${pet}!`, messageKey: 'n2' }
        if (pet.length >= 2) return { mood: 'happy', message: `„${pet}” — ce nume frumos!`, messageKey: 'n1' }
        return { mood: 'curious', message: 'Ne place să ne cunoaștem pacienții pe nume.', messageKey: 'n0' }
      }
      case 3:
        return stepValid
          ? { mood: 'happy', message: 'Mulțumim! Te sunăm doar pentru programare.', messageKey: 'c1' }
          : { mood: 'curious', message: 'Un număr de telefon și suntem aproape gata.', messageKey: 'c0' }
      case 4:
        if (stepValid) return { mood: 'happy', message: 'Notat! Verificăm și te sunăm.', messageKey: 'w2' }
        if (form.date) return { mood: 'curious', message: 'Și ce interval ți-ar fi comod?', messageKey: 'w1' }
        return { mood: 'curious', message: 'Alege ce ți se potrivește. Confirmăm împreună.', messageKey: 'w0' }
      default:
        return form.consent
          ? { mood: 'happy', message: 'Totul e gata. Apasă „Trimite”!', messageKey: 'f1' }
          : { mood: 'curious', message: 'Aruncă o privire peste date. Arată bine?', messageKey: 'f0' }
    }
  }, [status, showErrors, stepValid, step, form])

  const progress = status === 'success' ? 1 : (step + (stepValid ? 0.6 : 0.15)) / STEPS

  return (
    <div ref={rootRef} className="scroll-mt-24">
      <form
        noValidate
        onSubmit={onSubmit}
        aria-labelledby="wizard-q"
        className="relative overflow-hidden rounded-[2rem] bg-paper shadow-[0_40px_80px_-40px_rgb(36_74_60/0.45)] md:rounded-[2.75rem]"
      >
        {/* honeypot */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Companie
            <input tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => set('company', e.target.value)} />
          </label>
        </div>

        {/* top bar */}
        <div className="flex items-center gap-3 px-5 pt-5 sm:gap-5 md:px-10 md:pt-8">
          <button
            type="button"
            onClick={back}
            disabled={step === 0 || status === 'success' || status === 'sending'}
            className="btn min-h-0 shrink-0 px-3.5 py-2.5 text-sm text-forest shadow-[inset_0_0_0_1.5px_rgb(36_74_60/0.2)] transition-opacity disabled:pointer-events-none disabled:opacity-0"
          >
            Înapoi
          </button>
          <div
            className="relative h-4 flex-1 rounded-full bg-mint"
            role="progressbar"
            aria-label="Progresul solicitării"
            aria-valuemin={1}
            aria-valuemax={STEPS}
            aria-valuenow={Math.min(step + 1, STEPS)}
            aria-valuetext={status === 'success' ? 'Trimis' : `Pasul ${step + 1} din ${STEPS}`}
          >
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-forest"
              animate={{ width: `${progress * 100}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            >
              <span className="absolute inset-x-2.5 top-[3px] h-[3px] rounded-full bg-cream/30" />
              <span className="absolute top-1/2 -right-3 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-sun shadow-[0_2px_0_#c9a94f]">
                <img src={url("/renders/paw.webp")} alt="" width={480} height={480} className="h-5 w-5" />
              </span>
            </motion.div>
          </div>
          <span className="w-10 shrink-0 text-right text-sm font-semibold tabular-nums text-ink-soft" aria-hidden="true">
            {Math.min(step + 1, STEPS)}/{STEPS}
          </span>
        </div>

        {/* body */}
        <div className="grid gap-6 px-5 pt-7 pb-8 md:grid-cols-[13rem_1fr] md:gap-12 md:px-10 md:pt-12 md:pb-12 lg:grid-cols-[15rem_1fr] lg:gap-16">
          <div className="md:pt-2">
            <Companion species={form.species} mood={mood} message={message} messageKey={messageKey} />
          </div>

          <div className="min-w-0 md:min-h-[24rem]">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              {status === 'success' ? (
                <Success key="success" form={form} onReset={reset} headingRef={focusOnMount} />
              ) : (
                <motion.div
                  key={step}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ opacity: 0, x: d * 48 }),
                    center: { opacity: 1, x: 0 },
                    exit: (d: number) => ({ opacity: 0, x: d * -48 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 id="wizard-q" ref={focusOnMount} tabIndex={-1} className="t-h3 max-w-[22ch] text-forest-ink outline-none">
                    {steps[step].q}
                  </h3>
                  <p className="mt-2.5 text-ink-soft">{steps[step].hint}</p>

                  <motion.div
                    key={shake}
                    className="mt-8"
                    animate={shake ? { x: [0, -10, 9, -6, 4, 0] } : undefined}
                    transition={{ duration: 0.45 }}
                  >
                    {step === 0 && (
                      <ChoiceGrid
                        label={steps[0].q}
                        choices={speciesChoices}
                        value={form.species}
                        onPick={(v) => pick('species', v)}
                        errorId={visibleErrors.species ? 'bar-msg' : undefined}
                      />
                    )}
                    {step === 1 && (
                      <ChoiceGrid
                        label={steps[1].q}
                        size="md"
                        choices={reasonChoices}
                        value={form.reason}
                        onPick={(v) => {
                          setUrgentOk(false)
                          pick('reason', v)
                        }}
                        errorId={visibleErrors.reason ? 'bar-msg' : undefined}
                      />
                    )}
                    {step === 2 && (
                      <div className="grid gap-6 lg:grid-cols-2">
                        <Field
                          id="petName"
                          label="Numele animalului"
                          placeholder="ex. Rex, Mița"
                          autoComplete="off"
                          value={form.petName}
                          maxLength={40}
                          onChange={(e) => set('petName', e.target.value)}
                          error={visibleErrors.petName}
                        />
                        <Field
                          id="ownerName"
                          label="Numele tău"
                          placeholder="Prenume și nume"
                          autoComplete="name"
                          value={form.ownerName}
                          maxLength={80}
                          onChange={(e) => set('ownerName', e.target.value)}
                          error={visibleErrors.ownerName}
                        />
                      </div>
                    )}
                    {step === 3 && (
                      <div className="grid gap-6 lg:grid-cols-2">
                        <Field
                          id="phone"
                          type="tel"
                          inputMode="tel"
                          label="Număr de telefon"
                          placeholder="07xx xxx xxx"
                          autoComplete="tel"
                          value={form.phone}
                          maxLength={20}
                          onChange={(e) => set('phone', e.target.value)}
                          error={visibleErrors.phone}
                          hint="Te sunăm de pe numărul clinicii."
                        />
                        <Field
                          id="email"
                          type="email"
                          inputMode="email"
                          label="E-mail"
                          optional
                          placeholder="nume@exemplu.ro"
                          autoComplete="email"
                          value={form.email}
                          maxLength={120}
                          onChange={(e) => set('email', e.target.value)}
                          error={visibleErrors.email}
                        />
                      </div>
                    )}
                    {step === 4 && (
                      <div className="flex flex-col gap-8">
                        <DayPicker
                          value={form.date}
                          onChange={(v) => set('date', v)}
                          error={visibleErrors.date}
                          showOther={showOtherDay}
                          setShowOther={setShowOtherDay}
                        />
                        <IntervalPicker
                          value={form.interval}
                          onChange={(v) => set('interval', v)}
                          labels={intervalLabel}
                          error={visibleErrors.interval}
                        />
                      </div>
                    )}
                    {step === 5 && (
                      <Summary
                        form={form}
                        onEdit={edit}
                        consentError={visibleErrors.consent}
                        onConsent={(v) => set('consent', v)}
                        status={status}
                        fail={fail}
                      />
                    )}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* feedback bar */}
        {status !== 'success' && (
          <FeedbackBar
            step={step}
            status={status}
            stepValid={stepValid}
            showErrors={showErrors}
            firstError={Object.values(visibleErrors)[0]}
            urgent={urgentBlock}
            onUrgentContinue={() => setUrgentOk(true)}
            onRetry={submit}
          />
        )}
      </form>
    </div>
  )
}

/* ─── bottom bar ──────────────────────────────────────────────────────────── */
function FeedbackBar({
  step,
  status,
  stepValid,
  showErrors,
  firstError,
  urgent,
  onUrgentContinue,
  onRetry,
}: {
  step: number
  status: Status
  stepValid: boolean
  showErrors: boolean
  firstError?: string
  urgent: boolean
  onUrgentContinue: () => void
  onRetry: () => void
}) {
  const last = step === STEPS - 1
  const tone = urgent || status === 'error' ? 'bg-peach/55' : showErrors && !stepValid ? 'bg-peach/40' : stepValid ? 'bg-mint' : 'bg-cream'

  let title = ''
  let text = ''
  if (urgent) {
    title = 'E o urgență?'
    text = 'Nu aștepta răspunsul la formular — sună-ne acum.'
  } else if (status === 'error') {
    title = 'Solicitarea nu a plecat.'
    text = 'Încearcă din nou sau sună-ne direct.'
  } else if (showErrors && firstError) {
    title = 'Hopa!'
    text = firstError
  } else if (stepValid && step < STEPS - 1) {
    title = 'Minunat!'
    text = step < 2 ? 'Mergem mai departe…' : 'Poți continua.'
  } else if (step < 2) {
    text = 'Alege o variantă.'
  }

  return (
    <motion.div
      layout
      className={`flex flex-col gap-4 border-t border-ink/8 px-5 py-5 transition-colors duration-300 sm:flex-row sm:items-center sm:justify-between md:px-10 md:py-6 ${tone}`}
    >
      <div id="bar-msg" role={showErrors || urgent || status === 'error' ? 'alert' : undefined} aria-live="polite" className="min-h-[1.5rem]">
        {title && <p className="t-accent text-xl text-forest-ink">{title}</p>}
        {text && (
          <p className={`text-[0.95rem] ${showErrors && firstError && !urgent ? 'font-medium text-alert' : 'text-ink-soft'}`}>
            {text}
            {text === 'Alege o variantă.' && <span className="hidden md:inline"> Poți folosi și tastele numerice.</span>}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
        {urgent ? (
          <>
            <button type="button" onClick={onUrgentContinue} className="order-2 px-3 py-2 text-sm font-semibold text-forest underline underline-offset-4 sm:order-1">
              Continuă oricum cu formularul
            </button>
            <a href={clinic.phone.href} className="btn btn-primary order-1 sm:order-2">
              Sună acum · {clinic.phone.display}
            </a>
          </>
        ) : status === 'error' ? (
          <>
            <a href={clinic.phone.href} className="btn btn-ghost order-2 sm:order-1">
              Sună-ne
            </a>
            <button type="button" onClick={onRetry} autoFocus className="btn btn-primary order-1 sm:order-2">
              Încearcă din nou
            </button>
          </>
        ) : (
          <button type="submit" disabled={status === 'sending'} className="btn btn-primary min-w-[12rem]">
            {status === 'sending' ? (
              <>
                Se trimite
                <span className="flex gap-1" aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-cream"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }}
                    />
                  ))}
                </span>
              </>
            ) : last ? (
              'Trimite solicitarea'
            ) : (
              'Continuă'
            )}
          </button>
        )}
      </div>
    </motion.div>
  )
}

/* ─── summary "ticket" ───────────────────────────────────────────────────── */
function Summary({
  form,
  onEdit,
  consentError,
  onConsent,
  status,
  fail,
}: {
  form: AppointmentForm
  onEdit: (step: number) => void
  consentError?: string
  onConsent: (v: boolean) => void
  status: Status
  fail?: FailReason
}) {
  const img = form.species === 'cat' ? 'cat-happy' : form.species === 'other' ? 'rabbit-happy' : 'dog-happy'
  const rows: { label: string; value: string; step: number }[] = [
    { label: 'Motivul', value: form.reason ? reasonLabel[form.reason] : '—', step: 1 },
    { label: 'Proprietar', value: form.ownerName.trim(), step: 2 },
    { label: 'Telefon', value: form.phone.trim(), step: 3 },
    { label: 'E-mail', value: form.email.trim() || 'nu ai completat', step: 3 },
    {
      label: 'Preferință',
      value: `${formatDateRo(form.date)}${form.interval ? ` · ${intervalLabel[form.interval].toLowerCase()}` : ''}`,
      step: 4,
    },
  ]
  return (
    <div className="flex flex-col gap-6">
      <div className="relative overflow-hidden rounded-[1.6rem] bg-cream">
        <div className="flex items-center gap-4 border-b-2 border-dashed border-ink/12 p-5">
          <img src={url(`/renders/${img}.webp`)} alt="" width={440} height={440} className="h-16 w-16 rounded-full bg-mint" />
          <div className="min-w-0 flex-1">
            <p className="t-eyebrow text-ink-soft">Pacient</p>
            <p className="t-h4 truncate text-forest-ink">
              {form.petName.trim()}
              <span className="font-sans text-base font-normal text-ink-soft"> · {form.species ? speciesLabel[form.species].toLowerCase() : ''}</span>
            </p>
          </div>
          <button type="button" onClick={() => onEdit(form.petName ? 2 : 0)} className="text-sm font-semibold text-forest underline underline-offset-4">
            Modifică
          </button>
        </div>
        {/* ticket notches */}
        <span aria-hidden="true" className="absolute top-[5.6rem] -left-3 h-6 w-6 rounded-full bg-paper" />
        <span aria-hidden="true" className="absolute top-[5.6rem] -right-3 h-6 w-6 rounded-full bg-paper" />
        <dl className="grid gap-x-6 p-5 sm:grid-cols-2">
          {rows.map((r) => (
            <div key={r.label} className="flex items-start justify-between gap-3 border-b border-ink/8 py-3 last:border-0 sm:[&:nth-last-child(2)]:border-0">
              <div className="min-w-0">
                <dt className="text-[0.8rem] font-semibold uppercase tracking-wider text-ink-soft/80">{r.label}</dt>
                <dd className="mt-0.5 break-words font-medium text-forest-ink first-letter:uppercase">{r.value}</dd>
              </div>
              <button
                type="button"
                onClick={() => onEdit(r.step)}
                className="shrink-0 text-sm font-semibold text-forest underline underline-offset-4"
                aria-label={`Modifică ${r.label.toLowerCase()}`}
              >
                Modifică
              </button>
            </div>
          ))}
        </dl>
      </div>

      <label className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border-2 p-4 transition-colors ${consentError ? 'border-alert/60' : 'border-transparent bg-cream/60'}`}>
        <span className="relative mt-0.5 grid h-7 w-7 shrink-0 place-items-center">
          <input
            type="checkbox"
            checked={form.consent}
            onChange={(e) => onConsent(e.target.checked)}
            aria-invalid={!!consentError}
            aria-describedby={consentError ? 'bar-msg' : undefined}
            className="peer absolute inset-0 cursor-pointer appearance-none rounded-lg border-2 border-b-4 border-ink/25 bg-paper checked:border-forest checked:bg-forest focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-forest"
          />
          {form.consent && (
            <svg viewBox="0 0 24 24" className="pointer-events-none relative h-4 w-4" fill="none" aria-hidden="true">
              <motion.path
                d="M5 12.5l4.2 4.2L19 7"
                stroke="var(--color-cream)"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.3 }}
              />
            </svg>
          )}
        </span>
        <span className="text-[0.95rem] leading-snug text-ink-soft">
          Sunt de acord ca datele de mai sus să fie folosite doar pentru a fi contactat(ă) în legătură cu această solicitare.{' '}
          <button type="button" onClick={openPrivacy} className="font-semibold text-forest underline underline-offset-4">
            Politica de confidențialitate
          </button>
        </span>
      </label>

      <p className="flex gap-3 text-[0.92rem] leading-snug text-ink-soft">
        <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sun" />
        Aceasta este o solicitare, nu o programare confirmată. Te contactăm noi pentru a stabili ora exactă, în funcție de disponibilitate.
      </p>

      {status === 'error' && (
        <div role="alert" className="rounded-2xl bg-peach/40 p-5 text-forest-ink">
          {fail === 'not-configured' ? (
            <>
              <p className="font-semibold">Formularul online nu este încă activ.</p>
              <p className="mt-1 text-[0.95rem]">
                Datele tale nu au fost trimise. Te rugăm să ne suni pentru programare la{' '}
                <a href={clinic.phone.href} className="font-semibold underline underline-offset-4">
                  {clinic.phone.display}
                </a>
                .
              </p>
              {import.meta.env.DEV && !appointmentEndpoint && (
                <p className="mt-2 font-mono text-xs opacity-70">
                  [dev] Setează VITE_APPOINTMENT_ENDPOINT în .env.local — vezi README.
                </p>
              )}
            </>
          ) : (
            <>
              <p className="font-semibold">
                {fail === 'timeout' ? 'Conexiunea a durat prea mult.' : fail === 'network' ? 'Se pare că nu există conexiune la internet.' : 'A apărut o problemă de partea noastră.'}
              </p>
              <p className="mt-1 text-[0.95rem]">
                Datele tale sunt încă aici — poți încerca din nou sau ne poți suna la{' '}
                <a href={clinic.phone.href} className="font-semibold underline underline-offset-4">
                  {clinic.phone.display}
                </a>
                .
              </p>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/* ─── success ────────────────────────────────────────────────────────────── */
const confettiColors = ['#F4D98A', '#F2BDA7', '#B8CBB2', '#244A3C', '#E2876C', '#DCE9DB']

function Success({
  form,
  onReset,
  headingRef,
}: {
  form: AppointmentForm
  onReset: () => void
  headingRef: (el: HTMLHeadingElement | null) => void
}) {
  const reduce = useReducedMotion()
  const bits = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        x: Math.cos((i / 22) * Math.PI * 2) * (120 + Math.random() * 160),
        y: Math.sin((i / 22) * Math.PI * 2) * (80 + Math.random() * 120) - 40,
        r: Math.random() * 360,
        s: 0.6 + Math.random() * 0.9,
        c: confettiColors[i % confettiColors.length],
        round: i % 3 !== 0,
      })),
    [],
  )
  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {!reduce && (
        <div aria-hidden="true" className="pointer-events-none absolute top-16 left-1/3">
          {bits.map((b, i) => (
            <motion.span
              key={i}
              className={`absolute h-3 w-3 ${b.round ? 'rounded-full' : 'rounded-[3px]'}`}
              style={{ backgroundColor: b.c }}
              initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
              animate={{ x: b.x, y: [0, b.y, b.y + 160], scale: b.s, rotate: b.r, opacity: [1, 1, 0] }}
              transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1], times: [0, 0.45, 1] }}
            />
          ))}
        </div>
      )}
      <p className="t-eyebrow text-forest">Solicitare trimisă</p>
      <h3 id="wizard-q" ref={headingRef} tabIndex={-1} className="t-h2 mt-4 max-w-[14ch] text-forest-ink outline-none">
        Abia așteptăm să vă <span className="t-accent text-forest">cunoaștem!</span>
      </h3>
      <p className="t-lead mt-6 max-w-xl text-ink-soft">
        Am primit solicitarea pentru <strong className="font-semibold text-forest-ink">{form.petName.trim()}</strong>. Te
        contactăm la <strong className="font-semibold whitespace-nowrap text-forest-ink">{form.phone.trim()}</strong> ca să
        confirmăm împreună ziua și ora, în funcție de disponibilitate.
      </p>
      <p className="mt-4 flex max-w-xl gap-3 text-[0.95rem] text-ink-soft">
        <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sun" />
        Programarea devine fermă doar după confirmarea noastră. Dacă între timp situația devine urgentă, sună-ne direct la{' '}
        {clinic.phone.display}.
      </p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <a href={clinic.phone.href} className="btn btn-primary">
          Sună-ne · {clinic.phone.display}
        </a>
        <button type="button" onClick={onReset} className="btn btn-ghost">
          Trimite altă solicitare
        </button>
      </div>
    </motion.div>
  )
}
