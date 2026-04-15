import { lazy, Suspense, useEffect, useRef } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/contexts/AuthContext'

// Layouts
import PublicLayout from '@/components/layout/PublicLayout'
import AdminLayout from '@/components/layout/AdminLayout'

// Public Pages
import Home from '@/pages/public/Home'
const Properties    = lazy(() => import('@/pages/public/Properties'))
const PropertyDetails = lazy(() => import('@/pages/public/PropertyDetails'))
const About         = lazy(() => import('@/pages/public/About'))
const Services      = lazy(() => import('@/pages/public/Services'))
const Blog          = lazy(() => import('@/pages/public/Blog'))
const BlogPost      = lazy(() => import('@/pages/public/BlogPost'))
const Contact       = lazy(() => import('@/pages/public/Contact'))
const Agents        = lazy(() => import('@/pages/public/Agents'))
const NotFound      = lazy(() => import('@/pages/public/NotFound'))

// Admin Pages
const AdminLogin        = lazy(() => import('@/pages/admin/AdminLogin'))
const Dashboard         = lazy(() => import('@/pages/admin/Dashboard'))
const ManageProperties  = lazy(() => import('@/pages/admin/ManageProperties'))
const PropertyFormPage  = lazy(() => import('@/pages/admin/PropertyFormPage'))
const ManageAgents      = lazy(() => import('@/pages/admin/ManageAgents'))
const ManageBlog        = lazy(() => import('@/pages/admin/ManageBlog'))
const Inquiries         = lazy(() => import('@/pages/admin/Inquiries'))
const SiteSettings      = lazy(() => import('@/pages/admin/SiteSettings'))
const ManageUsers       = lazy(() => import('@/pages/admin/ManageUsers'))

gsap.registerPlugin(ScrollTrigger)

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-sand border-t-teal rounded-full animate-spin" />
        <p className="font-display text-xl text-warm-gray italic">Loading...</p>
      </div>
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const lenisRef = useRef(null)

  // Initialize Lenis + bridge to GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })
    lenisRef.current = lenis

    // Bridge: every scroll event updates ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update)

    // Drive Lenis from GSAP ticker for frame-perfect sync
    const rafFn = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(rafFn)
    gsap.ticker.lagSmoothing(0)

    return () => {
      lenis.destroy()
      gsap.ticker.remove(rafFn)
    }
  }, [])

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <AuthProvider>
      <Toaster position="top-right" richColors closeButton />
      <AnimatePresence mode="wait" initial={false}>
        <Suspense fallback={<PageLoader />}>
          <Routes location={location} key={location.pathname}>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/"                    element={<Home />} />
              <Route path="/properties"          element={<Properties />} />
              <Route path="/properties/:slug"    element={<PropertyDetails />} />
              <Route path="/about"               element={<About />} />
              <Route path="/services"            element={<Services />} />
              <Route path="/blog"                element={<Blog />} />
              <Route path="/blog/:slug"          element={<BlogPost />} />
              <Route path="/contact"             element={<Contact />} />
              <Route path="/agents"              element={<Agents />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index             element={<Dashboard />} />
              <Route path="properties" element={<ManageProperties />} />
              <Route path="properties/new" element={<PropertyFormPage />} />
              <Route path="properties/:slug/edit" element={<PropertyFormPage />} />
              <Route path="agents"     element={<ManageAgents />} />
              <Route path="blog"       element={<ManageBlog />} />
              <Route path="inquiries"  element={<Inquiries />} />
              <Route path="settings"   element={<SiteSettings />} />
              <Route path="users"      element={<ManageUsers />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </AuthProvider>
  )
}
