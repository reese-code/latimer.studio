import { Suspense, lazy, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import CinemaPage from './pages/CinemaPage'
import ProjectPage from './pages/ProjectPage'
import ProjectsPage from './pages/ProjectsPage'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import ContactPage from './pages/ContactPage'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage'
import InfoPage from './pages/InfoPage'
import ArticlePage from './pages/ArticlePage'
import NotFoundPage from './pages/NotFoundPage'
import useLenis from './hooks/useLenis'
import { SiteDataProvider } from './lib/SiteDataContext'
import { useSiteData } from './hooks/useSiteData'
import { useOrganizationSchema } from './hooks/useOrganizationSchema'

// Code-split — the Studio bundle is large and should never load for
// regular site visitors.
const StudioPage = lazy(() => import('./pages/StudioPage'))

function MainSite() {
  const { siteSettings } = useSiteData()
  useOrganizationSchema(siteSettings?.contactLinks)

  // Drive the body::before texture layer from Sanity settings.
  const tex = siteSettings?.backgroundTexture
  useEffect(() => {
    const root = document.documentElement.style
    const scale = (tex?.scale ?? 100) / 100
    const opacity = (tex?.opacity ?? 100) / 100
    if (tex?.url) {
      root.setProperty('--texture-image', `url("${tex.url}")`)
      root.setProperty('--texture-size', tex.width ? `${Math.round(tex.width * scale)}px auto` : 'auto')
    } else {
      root.removeProperty('--texture-image')
      root.setProperty('--texture-size', `${Math.round(724 * scale)}px ${Math.round(961 * scale)}px`)
    }
    root.setProperty('--texture-opacity', String(opacity))
  }, [tex])

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/cinema" element={<CinemaPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServicesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/info" element={<InfoPage />} />
        <Route path="/info/:slug" element={<ArticlePage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default function App() {
  useLenis()

  return (
    <Routes>
      <Route path="/studio/*" element={
        <Suspense fallback={null}>
          <StudioPage />
        </Suspense>
      } />
      <Route path="*" element={
        <SiteDataProvider>
          <MainSite />
        </SiteDataProvider>
      } />
    </Routes>
  )
}
