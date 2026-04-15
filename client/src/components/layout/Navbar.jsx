import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Phone, Mail, Building2, ChevronDown } from 'lucide-react'

const navLinks = [
  { to: '/',           label: 'Home',       end: true },
  { to: '/properties', label: 'Properties', end: false },
  { to: '/services',   label: 'Services',   end: false },
  { to: '/agents',     label: 'Our Team',   end: false },
  { to: '/blog',       label: 'Blog',       end: false },
  { to: '/about',      label: 'About',      end: false },
  { to: '/contact',    label: 'Contact',    end: false },
]

export default function Navbar() {
  const [scrolled, setScrolled]     = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const isHome = location.pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [location])

  // Three states:
  // 1. Homepage, not scrolled → fully transparent, white text (over dark hero)
  // 2. Homepage, scrolled → dark glass
  // 3. Any other page → ivory solid
  const isTransparent = isHome && !scrolled
  const isDarkGlass   = isHome && scrolled
  const isSolid       = !isHome

  const navBg = isTransparent
    ? 'bg-transparent'
    : isDarkGlass
      ? 'bg-charcoal/90 backdrop-blur-xl shadow-large'
      : 'bg-ivory/98 backdrop-blur-xl border-b border-sand/40 shadow-soft'

  const linkColor = (isActive) => {
    if (isTransparent || isDarkGlass) {
      return isActive
        ? 'text-gold font-semibold'
        : 'text-white/85 hover:text-white'
    }
    return isActive ? 'text-teal font-semibold' : 'text-warm-gray hover:text-charcoal'
  }

  const logoTextColor  = (isTransparent || isDarkGlass) ? 'text-white' : 'text-charcoal'
  const logoSubColor   = (isTransparent || isDarkGlass) ? 'text-gold-light' : 'text-teal'

  return (
    <>
      {/* ── Top Bar (homepage, not scrolled) ── */}
      <AnimatePresence>
        {isHome && !scrolled && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 38, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="hidden lg:flex fixed top-0 left-0 right-0 z-50 overflow-hidden bg-white/5 backdrop-blur-sm"
          >
            <div className="max-w-7xl mx-auto px-6 w-full h-full flex items-center justify-between text-xs text-white/65">
              <div className="flex items-center gap-6">
                <a href="tel:+97141234567" className="flex items-center gap-1.5 hover:text-white transition-colors">
                  <Phone className="w-3 h-3" /> +971 4 123 4567
                </a>
                <a href="mailto:info@clickai-realestate.com" className="flex items-center gap-1.5 hover:text-white transition-colors">
                  <Mail className="w-3 h-3" /> info@clickai-realestate.com
                </a>
              </div>
              <span>Level 25, Burj Daman, DIFC, Dubai</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Navbar ── */}
      <nav
        className={`
          fixed left-0 right-0 z-50 h-[72px] flex items-center
          transition-all duration-500
          ${navBg}
          ${isHome && !scrolled ? 'top-[38px] lg:top-[38px]' : 'top-0'}
        `}
      >
        <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal to-teal-dark flex items-center justify-center shadow-md group-hover:shadow-glow-teal transition-shadow duration-300">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className={`font-display text-xl font-bold transition-colors duration-300 ${logoTextColor}`}>
                ClickAI
              </span>
              <span className={`text-[10px] uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${logoSubColor}`}>
                Real Estate
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-0.5">
            {navLinks.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `relative px-4 py-2 text-sm rounded-lg transition-all duration-200 ${linkColor(isActive)}`
                }
              >
                {({ isActive }) => (
                  <>
                    {label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className={`absolute bottom-0.5 left-4 right-4 h-0.5 rounded-full ${
                          isTransparent || isDarkGlass
                            ? 'bg-gradient-to-r from-gold to-gold-light'
                            : 'bg-gradient-to-r from-teal to-gold'
                        }`}
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* CTA + Mobile */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className={`
                hidden lg:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300
                ${isTransparent || isDarkGlass
                  ? 'bg-gradient-to-r from-gold to-gold-light text-charcoal hover:shadow-glow-gold'
                  : 'bg-gradient-to-r from-teal to-teal-dark text-white hover:shadow-glow-teal'
                }
                hover:-translate-y-0.5
              `}
            >
              Get in Touch
            </Link>
            <button
              onClick={() => setMobileOpen(true)}
              className={`lg:hidden p-2 rounded-lg transition-colors ${
                isTransparent || isDarkGlass ? 'text-white hover:bg-white/10' : 'text-charcoal hover:bg-sand/30'
              }`}
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile Menu ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-charcoal/60 backdrop-blur-sm z-[60]"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-[min(360px,90vw)] bg-charcoal z-[70] flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal to-teal-dark flex items-center justify-center">
                    <Building2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-display text-lg font-bold text-white">ClickAI</span>
                </div>
                <button onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-white/10 text-white/70 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {navLinks.map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center px-4 py-3.5 rounded-xl text-base font-medium transition-all ${
                        isActive
                          ? 'bg-teal/20 text-gold font-semibold'
                          : 'text-white/75 hover:bg-white/8 hover:text-white'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </nav>

              <div className="px-4 py-6 border-t border-white/10 space-y-3">
                <Link
                  to="/contact"
                  className="flex items-center justify-center w-full px-5 py-4 bg-gradient-to-r from-teal to-teal-dark text-white font-semibold rounded-xl hover:shadow-glow-teal transition-all"
                >
                  Get in Touch
                </Link>
                <div className="flex items-center justify-center gap-6 text-xs text-white/50">
                  <a href="tel:+97141234567" className="hover:text-white transition-colors">+971 4 123 4567</a>
                  <span>·</span>
                  <a href="mailto:info@clickai-realestate.com" className="hover:text-white transition-colors">info@clickai.ae</a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
