/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CONȚINUTUL SITE-ULUI — un singur loc pentru toate textele și datele clinicii.
 * ─────────────────────────────────────────────────────────────────────────────
 *  Tot ce apare pe site se editează de aici. Elementele marcate cu `TODO`
 *  trebuie confirmate de clinică înainte de lansare (ex.: programul de lucru).
 *  Nu adăugați informații neconfirmate (ani de experiență, prețuri, personal,
 *  echipamente, disponibilitate non-stop etc.).
 */

import { url } from '../lib/url'

export const clinic = {
  /** Numele oficial, ca pe pagina de Facebook a cabinetului. */
  name: 'Cabinet Veterinar Dr. Afrem Ana-Maria',
  shortName: 'Afrem',
  doctor: 'Dr. Afrem Ana-Maria',
  address: {
    street: 'Strada Ecaterina Teodoroiu 57',
    locality: 'Craiova',
    country: 'România',
    countryCode: 'RO',
    full: 'Strada Ecaterina Teodoroiu 57, Craiova, România',
  },
  phone: {
    display: '0771 762 389',
    href: 'tel:+40771762389',
    e164: '+40771762389',
  },
  facebookUrl: 'https://www.facebook.com/p/Cabinet-Veterinar-Dr-Afrem-Ana-Maria-100067390796602/',
  /** TODO: linkul „Scrie o recenzie” din Google Business Profile, dacă există. */
  googleReviewUrl: null as string | null,
  /** Profilul Google (căutare după nume) — unde se citesc toate recenziile. */
  googleProfileUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Cabinet Veterinar Dr. Afrem Ana-Maria, Craiova'),
  /** Link „Deschide în Google Maps” (fără cheie API). */
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Strada Ecaterina Teodoroiu 57, Craiova, România'),
  /** Link „Indicații de orientare”. */
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=' +
    encodeURIComponent('Strada Ecaterina Teodoroiu 57, Craiova, România'),
  /** Hartă încorporată — se încarcă doar la cererea vizitatorului (confidențialitate + performanță). */
  mapsEmbedUrl:
    'https://www.google.com/maps?q=' +
    encodeURIComponent('Strada Ecaterina Teodoroiu 57, Craiova, România') +
    '&z=16&output=embed',
} as const

/* ─── Program de lucru ──────────────────────────────────────────────────────── */

export type DayHours =
  | { kind: 'open'; open: string; close: string }
  | { kind: 'closed' }
  | { kind: 'tbd' } // de confirmat

export interface OpeningDay {
  day: string
  short: string
  hours: DayHours
}

/**
 * TODO ÎNAINTE DE LANSARE: completați programul real și setați `confirmed: true`.
 * Exemplu: { kind: 'open', open: '09:00', close: '18:00' } sau { kind: 'closed' }.
 * Cât timp `confirmed` este `false`, site-ul afișează clar mențiunea „de confirmat”
 * și îndeamnă vizitatorii să sune înainte.
 */
export const openingHours: { confirmed: boolean; note: string; days: OpeningDay[] } = {
  confirmed: false,
  note: 'Programul de lucru va fi publicat în curând. Până atunci, te rugăm să ne suni înainte să vii.',
  days: [
    { day: 'Luni', short: 'Lun', hours: { kind: 'tbd' } },
    { day: 'Marți', short: 'Mar', hours: { kind: 'tbd' } },
    { day: 'Miercuri', short: 'Mie', hours: { kind: 'tbd' } },
    { day: 'Joi', short: 'Joi', hours: { kind: 'tbd' } },
    { day: 'Vineri', short: 'Vin', hours: { kind: 'tbd' } },
    { day: 'Sâmbătă', short: 'Sâm', hours: { kind: 'tbd' } },
    { day: 'Duminică', short: 'Dum', hours: { kind: 'tbd' } },
  ],
}

/* ─── Navigație ─────────────────────────────────────────────────────────────── */

/** Linkurile `/#…` duc la secțiuni de pe prima pagină; celelalte sunt pagini separate. */
export const navLinks = [
  { label: 'Acasă', href: url('/#acasa') },
  { label: 'Servicii', href: url('/#servicii') },
  { label: 'Despre noi', href: url('/#despre') },
  { label: 'Medicul', href: url('/medic/') },
  { label: 'Cabinetul', href: url('/cabinet/') },
  { label: 'Program', href: url('/#program') },
  { label: 'Contact', href: url('/#contact') },
] as const

/* ─── Hero ──────────────────────────────────────────────────────────────────── */

