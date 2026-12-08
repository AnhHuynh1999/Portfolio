// Build only (vite build --ssr → dist-ssr/, run by scripts/prerender.mjs). Never loaded in the browser.
import { renderToString } from 'react-dom/server'
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom'
import i18n from '@/i18n'
import { AppContextProvider } from 'components/context/app.context'
import { routes } from '@/routes'
import { getMeta, type IMeta } from '@/helpers/meta'
import { toLang, type TLang } from '@/helpers/seo'
import { APP_DATA, JOB, PROJECTS } from '@/helpers/data'
import avatar from 'assets/svg/avatar.svg'

export { toLang, JOB }

// Every public page, language-free. Slugs must be unique or two pages would share an address.
export const PUBLIC_PATHS = ['/', '/project', '/about', ...PROJECTS.map((p) => `/project/${p.slug}`)]

// Proper names that stay Vietnamese on English pages (FR-019 check).
// The full name goes first: names are removed in order, and "Bảo Anh" first would leave "Huỳnh" behind.
export const NAMES_KEPT = [APP_DATA.FULL_NAME, 'Bảo Anh', 'Tiếng Việt', ...PROJECTS.map((p) => p.title.split(' - ')[0])]

// Texts that may only appear while open to work (build check, contract C3/C4).
export const JOB_MARKERS = (['vi', 'en'] as const).map((lng) => i18n.getFixedT(lng)('job.badge'))

// The same vi/en/x-default trio goes in each page's head and in the site map.
export const alternates = (path: string) =>
  [
    ['vi', toLang(path, 'vi')],
    ['en', toLang(path, 'en')],
    ['x-default', toLang(path, 'vi')]
  ] as const

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const tag = (attr: 'name' | 'property', key: string, value: string) => `<meta ${attr}="${key}" content="${esc(value)}">`

// `<` escaped so page text can never close the script tag.
const ld = (data: object) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`

const social = (meta: IMeta, site: string, lang: TLang) => [
  tag('property', 'og:type', 'website'),
  tag('property', 'og:site_name', APP_DATA.NAME),
  tag('property', 'og:locale', lang === 'en' ? 'en_US' : 'vi_VN'),
  tag('property', 'og:title', meta.title),
  tag('property', 'og:description', meta.description),
  tag('property', 'og:image', `${site}/og.png`),
  tag('property', 'og:image:width', '1200'),
  tag('property', 'og:image:height', '630'),
  tag('property', 'og:image:alt', `${APP_DATA.NAME} — ${APP_DATA.ROLE}: React, TypeScript, Node.js, NestJS`),
  tag('name', 'twitter:card', 'summary_large_image'),
  tag('name', 'twitter:image', `${site}/og.png`)
]

// No email or phone: they would only feed spam lists.
const person = (site: string) => ({
  '@type': 'Person',
  '@id': `${site}/#person`,
  name: APP_DATA.FULL_NAME,
  alternateName: [APP_DATA.NAME, 'Huynh Bao Anh'],
  jobTitle: APP_DATA.ROLE,
  hasOccupation: { '@type': 'Occupation', name: APP_DATA.ROLE, skills: 'React, Next.js, TypeScript, Node.js, NestJS' },
  knowsAbout: ['React', 'Next.js', 'TypeScript', 'Node.js', 'NestJS'],
  knowsLanguage: ['vi', 'en'],
  // Same words as the visible badge (FR-006). i18n is already in the page's language here.
  ...(JOB.OPEN ? { seeks: { '@type': 'Demand', name: i18n.t('job.badge') } } : {}),
  url: `${site}/`,
  image: site + avatar,
  sameAs: [
    APP_DATA.GITHUB_URL,
    APP_DATA.LINKEDIN_URL,
    APP_DATA.FACEBOOK_URL,
    APP_DATA.INSTAGRAM_URL,
    APP_DATA.YOUTUBE_URL,
    APP_DATA.TIKTOK_URL,
    APP_DATA.TELEGRAM_URL
  ]
})

