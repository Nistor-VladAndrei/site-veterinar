/** Tiny event bus so any link can open the privacy dialog. */
export const PRIVACY_EVENT = 'afrem:open-privacy'
export const openPrivacy = () => window.dispatchEvent(new Event(PRIVACY_EVENT))
