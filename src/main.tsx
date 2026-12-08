import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'styles/global.scss'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import '@/i18n.ts'
import { AppContextProvider } from 'components/context/app.context'
import { routes } from '@/routes'
import { langOf } from '@/helpers/seo'

// The address decides the language; basename makes every Link and navigate() stay under /en.
const lang = langOf(location.pathname)
const router = createBrowserRouter(routes(lang), { basename: lang === 'en' ? '/en' : '/' })

const el = document.getElementById('root')!
// Render fresh instead of hydrating when the prerendered HTML is not this address's: a filter link
// (/project?tech=x) must not show the unfiltered list, and 404.html is the Vietnamese not-found page for any address.
const html = document.documentElement
if (html.hasAttribute('data-filtered') || html.hasAttribute('data-not-found')) {
  el.textContent = ''
  html.removeAttribute('data-filtered')
  html.removeAttribute('data-not-found')
}

const app = (
  <StrictMode>
    <AppContextProvider>
      <RouterProvider router={router} />
    </AppContextProvider>
  </StrictMode>
)

// Prerendered pages are hydrated in place; dev, 404.html and personal pages start empty.
// firstElementChild, not hasChildNodes(): a comment node would count as a child.
if (el.firstElementChild) hydrateRoot(el, app)
else createRoot(el).render(app)