const structured = (path: string, lang: TLang, site: string, url: string) => {
  const me = person(site)
  const websiteId = `${site}/#website`
  if (path === '/') {
    const website = {
      '@type': 'WebSite',
      '@id': websiteId,
      name: APP_DATA.NAME,
      url: `${site}/`,
      inLanguage: ['vi', 'en'],
      publisher: { '@id': me['@id'] }
    }
    return { '@graph': [website, me] }
  }
  if (path === '/about') {
    return {
      '@type': 'ProfilePage',
      '@id': `${url}#webpage`,
      url,
      inLanguage: lang,
      isPartOf: { '@id': websiteId },
      mainEntity: me
    }
  }
  if (path === '/project') {
    return {
      '@type': 'CollectionPage',
      '@id': `${url}#webpage`,
      url,
      inLanguage: lang,
      isPartOf: { '@id': websiteId },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: PROJECTS.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.title,
          url: site + toLang(`/project/${p.slug}`, lang)
        }))
      }
    }
  }
  const project = PROJECTS.find((p) => `/project/${p.slug}` === path)
  if (!project) return null

  const sameAs = [project.demoLink, project.privateSource ? undefined : project.githubLink].filter(Boolean)
  const crumbs = [
    [i18n.t('appHeader.home'), `${site}${toLang('/', lang)}`],
    [i18n.t('appHeader.project'), `${site}${toLang('/project', lang)}`],
    [project.title, url]
  ]
  return {
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${url}#work`,
        name: project.title,
        description: project.description[lang] || project.description.vi,
        keywords: project.tags.join(', '),
        author: me,
        url,
        mainEntityOfPage: url,
        inLanguage: lang,
        ...(sameAs.length ? { sameAs } : {})
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item }))
      }
    ]
  }
}

const renderApp = async (address: string, lang: TLang, site: string) => {
  await i18n.changeLanguage(lang)
  const { query, dataRoutes } = createStaticHandler(routes(lang), { basename: lang === 'en' ? '/en' : '/' })
  const ctx = await query(new Request(site + address))
  if (ctx instanceof Response) throw new Error(`${address} answered with a redirect`)

  return renderToString(
    <AppContextProvider>
      <StaticRouterProvider router={createStaticRouter(dataRoutes, ctx)} context={ctx} hydrate={false} />
    </AppContextProvider>
  )
}

export async function render(path: string, lang: TLang, site: string) {
  const meta = getMeta(path, lang)
  if (!meta) throw new Error(`No title or description for ${path}`)

  const app = await renderApp(toLang(path, lang), lang, site)
  const url = site + toLang(path, lang)
  const data = structured(path, lang, site, url)
  const head = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}">`,
    `<link rel="canonical" href="${esc(url)}">`,
    ...alternates(path).map(([hl, to]) => `<link rel="alternate" hreflang="${hl}" href="${esc(site + to)}">`),
    ...social(meta, site, lang),
    tag('property', 'og:url', url),
    ...(data ? [ld(data)] : [])
  ]
  return { app, meta, head: head.join('\n    ') }
}

// 404.html and the personal pages: a head that search engines must not index.
export function shellHead(site: string, title?: string) {
  // Plain Home texts, not getMeta: personal pages carry no job messages (spec edge case).
  const vi = i18n.getFixedT('vi')
  const meta = { title: vi('titles.home'), description: vi('seo.home') }
  return [
    `<title>${esc(title ?? meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}">`,
    '<meta name="robots" content="noindex">',
    ...social(meta, site, 'vi')
  ].join('\n    ')
}

// 404.html: the not-found page as ready-made HTML, so crawlers get a heading and links back.
// The browser renders it again for the real address (see main.tsx), so the language always matches.
export async function renderNotFound(site: string) {
  const app = await renderApp('/404', 'vi', site)
  return { app, head: shellHead(site, i18n.t('titles.notFound')) }
}
