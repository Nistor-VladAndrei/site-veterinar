/**
 * Prefixes a root-relative path with the site's base path, so the site works
 * both at a domain root (`/`) and in a subfolder (e.g. GitHub Pages:
 * `/site-veterinar/`). Set the base with BASE_PATH at build time.
 */
export function url(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}
