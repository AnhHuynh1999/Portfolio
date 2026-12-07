import type { RouteObject } from 'react-router-dom'
import Layout from '@/layout.tsx'
import HomePage from 'pages/home.tsx'
import ProjectPage from 'pages/project.tsx'
import ProjectDetailPage from 'pages/project.detail.tsx'
import AboutPage from 'pages/about.tsx'
import NotFoundPage from 'pages/not-found.tsx'
import type { TLang } from '@/helpers/seo'

// Shared by the browser and the build. Public pages are normal imports: React Router 7.2 starts
// un-initialised when a matched route is `lazy`, which would break hydration of the prerendered HTML.
const lovePage = async () => ({ Component: (await import('pages/love.tsx')).default })

export const routes = (lang: TLang): RouteObject[] => [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'project', element: <ProjectPage /> },
      { path: 'project/:slug', element: <ProjectDetailPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> }
    ]
  },
  // Personal pages exist in Vietnamese only; /en/love falls through to the not-found page.
  ...(lang === 'vi' ? ['/love', '/crush', '/to-tinh'].map((path) => ({ path, lazy: lovePage })) : [])
]
