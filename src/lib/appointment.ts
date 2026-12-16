/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PUNCT DE INTEGRARE — trimiterea solicitărilor de programare
 * ─────────────────────────────────────────────────────────────────────────────
 *  Formularul trimite un POST JSON către `VITE_APPOINTMENT_ENDPOINT`.
 *  Funcționează cu orice serviciu care acceptă JSON (ex.: Formspree, Basin,
 *  un endpoint propriu / funcție serverless care trimite e-mail sau SMS).
 *
 *  Dacă variabila NU este setată, formularul NU simulează trimiterea:
 *  afișează un mesaj clar și numărul de telefon al clinicii.
 *
 *  Nu se salvează nimic în browser (fără localStorage / cookies).
 *  Vezi README.md → „Formular de programare”.
 */

export type Species = 'dog' | 'cat' | 'other'
export type Reason = 'consult' | 'vaccine' | 'dental' | 'surgery' | 'emergency' | 'other'
export type Interval = 'morning' | 'midday' | 'afternoon' | 'any'

export interface AppointmentForm {
  species?: Species
  reason?: Reason
  petName: string
  ownerName: string
  phone: string
  email: string
  date: string // YYYY-MM-DD
  interval?: Interval
  consent: boolean
  /** Honeypot — invisible to people, bots tend to fill it. */
  company: string
}

export const emptyForm: AppointmentForm = {
  petName: '',
  ownerName: '',
  phone: '',
  email: '',
  date: '',
  consent: false,
  company: '',
}

export const speciesLabel: Record<Species, string> = { dog: 'Cățel', cat: 'Pisică', other: 'Alt animal' }
export const reasonLabel: Record<Reason, string> = {
  consult: 'Consultație',
  vaccine: 'Vaccinare',
  dental: 'Detartraj',
  surgery: 'Chirurgie',
  emergency: 'Urgență',
  other: 'Alt motiv',
}
export const intervalLabel: Record<Interval, string> = {
  morning: 'Dimineața',
  midday: 'La prânz',
  afternoon: 'După-amiaza',
  any: 'Oricând',
}

/* ─── validation ─────────────────────────────────────────────────────────── */

export const normalizePhone = (v: string) => v.replace(/[\s.\-()]/g, '')

/** Romanian numbers: 07xx xxx xxx, 02x/03x landlines, optional +40 / 0040 prefix. */
export function isValidPhone(v: string) {
  const n = normalizePhone(v).replace(/^(\+40|0040)/, '0')
  return /^0[237]\d{8}$/.test(n)
}

export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export function todayISO() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

export function maxDateISO() {
  const d = new Date()
  d.setMonth(d.getMonth() + 3)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

export type Errors = Partial<Record<keyof AppointmentForm, string>>

export function validateStep(step: number, f: AppointmentForm): Errors {
  const e: Errors = {}
  if (step === 0 && !f.species) e.species = 'Alege pe cine aduci la vizită.'
  if (step === 1 && !f.reason) e.reason = 'Alege motivul vizitei — oricare se potrivește cel mai bine.'
  if (step === 2) {
    if (f.petName.trim().length < 2) e.petName = 'Scrie numele micuțului pacient (minim 2 litere).'
    if (f.ownerName.trim().length < 3) e.ownerName = 'Scrie numele tău, ca să știm cum să ne adresăm.'
  }
  if (step === 3) {
    if (!f.phone.trim()) e.phone = 'Avem nevoie de un număr de telefon ca să confirmăm programarea.'
    else if (!isValidPhone(f.phone)) e.phone = 'Numărul nu pare corect. Exemplu: 0771 762 389.'
    if (f.email.trim() && !isValidEmail(f.email)) e.email = 'Adresa de e-mail nu pare corectă — sau o poți lăsa goală.'
  }
  if (step === 4) {
    if (!f.date) e.date = 'Alege ziua care ți-ar conveni.'
    else if (f.date < todayISO()) e.date = 'Alege o zi de azi încolo.'
    else if (f.date > maxDateISO()) e.date = 'Alege o zi în următoarele 3 luni.'
    if (!f.interval) e.interval = 'Alege intervalul preferat.'
  }
  if (step === 5 && !f.consent) e.consent = 'Bifează acordul ca să putem folosi datele pentru a te contacta.'
  return e
}

/* ─── submission ─────────────────────────────────────────────────────────── */

export type SubmitResult =
  | { ok: true }
  | { ok: false; reason: 'not-configured' | 'network' | 'server' | 'timeout' }

export const appointmentEndpoint = (import.meta.env.VITE_APPOINTMENT_ENDPOINT as string | undefined)?.trim() || ''

export function formatDateRo(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('ro-RO', opts).format(new Date(y, m - 1, d))
}

export async function submitAppointmentRequest(f: AppointmentForm): Promise<SubmitResult> {
  // A filled honeypot means a bot: drop it quietly, nothing is sent.
  if (f.company) return { ok: true }
  if (!appointmentEndpoint) return { ok: false, reason: 'not-configured' }

  const payload = {
    type: 'cerere_programare',
    trimisLa: new Date().toISOString(),
    animal: { specie: f.species && speciesLabel[f.species], nume: f.petName.trim() },
    motiv: f.reason && reasonLabel[f.reason],
    proprietar: {
      nume: f.ownerName.trim(),
      telefon: normalizePhone(f.phone),
      email: f.email.trim() || null,
    },
    preferinta: {
      data: f.date,
      dataText: formatDateRo(f.date),
      interval: f.interval && intervalLabel[f.interval],
    },
    acordDate: f.consent,
    // Convenient for e-mail based services such as Formspree:
    _subject: `Cerere programare: ${f.petName.trim()} (${f.reason ? reasonLabel[f.reason] : ''})`,
  }

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 15000)
  try {
    const res = await fetch(appointmentEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    })
    return res.ok ? { ok: true } : { ok: false, reason: 'server' }
  } catch (err) {
    return { ok: false, reason: (err as Error).name === 'AbortError' ? 'timeout' : 'network' }
  } finally {
    clearTimeout(timer)
  }
}
