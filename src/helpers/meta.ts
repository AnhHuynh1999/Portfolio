import vi from '@/locales/vi/translation.json'
import en from '@/locales/en/translation.json'
import { PROJECTS } from '@/helpers/data'
import { clip, type TLang } from '@/helpers/seo'

const TEXT = { vi, en }
const PAGES = { '/': 'home', '/project': 'projects', '/about': 'about' } as const

export interface IMeta {
  title: string
  description: string
}

/** Search title and description of a public page (used by the build and by in-app navigation). */
export const getMeta = (path: string, lang: TLang): IMeta | null => {
  const p = path.replace(/\/+$/, '') || '/'
  const page = PAGES[p as keyof typeof PAGES]
  if (page) return { title: TEXT[lang].titles[page], description: TEXT[lang].seo[page] }

  const project = PROJECTS.find((x) => `/project/${x.slug}` === p)
  if (!project) return null
  return {
    // Same "— Bảo Anh" suffix as the titles in the translation files.
    title: `${project.title} — Bảo Anh`,
    description: clip(project.description[lang] || project.description.vi)
  }
}