export const hero = {
  // Cuvântul din `highlight` este scos în evidență tipografic.
  headline: 'Grijă cu suflet, pentru cei care nu pot vorbi.',
  highlight: 'suflet,',
  text: 'La Cabinetul Veterinar Afrem, sănătatea și bucuria animalului tău sunt întotdeauna pe primul loc.',
  primaryCta: 'Programează o vizită',
  secondaryCta: 'Descoperă serviciile',
}

/* ─── Servicii ──────────────────────────────────────────────────────────────── */

export type Tone = 'mint' | 'peach' | 'sun' | 'sage' | 'cream' | 'forest'

export interface Service {
  id: string
  title: string
  kicker: string
  description: string
  image: string
  imageAlt: string
  tone: Tone
  urgent?: boolean
}

export const servicesIntro = {
  eyebrow: 'Servicii',
  title: 'Tot ce au nevoie, într-un singur loc.',
  text: 'De la consultații de rutină până la intervenții complexe, suntem aici pentru fiecare etapă din viața companionului tău.',
}

export const services: Service[] = [
  {
    id: 'consultatii',
    title: 'Consultații veterinare',
    kicker: 'Începem prin a-l cunoaște',
    description:
      'Un control atent, întrebări puse fără grabă și răspunsuri pe înțelesul tău. Fie că e o vizită de rutină, fie că ceva te îngrijorează, pornim mereu de la el.',
    image: url('/renders/stethoscope.webp'),
    imageAlt: 'Stetoscop modelat 3D, în tonuri de verde și galben',
    tone: 'mint',
  },
  {
    id: 'urgente',
    title: 'Urgențe veterinare',
    kicker: 'Sună-ne direct',
    description:
      'Când ceva nu e în regulă, fiecare minut contează. Nu aștepta un răspuns pe e-mail sau prin formular — sună-ne, ca să știm că veniți și să vă putem îndruma.',
    image: url('/renders/siren.webp'),
    imageAlt: 'Girofar 3D în ton de piersică',
    tone: 'peach',
    urgent: true,
  },
  {
    id: 'chirurgie',
    title: 'Chirurgie',
    kicker: 'Explicat pas cu pas',
    description:
      'Când e nevoie de o intervenție, îți spunem clar ce urmează, de ce e necesară și cum îl ajuți să se refacă liniștit acasă.',
    image: url('/renders/bandage.webp'),
    imageAlt: 'Plasture 3D, moale și rotunjit',
    tone: 'sun',
  },
  {
    id: 'detartraj',
    title: 'Detartraj și igienă dentară',
    kicker: 'Un zâmbet sănătos',
    description:
      'Dinții curați înseamnă mai mult decât o respirație proaspătă. Avem grijă de dințișorii lui, ca să mănânce și să se joace fără disconfort.',
    image: url('/renders/tooth.webp'),
    imageAlt: 'Dinte 3D strălucitor',
    tone: 'sage',
  },
  {
    id: 'vaccinari',
    title: 'Vaccinări',
    kicker: 'Protecție la timp',
    description:
      'Vaccinuri potrivite vârstei și stilului lui de viață. Îți explicăm ce și când urmează, ca să nu-ți scape niciun rapel.',
    image: url('/renders/syringe.webp'),
    imageAlt: 'Seringă 3D în culori pastelate',
    tone: 'cream',
  },
  {
    id: 'preventie',
    title: 'Prevenție și controale periodice',
    kicker: 'Liniște pe termen lung',
    description:
      'Cele mai bune vizite sunt cele în care totul e bine. Controalele regulate ne ajută să observăm din timp orice schimbare.',
    image: url('/renders/calendar.webp'),
    imageAlt: 'Calendar 3D cu o bifă verde',
    tone: 'mint',
  },
]

/* ─── Despre ────────────────────────────────────────────────────────────────── */

export const about = {
  eyebrow: 'Despre noi',
  title: 'Pentru ei, fiecare vizită contează.',
  quote: 'Ei nu ne pot spune unde îi doare. Așa că învățăm să ascultăm altfel.',
  paragraphs: [
    'Animalele nu ne spun ce simt — ne arată. Printr-o privire, un pas mai lent, un apetit schimbat. De aceea fiecare consultație începe cu răbdare: îl lăsăm să se acomodeze, te ascultăm pe tine și observăm atent tot ce nu se vede din prima.',
    'Pentru noi, grija veterinară responsabilă înseamnă să tratăm atunci când e nevoie, dar și să prevenim, să explicăm și să fim alături de tine la fiecare etapă — de la primul vaccin până la anii lui de înțelepciune.',
  ],
  notes: [
    { title: 'Răbdare', text: 'Timp să se acomodeze, fără grabă.' },
    { title: 'Claritate', text: 'Îți explicăm tot, pe înțelesul tău.' },
    { title: 'Continuitate', text: 'Alături de el, de la pui la senior.' },
  ],
  annotation: 'privirea care spune tot',
}

