import { useEffect, useRef } from 'react'
import { clinic } from '../../content/site'
import { PRIVACY_EVENT } from '../../lib/privacy'

/**
 * TODO ÎNAINTE DE LANSARE: textul de mai jos este orientativ și trebuie
 * revizuit juridic (operator de date, perioadă de păstrare, temei legal etc.).
 */
export function PrivacyDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const open = () => ref.current?.showModal()
    window.addEventListener(PRIVACY_EVENT, open)
    return () => window.removeEventListener(PRIVACY_EVENT, open)
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="privacy-title"
      className="m-auto max-h-[88vh] w-[min(42rem,calc(100%-2rem))] overflow-y-auto rounded-[2rem] bg-paper p-0 text-ink shadow-2xl"
      onClick={(e) => e.target === ref.current && ref.current?.close()}
    >
      <div className="p-7 sm:p-10">
        <div className="flex items-start justify-between gap-6">
          <h2 id="privacy-title" className="t-h3 text-forest-ink">
            Politica de confidențialitate
          </h2>
          <form method="dialog">
            <button className="btn btn-ghost min-h-0 px-4 py-2 text-sm">Închide</button>
          </form>
        </div>
        <p className="mt-4 rounded-xl bg-sun/50 px-4 py-3 text-sm text-forest-ink">
          Text orientativ — va fi revizuit și completat înainte de lansare.
        </p>
        <div className="mt-6 flex flex-col gap-5 text-[0.98rem] text-ink-soft [&_h3]:t-h4 [&_h3]:text-forest-ink">
          <section>
            <h3>Ce date colectăm</h3>
            <p className="mt-1.5">
              Doar ce ne transmiți prin formularul de programare: numele tău, numele și specia animalului, motivul vizitei,
              numărul de telefon, adresa de e-mail (opțional) și ziua și intervalul preferate.
            </p>
          </section>
          <section>
            <h3>De ce le folosim</h3>
            <p className="mt-1.5">
              Exclusiv pentru a te contacta în legătură cu solicitarea ta de programare. Nu le folosim în scopuri de
              marketing și nu le vindem.
            </p>
          </section>
          <section>
            <h3>Ce nu facem</h3>
            <p className="mt-1.5">
              Site-ul nu salvează datele formularului în browserul tău și nu folosește cookie-uri de urmărire. Harta Google
              se încarcă doar dacă alegi să o afișezi.
            </p>
          </section>
          <section>
            <h3>Drepturile tale</h3>
            <p className="mt-1.5">
              Poți cere oricând accesul la date, corectarea sau ștergerea lor, sunându-ne la{' '}
              <a className="font-semibold text-forest underline" href={clinic.phone.href}>
                {clinic.phone.display}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </dialog>
  )
}
