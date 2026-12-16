# Cabinet Veterinar Afrem — website

Single-page website for Cabinet Veterinar Afrem (Craiova). Built with React 19, TypeScript, Tailwind CSS v4, Motion and React Three Fiber.

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check + production build → dist/
npm run preview      # serve the production build locally
```

The output in `dist/` is fully static and can be hosted anywhere (Netlify, Vercel, Cloudflare Pages, any web server).

---

## Before launch: checklist

| What | Where | Status |
|---|---|---|
| **Opening hours.** Fill in the real schedule and set `confirmed: true`. | `src/content/site.ts` → `openingHours` | ❗ not set; the site shows "de confirmat" |
| **Form endpoint.** Connect appointment requests to email/SMS (see below). | `.env` → `VITE_APPOINTMENT_ENDPOINT` | ❗ not set; the form says it is not active and shows the phone number |
| **Final domain.** Used for canonical, Open Graph and structured data. | `.env` → `VITE_SITE_URL` | ❗ placeholder `https://www.example.ro` |
| **Privacy policy.** The text is a placeholder and needs legal review (data controller, retention period, legal basis). | `src/components/layout/PrivacyDialog.tsx` | ❗ marked "Text orientativ" on the page |
| Confirm the service descriptions with the clinic. | `src/content/site.ts` → `services` | review |
| Opening hours in JSON-LD (`openingHoursSpecification`), once confirmed. | `index.html` | optional |
| **Doctor page.** Photo, story, facts and Q&A answers, all confirmed by Dr. Afrem. | `src/content/site.ts` → `doctor` | ❗ empty; the page shows "în curând" |
| **Clinic photos.** Real photos in `public/photos/`, then fill `src` for each item. | `src/content/site.ts` → `gallery` | ❗ empty; 3D illustrations hold the place |
| **Reviews.** Only real, published reviews (Google/Facebook), never written by us. Add the Google "write a review" link if there is one. | `src/content/site.ts` → `reviews.items`, `clinic.googleReviewUrl` | ❗ empty; the page invites visitors to leave one |

Nothing on the site makes up information. There are no prices, staff, years of experience, testimonials, equipment or non-stop availability.

---

## Deploying the demo (GitHub Pages)

```bash
npm run deploy
```

This builds the site for `https://<owner>.github.io/<repo>/` (the repo is read from `origin`) and force-pushes `dist/` to the `gh-pages` branch. The demo is built with `noindex, nofollow` and the appointment form is inactive. For the real launch, build at the domain root (no `BASE_PATH`) with `VITE_ROBOTS=index, follow` and the real `VITE_SITE_URL`.

---

## Editing content

All copy and business data live in **`src/content/site.ts`**: phone, address, map links, opening hours, navigation, services, the About text, the "why us" section and the final CTA. Edit that file and the whole site updates.

### Opening hours

```ts
export const openingHours = {
  confirmed: true,
  note: '…',
  days: [
    { day: 'Luni', short: 'Lun', hours: { kind: 'open', open: '09:00', close: '18:00' } },
    // …
    { day: 'Duminică', short: 'Dum', hours: { kind: 'closed' } },
  ],
}
```

While `confirmed` is `false`, the site says the schedule is being confirmed and asks visitors to call first: in the contact section, the hours card and the footer.

### Pages

The site has three pages, each with its own HTML entry (title, description, canonical):

| URL | HTML | Script |
|---|---|---|
| `/` | `index.html` | `src/main.tsx` → `App.tsx` |
| `/medic/` | `medic/index.html` | `src/entries/medic.tsx` → `pages/MedicPage.tsx` |
| `/cabinet/` | `cabinet/index.html` | `src/entries/cabinet.tsx` → `pages/CabinetPage.tsx` |

All share `components/layout/Layout.tsx` (nav, footer, privacy dialog). The 3D hero code loads only on `/`. Links to home sections use `/#section`, so the site assumes it is hosted at the domain root. To add a page, create its HTML + entry and add it to `build.rollupOptions.input` in `vite.config.ts`.

### Doctor, gallery, reviews

Every value that is `null` (or an empty `items` list) is shown with a visible "în curând" marker. Fill it in and the marker disappears:

```ts
doctor.photo = '/photos/dr-afrem.webp'           // portrait, ideally 4:5
doctor.story = 'Primul paragraf…

Al doilea…'  // blank line = new paragraph
doctor.facts[0].value = '…'
gallery[1].src = '/photos/sala-consultatii.webp' // photos open in a lightbox
reviews.items = [{ author: 'Maria P.', text: '…', source: 'Google', rating: 5, pet: 'Bella' }]
```

Use real, compressed photos (WebP, ~1600px on the long side) with the subjects' consent. Do not use photos taken from social media without permission.

---

## Appointment form

The form is a 6-step request flow, and the result is a **request, not a confirmed appointment**. The site never shows availability and never confirms a booking.

### Connecting it

The form sends a `POST` with a JSON body to `VITE_APPOINTMENT_ENDPOINT`. Any service that accepts JSON works:

- **Formspree / Basin / Getform.** Create a form and paste its URL:
  `VITE_APPOINTMENT_ENDPOINT=https://formspree.io/f/xxxxxxx`
  (the payload already includes `_subject` for e-mail notifications)
- **Your own endpoint.** A serverless function (Netlify/Vercel/Cloudflare) that sends an e-mail or SMS to the clinic. It must answer `2xx` on success.

