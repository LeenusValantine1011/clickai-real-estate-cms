import { Link } from 'react-router-dom'
import { Building2, Phone, Mail, MapPin, ArrowRight } from 'lucide-react'
import { FaInstagram, FaLinkedinIn, FaFacebook, FaXTwitter } from 'react-icons/fa6'

const quickLinks = [
  { to: '/properties?type=BUY', label: 'Buy Property' },
  { to: '/properties?type=RENT', label: 'Rent Property' },
  { to: '/properties?type=COMMERCIAL', label: 'Commercial' },
  { to: '/agents', label: 'Our Agents' },
  { to: '/blog', label: 'Blog & News' },
]

const companyLinks = [
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Our Services' },
  { to: '/contact', label: 'Contact Us' },
  { to: '/admin/login', label: 'Admin Portal' },
]

export default function Footer() {
  return (
    <footer className="relative bg-gradient-to-b from-cream to-sand/60 overflow-hidden">
      {/* Decorative top line */}
      <div className="h-1 w-full bg-gradient-to-r from-teal via-gold to-rose" />

      {/* Newsletter CTA */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="relative rounded-3xl bg-gradient-to-br from-teal to-teal-dark p-10 lg:p-14 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-gold rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-sage rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          </div>
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">
            <div>
              <h3 className="font-display text-3xl lg:text-4xl font-bold text-white mb-2">
                Stay Updated with Market Insights
              </h3>
              <p className="text-white/70 text-lg">Get exclusive property listings and investment tips delivered to your inbox.</p>
            </div>
            <div className="flex w-full lg:w-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 lg:w-72 px-5 py-3.5 rounded-l-xl bg-white/15 backdrop-blur-sm text-white placeholder-white/50 border border-white/20 focus:outline-none focus:border-white/40 transition-colors"
              />
              <button className="px-6 py-3.5 bg-gold hover:bg-gold-light text-charcoal font-semibold rounded-r-xl transition-colors flex items-center gap-2">
                Subscribe
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal to-teal-dark flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="font-display text-xl font-bold text-charcoal leading-tight">ClickAI</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-teal font-medium">Real Estate</span>
              </div>
            </Link>
            <p className="text-warm-gray text-sm leading-relaxed">
              Dubai's premier real estate consultancy, delivering exceptional properties and unparalleled service since 2011.
            </p>
            <div className="flex items-center gap-3">
              {[
                { icon: FaInstagram, href: '#', label: 'Instagram' },
                { icon: FaLinkedinIn, href: '#', label: 'LinkedIn' },
                { icon: FaFacebook, href: '#', label: 'Facebook' },
                { icon: FaXTwitter, href: '#', label: 'X / Twitter' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 rounded-xl bg-sand/50 hover:bg-teal hover:text-white text-warm-gray flex items-center justify-center transition-all duration-300"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg font-semibold text-charcoal mb-6">Properties</h4>
            <ul className="space-y-3">
              {quickLinks.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-warm-gray hover:text-teal transition-colors text-sm flex items-center gap-2 group">
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-teal" />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-display text-lg font-semibold text-charcoal mb-6">Company</h4>
            <ul className="space-y-3">
              {companyLinks.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-warm-gray hover:text-teal transition-colors text-sm flex items-center gap-2 group">
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-teal" />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-display text-lg font-semibold text-charcoal mb-6">Get in Touch</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-teal/10 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-teal" />
                </div>
                <span className="text-warm-gray text-sm">Level 25, Burj Daman, DIFC, Dubai, UAE</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-teal/10 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-teal" />
                </div>
                <a href="tel:+97141234567" className="text-warm-gray hover:text-teal transition-colors text-sm">+971 4 123 4567</a>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-teal/10 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-teal" />
                </div>
                <a href="mailto:info@clickai-realestate.com" className="text-warm-gray hover:text-teal transition-colors text-sm">info@clickai-realestate.com</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-sand-dark/30">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-warm-gray-light text-xs">
            &copy; {new Date().getFullYear()} ClickAI Real Estate. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-xs text-warm-gray-light">
            <a href="#" className="hover:text-teal transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-teal transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-teal transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
