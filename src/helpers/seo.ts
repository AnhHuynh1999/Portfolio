// Address helpers shared by the browser and the build — keep it import-free so `node --test` can load it.
export type TLang = 'vi' | 'en'

/** The address decides the language: `/en` and `/en/...` are English, everything else Vietnamese. */
export const langOf = (pathname: string): TLang => (/^\/en(\/|$)/.test(pathname) ? 'en' : 'vi')

/** Same page in `lang`: `('/about', 'en')` → `/en/about`, `('/en/about/', 'vi')` → `/about`. */
export const toLang = (path: string, lang: TLang) => {
  const base = path.replace(/^\/en(?=\/|$)/, '').replace(/\/+$/, '') || '/'
  if (lang === 'vi') return base
  return base === '/' ? '/en' : `/en${base}`
}

/** Search-result description, at most `max` characters: whole sentences when they say enough, else cut at the last whole word with `…`. */
// ponytail: automatic cut; upgrade = an optional hand-written short description per project
export const clip = (text: string, max = 160) => {
  if (text.length <= max) return text
  const stop = Math.max(...['. ', '! ', '? '].map((end) => text.lastIndexOf(end, max - 1)))
  if (stop >= 70) return text.slice(0, stop + 1)
  const space = text.lastIndexOf(' ', max - 1)
  const head = space > 0 ? text.slice(0, space) : text.slice(0, max - 1)
  return head.replace(/[\s,.;:—–-]+$/, '') + '…'
}
