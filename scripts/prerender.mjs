// Last build step: writes every public page as ready-made HTML, plus the site map and crawler rules,
// then checks the output. Any problem fails the build, so the previous deployment stays live (FR-013).
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const SITE = (process.env.SITE_URL || 'https://www.baoanhit.io.vn').replace(/\/+$/, '')
const dist = path.resolve('dist')
const { render, renderNotFound, shellHead, esc, alternates, PUBLIC_PATHS, NAMES_KEPT, toLang, JOB, JOB_MARKERS } = await import(
  pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href
)

let template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
if (!template.includes('<div id="root"></div>') || !template.includes('<!--seo-->')) {
  throw new Error('dist/index.html is not the Vite template: run `vite build` before this script')
}
// Inline the stylesheet (no render-blocking request) and let the image and fonts load before the app script (R3).
template = template
  .replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g, (_, href) => {
    return `<style>${fs.readFileSync(path.join(dist, href), 'utf8')}</style>`
  })
  .replace('<script type="module"', '<script type="module" fetchpriority="low"')

// Function replacers keep `$` in page content literal.
const fill = (head, app, lang) =>
  template
    .replace('<html lang="vi"', () => `<html lang="${lang}"`)
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => head)
    .replace('<div id="root"></div>', () => `<div id="root">${app}</div>`)

const fileOf = (address) => path.join(dist, address, 'index.html')
const write = (file, html) => {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}
const text = (html) =>
  html
    .replace(/<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// Search-console ownership codes, from hosting settings; Vietnamese Home only (FR-010).
const verify = [
  ['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION],
  ['msvalidate.01', process.env.BING_SITE_VERIFICATION]
]
  .filter(([, code]) => code?.trim())
  .map(([name, code]) => `<meta name="${name}" content="${esc(code.trim())}">`)

const problems = []
const pages = []
for (const lang of ['vi', 'en']) {
  for (const p of PUBLIC_PATHS) {
    const address = toLang(p, lang)
    const { app, head, meta } = await render(p, lang, SITE)
    const fullHead = lang === 'vi' && p === '/' ? [head, ...verify].join('\n    ') : head
    pages.push({ path: p, lang, address, app, head, meta })
    write(fileOf(address), fill(fullHead, app, lang))
  }
}

// Unknown addresses get 404.html (status 404 on Vercel, which serves it when no file matches): the not-found
// page with its heading and links, marked so main.tsx renders it fresh for the real address and language.
// Personal pages are an empty shell, reachable by link but noindex. Neither goes in the site map or robots.txt.
const notFound = await renderNotFound(SITE)
write(
  path.join(dist, '404.html'),
  fill(notFound.head, notFound.app, 'vi').replace('<html lang="vi"', '<html lang="vi" data-not-found')
)
const shell = fill(shellHead(SITE), '', 'vi')
for (const hidden of ['/love', '/crush', '/to-tinh']) write(fileOf(hidden), shell)

const urlTag = (p) =>
  `  <url><loc>${SITE + p.address}</loc>` +
  alternates(p.path)
    .map(([hl, to]) => `<xhtml:link rel="alternate" hreflang="${hl}" href="${SITE + to}"/>`)
    .join('') +
  '</url>'
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    pages.map(urlTag).join('\n') +
    '\n</urlset>\n'
)
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

// --- Checks ------------------------------------------------------------------------------------
const VI = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i
const seen = new Map()
for (const page of pages) {
  const { address, app, meta, lang } = page
  const main = text(app.match(/<main[\s\S]*<\/main>/)?.[0] ?? '')
  if (main.length < 200) problems.push(`${address}: only ${main.length} characters of main text (FR-001)`)

  const canonical = page.head.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  if (canonical !== SITE + address) problems.push(`${address}: canonical is ${canonical} (FR-006)`)

  if (meta.title.length > 60) problems.push(`${address}: title has ${meta.title.length} characters, max 60 (FR-007)`)
  const d = meta.description.length
  if (d < 50 || d > 160) problems.push(`${address}: description has ${d} characters, needs 50–160 (FR-007)`)
  for (const key of ['title', 'description']) {
    const id = `${lang}|${key}|${meta[key]}`
    if (seen.has(id)) problems.push(`${address}: same ${key} as ${seen.get(id)} (FR-007)`)
    else seen.set(id, address)
  }

  const h1 = (app.match(/<h1[\s>]/g) ?? []).length
  if (h1 !== 1) problems.push(`${address}: ${h1} main headings, needs exactly 1 (FR-008)`)

  const other = lang === 'vi' ? 'en' : 'vi'
  if (!app.includes(`href="${toLang(page.path, other)}" hrefLang="${other}"`)) {
    problems.push(`${address}: no link to its ${other} address (FR-017, SC-009)`)
  }

  if (lang === 'en') {
    let words = [meta.title, meta.description, text(app)].join(' ')
    for (const name of NAMES_KEPT) words = words.split(name).join(' ')
    const i = words.search(VI)
    if (i >= 0)
      problems.push(`${address}: Vietnamese on an English page: "${words.slice(Math.max(0, i - 30), i + 30)}" (FR-019)`)
  }
}

const addresses = pages.map((p) => p.address)
for (const a of new Set(addresses)) {
  if (addresses.filter((x) => x === a).length > 1) problems.push(`${a}: two pages share this address (FR-002)`)
}

const listed = [...fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (m) => m[1]
)
const written = pages.filter((p) => fs.existsSync(fileOf(p.address))).map((p) => SITE + p.address)
if (listed.length !== written.length || listed.some((loc, i) => loc !== written[i])) {
  problems.push(`sitemap.xml lists ${listed.length} addresses but ${written.length} pages were written (FR-013)`)
}

// Job signals (specs/005-remote-job-seo/contracts/job-signals-contract.md).
for (const { path: p, address, app, head, meta, lang } of pages) {
  if (JOB.OPEN && (p === '/' || p === '/about')) {
    const named = (s) => /remote/i.test(s) && /fullstack/i.test(s)
    if (!named(meta.title) || !named(meta.description)) {
      problems.push(`${address}: search texts must name the role and remote (FR-005)`)
    }
    if (!head.includes('"seeks"')) problems.push(`${address}: no job-seeking facts (FR-006)`)
  }
  if (JOB.OPEN && p === '/' && !app.includes(JOB_MARKERS[lang === 'vi' ? 0 : 1])) {
    problems.push(`${address}: no availability badge on the first screen (FR-002)`)
  }
  if (!JOB.OPEN && [app, head].some((html) => html.includes('"seeks"') || JOB_MARKERS.some((m) => html.includes(m)))) {
    problems.push(`${address}: still says open to work (FR-001)`)
  }
}
for (const href of Object.values(JOB.CV)) {
  if (href && !fs.existsSync(path.join(dist, href))) problems.push(`CV missing: public${href} (FR-008)`)
}

if (problems.length) {
  console.error(`\nprerender: ${problems.length} problem(s), not publishing:\n- ${problems.join('\n- ')}\n`)
  process.exit(1)
}
console.log(`prerendered ${pages.length} pages for ${SITE}`)