/* ─── De ce noi ─────────────────────────────────────────────────────────────── */

export const why = {
  eyebrow: 'Abordarea noastră',
  title: 'Pentru că ei merită toată grija.',
  items: [
    {
      title: 'Atenție pentru fiecare animal',
      text: 'Niciun pacient nu e „încă unul”. Îi acordăm timpul de care are nevoie ca să se simtă în siguranță.',
      image: url('/renders/heart.webp'),
      tone: 'peach' as Tone,
    },
    {
      title: 'Prevenție, nu doar tratament',
      text: 'Preferăm să prevenim decât să tratăm. Te ajutăm să construiești o rutină de îngrijire care îl ține sănătos.',
      image: url('/renders/sprout.webp'),
      tone: 'mint' as Tone,
    },
    {
      title: 'Comunicare clară',
      text: 'Îți explicăm ce facem și de ce, fără termeni complicați. Întrebările tale sunt mereu binevenite.',
      image: url('/renders/bubble.webp'),
      tone: 'sun' as Tone,
    },
    {
      title: 'Un loc prietenos',
      text: 'Ne dorim ca fiecare vizită să fie cât mai liniștită — pentru el, dar și pentru tine.',
      image: url('/renders/ball.webp'),
      tone: 'sage' as Tone,
    },
  ],
}

/* ─── Contact & program ─────────────────────────────────────────────────────── */

export const visit = {
  eyebrow: 'Program & locație',
  title: 'Te așteptăm în Craiova.',
  text: 'Ne găsești ușor, iar dacă ai nevoie de indicații, suntem la un telefon distanță.',
}

/* ─── Final CTA ─────────────────────────────────────────────────────────────── */

export const finalCta = {
  title: 'Un strop de grijă poate face o lume de diferență.',
  text: 'Programează o vizită și hai să avem grijă împreună de cel mai bun prieten al tău.',
  cta: 'Programează o vizită',
}

/* ─── Urgențe — mesaj folosit în mai multe locuri ──────────────────────────── */

export const urgentNote = {
  short: 'E o urgență?',
  text: 'Nu completa formularul — sună-ne direct.',
}

/* ─── Pagina „Medicul” ─────────────────────────────────────────────────────
 *  TODO: tot ce are valoarea `null` se completează DOAR cu informații
 *  confirmate de Dr. Afrem. Până atunci, site-ul afișează „în curând”.
 */

export interface Fact {
  label: string
  value: string | null
}
export interface QA {
  q: string
  a: string | null
}

export const doctor = {
  name: 'Dr. Afrem Ana-Maria',
  role: 'Medic veterinar',
  /** ex. '/photos/dr-afrem.webp' — fotografie portret, ideal 4:5 */
  photo: url('/photos/dr-afrem.webp') as string | null,
  eyebrow: 'Medicul nostru',
  title: 'Faceți cunoștință cu Dr. Afrem Ana-Maria.',
  intro:
    'Ea este medicul veterinar care vă va întâmpina la cabinetul din Strada Ecaterina Teodoroiu. Aici o să puteți afla mai multe despre drumul ei în medicina veterinară și despre felul în care are grijă de pacienții ei.',
  /** Povestea, în cuvintele medicului. `null` = încă nu e scrisă. */
  story: null as string | null,
  facts: [
    { label: 'Formare', value: null },
    { label: 'Experiență', value: null },
    { label: 'Domenii de interes', value: null },
    { label: 'Acasă o așteaptă', value: null },
  ] as Fact[],
  visit: {
    eyebrow: 'Cum decurge o vizită',
    title: 'Fără grabă, pas cu pas.',
    steps: [
      { title: 'Ne povestești', text: 'Ce ai observat, de când și ce te îngrijorează. Orice detaliu ne ajută.' },
      { title: 'Îl cunoaștem', text: 'Îi lăsăm timp să se acomodeze, apoi urmează consultul, cu blândețe.' },
      { title: 'Stabilim împreună', text: 'Îți explicăm pe înțeles ce am găsit și care sunt pașii următori.' },
      { title: 'Rămânem aproape', text: 'Dacă apar întrebări după vizită, ne poți suna oricând în program.' },
    ],
  },
  qa: [
    { q: 'De ce ați ales medicina veterinară?', a: null },
    { q: 'Ce le recomandați stăpânilor la prima vizită?', a: null },
    { q: 'Cum îi liniștiți pe pacienții mai emotivi?', a: null },
    { q: 'Ce sfat ați da oricărui stăpân de cățel sau pisică?', a: null },
  ] as QA[],
}

