// Library entry for /design-sync: re-exports the site's own components for the
// claude.ai Design System artifact. Nothing here is reimplemented.
import './fonts.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import '../../src/styles/global.scss'
import { ReactNode, useState } from 'react'
import { MemoryRouter } from 'react-router-dom'
import i18n from '../../src/i18n'
import { AppContextProvider } from '../../src/components/context/app.context'

/**
 * Wrap every component in this: it gives them a router, the theme context and the
 * site's Vietnamese/English text. `lang` is read once, on mount.
 */
export const DSProvider = ({ children, lang = 'vi' }: { children: ReactNode; lang?: 'vi' | 'en' }) => {
  useState(() => i18n.changeLanguage(lang))
  return (
    <MemoryRouter>
      <AppContextProvider>{children}</AppContextProvider>
    </MemoryRouter>
  )
}

// The site's real project list (titles, tags, images), for ProjectCard and similar compositions.
export { PROJECTS } from '../../src/helpers/data'

export { default as AppHeader } from '../../src/components/layout/app.header'
export { default as AppFooter } from '../../src/components/layout/app.footer'
export { default as CommandPalette } from '../../src/components/share/command-palette'
export { default as ScrollToTop } from '../../src/components/share/scroll-to-top'
export { default as ProjectCard, ProjectImage, ProjectLinks } from '../../src/components/sections/project/project.card'
export { default as SocialMedia } from '../../src/components/sections/socialMedia'
export { default as Divider } from '../../src/components/sections/divider'
export { default as HeroLeft } from '../../src/components/sections/hero/hero.left'
export { default as HeroRight } from '../../src/components/sections/hero/hero.right'
export { default as Introduction } from '../../src/components/sections/introduction'
export { default as Skill } from '../../src/components/sections/skill'
export { default as ProjectSection } from '../../src/components/sections/project'
export { default as Testimonial } from '../../src/components/sections/testimonial'
export { default as GithubActivity } from '../../src/components/sections/github'
export { default as Contact } from '../../src/components/sections/contact'
export { default as About } from '../../src/components/sections/about'
export { default as Experience } from '../../src/components/sections/experience'