Behaviour:

| Situation | What the visitor sees |
|---|---|
| Endpoint not set | "Formularul online nu este încă activ" plus the phone number. **Nothing is simulated.** |
| `2xx` response | Success screen ("Abia așteptăm să vă cunoaștem!"), stating that the clinic will call to confirm |
| Error / timeout (15 s) / offline | Clear message, "Încearcă din nou" and the phone number. The data stays in the form. |

Payload example:

```json
{
  "type": "cerere_programare",
  "trimisLa": "2026-12-16T13:01:42.490Z",
  "animal": { "specie": "Pisică", "nume": "Mița" },
  "motiv": "Consultație",
  "proprietar": { "nume": "Ana Popescu", "telefon": "0722123456", "email": null },
  "preferinta": { "data": "2026-12-18", "dataText": "vineri, 18 decembrie", "interval": "Dimineața" },
  "acordDate": true,
  "_subject": "Cerere programare: Mița (Consultație)"
}
```

Privacy: nothing is stored in the browser (no localStorage, no cookies). A hidden honeypot field drops spam bots silently. Choosing "Urgență" shows a "call now" prompt before the form can continue.

### Testing locally

The dev server has a **dev-only** test endpoint that only prints the payload to the terminal (it never exists in the production build). Create `.env.local`:

```
VITE_APPOINTMENT_ENDPOINT=/__dev/appointment
```

A pet named `eroare` makes it answer 500, so you can test the error state. Delete `.env.local` when you're done.

All of this lives in `src/lib/appointment.ts`, which is the integration point.

---

## 3D art

The dog, cat and rabbit characters and every object (stethoscope, syringe, tooth, plasters, siren, calendar, heart, paw, bone and so on) are **original procedural 3D models** written in React Three Fiber. There are no downloaded assets.

```
src/three/
  kit.tsx              palette, cached geometries/materials ("clay"), lighting rig
  Face.tsx             expressions: neutral · happy · curious · worried · excited
  models/Characters.tsx  Dog, Cat, Rabbit (breathing, blinking, tail wag, look-at)
  models/Objects.tsx     veterinary objects
  scenes.tsx           compositions + the registry of pre-rendered assets
  HeroCanvas.tsx       live hero scene (lazy-loaded)
```

**How the 3D is delivered**

- **Hero.** A live WebGL scene (characters follow the cursor, objects float with parallax). It loads only on desktops with a precise pointer, no reduced-motion preference, no data saver and a capable device, and only after the page is idle. Everyone else sees a pre-rendered still of the same scene with identical framing. That still is also the LCP image.
- **Everything else** (services, form companion, final CTA and so on) uses **pre-rendered transparent WebP images** of the same models. They are lightweight, consistent and need no WebGL.

**Re-rendering assets after changing a model**

```bash
npm run dev                          # terminal 1
npm run render:assets                # terminal 2 — every asset + og-image.jpg
npm run render:assets dog-happy og   # or just a few
```

This uses the dev-only `studio.html` page (`/studio.html` shows a contact sheet of every asset) and the locally installed Chrome/Edge (set `CHROME_PATH` if it's elsewhere). To add an asset, add an entry to `renders` in `src/three/scenes.tsx`.

---

## Structure

```
src/
  content/site.ts          ← all copy & business data
  lib/appointment.ts       ← form validation + submission (integration point)
  lib/hooks.ts             media queries, 3D capability check, scroll spy…
  components/
    layout/                Layout, Nav (+ mobile menu), Footer, PrivacyDialog
    sections/              Hero, Marquee, Services, About, Appointment, Why, Visit, FinalCta
    appointment/           Wizard, Companion, controls (tiles, fields, day/interval pickers)
    ui/                    Wordmark, Reveal/SplitHeading, Render, tones, Soon („în curând” marker)
    art/                   hand-drawn SVG doodles, illustrated map
  pages/                   MedicPage, CabinetPage
  entries/                 page entry points + shared mount()
  three/                   3D models & scenes (see above)
  styles/index.css         design tokens (colours, type scale, buttons, shapes)
```

### Design system

- **Colours:** cream `#F8F5EF` (dominant), forest `#244A3C` (text and actions), with sage, mint, peach and sun as accents.
- **Type:** Bricolage Grotesque (display), DM Sans (body), Fraunces Italic (highlighted words). All are self-hosted and include Romanian diacritics.
- **Tokens and utilities** (`t-display`, `t-h2`, `btn-primary`, `wrap`, `section-y` and so on) are in `src/styles/index.css`.
- **No icon libraries.** Every visual is a 3D render, hand-drawn SVG or a typographic element.

### Accessibility & performance

- Semantic landmarks, a skip link, visible focus states, and keyboard-operable radio groups (arrow keys, number shortcuts, Enter to continue). Focus moves to each new question, and errors are announced.
- `prefers-reduced-motion` is respected: no WebGL, static shapes and instant transitions.
- The main JS is about 140 KB gzipped. Three.js (about 277 KB gzipped) loads only for the desktop hero, after idle. Image dimensions are declared, so there is no layout shift.
- The Google Map loads only when the visitor asks for it (privacy and performance). An illustrated map is shown before that.
- SEO: `lang="ro"`, meta description, Open Graph image, `VeterinaryCare` JSON-LD and a `<noscript>` fallback.