/* ─── Pagina „Cabinetul” — galerie ─────────────────────────────────────────
 *  TODO: adăugați fotografii în public/photos/ și completați `src`.
 *  Fără `src`, locul afișează o ilustrație și mențiunea „fotografie în curând”.
 */

export interface GalleryItem {
  src: string | null
  alt: string
  caption: string
  /** ilustrația 3D afișată până la sosirea fotografiei */
  placeholder: string
  tone: Tone
}

export const cabinetPage = {
  eyebrow: 'Cabinetul',
  title: 'Un loc în care să vă simțiți bineveniți.',
  text: 'Câteva imagini din cabinet, ca să știți la ce să vă așteptați încă dinainte de prima vizită.',
}

export const gallery: GalleryItem[] = [
  { src: null, alt: 'Intrarea în cabinet', caption: 'Intrarea', placeholder: 'paw', tone: 'sage' },
  { src: null, alt: 'Sala de consultații', caption: 'Sala de consultații', placeholder: 'stethoscope', tone: 'mint' },
  { src: null, alt: 'Sala de așteptare', caption: 'Sala de așteptare', placeholder: 'ball', tone: 'sun' },
  { src: null, alt: 'Pacienți fericiți', caption: 'Pacienții noștri', placeholder: 'heart', tone: 'peach' },
  { src: null, alt: 'Detalii din cabinet', caption: 'Detalii', placeholder: 'calendar', tone: 'cream' },
  { src: null, alt: 'Echipa la lucru', caption: 'La lucru', placeholder: 'bandage', tone: 'mint' },
]

/* ─── Recenzii ──────────────────────────────────────────────────────────────
 *  TODO: adăugați DOAR recenzii reale (Google / Facebook), cu acordul
 *  autorilor sau așa cum sunt publicate. Nu inventați recenzii.
 */

export interface Review {
  author: string
  text: string
  source: 'Google' | 'Facebook'
  /** 1–5, dacă platforma oferă o notă */
  rating?: number
  date?: string
  pet?: string
}

export const reviews: { eyebrow: string; title: string; text: string; items: Review[] } = {
  eyebrow: 'Recenzii',
  title: 'Ce spun cei care ne-au trecut pragul.',
  text: 'Părerea voastră contează enorm — pentru noi și pentru alți stăpâni care caută un medic veterinar.',
  /**
   * Recenzii publice de pe Google (preluate în decembrie 2026), citate exact.
   * Textele lungi sunt scurtate cu „…”, ca pe Google. Afișăm doar prenumele
   * și inițiala autorului.
   */
  items: [
    {
      author: 'Ștefan T.',
      source: 'Google',
      rating: 5,
      text: 'Un medic veterinar de excepție, un om deosebit, cu multă empatie, răbdare și dragoste pentru animale! …',
    },
    {
      author: 'Ramona T.',
      source: 'Google',
      rating: 5,
      text: 'Recomand clinica și în special pe doamna Dr. În urma consultației, schemei de tratament și sub supravegherea dânsei cățelul meu s-a recuperat rapid și complet.',
    },
    {
      author: 'Dyana E.',
      source: 'Google',
      rating: 5,
      pet: 'Leila',
      text: 'Recomand din tot sufletul! Ne-a primit cu brațele deschise noaptea pentru a o ajuta pe Leila sa fie bine ! Un medic veterinar extraordinar, un om cu mult …',
    },
    {
      author: 'Next Level Customer Care',
      source: 'Google',
      rating: 5,
      text: 'Mă bucur că am cunoscut-o pe doamna doctor Ana Maria Afrem. Este o persoană caldă, răbdătoare și se vede că iubește cu adevărat animalele. Apreciez foarte mult …',
    },
    {
      author: 'Andreea G.',
      source: 'Google',
      rating: 5,
      text: 'Recomand cu mare drag și încredere această clinică veterinară! Am fost cu cățelușa mea pentru detartraj și am fost foarte mulțumită de cum a decurs totul. …',
    },
  ],
}
