import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  Search, Home as HomeIcon, Building2, Key, TrendingUp, ArrowRight, Star,
  Bed, Bath, Maximize, MapPin, Quote, ChevronLeft, ChevronRight, Play, Phone,
  ShieldCheck, Globe, Users, Award,
} from 'lucide-react'
import api from '@/lib/api'
import { formatPrice, getImageUrl } from '@/lib/utils'
import { sampleTestimonials, companyStats } from '@/data/sampleData'

gsap.registerPlugin(ScrollTrigger)

/* ━━━ Hero images for slideshow ━━━ */
const heroSlides = [
  {
    src: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1920&q=80',
    alt: 'Modern luxury villa with pool',
  },
  {
    src: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80',
    alt: 'Contemporary waterfront mansion',
  },
  {
    src: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1920&q=80',
    alt: 'Premium interior design',
  },
]

/* ━━━ Word stagger variants ━━━ */
const wordContainer = { hidden: {}, visible: { transition: { staggerChildren: 0.09 } } }
const wordVariant = {
  hidden:  { opacity: 0, y: 35, rotateX: -40 },
  visible: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.6, ease: [0.0, 0.0, 0.2, 1] } },
}

/* ━━━ Counter hook ━━━ */
function useCounter(end, duration = 2000, active = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!active) return
    let start = 0
    const step = end / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= end) { setCount(end); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [end, duration, active])
  return count
}

function StatCounter({ label, value, suffix }) {
  const ref = useRef(null)
  const [active, setActive] = useState(false)
  const count = useCounter(value, 2000, active)

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setActive(true) },
      { threshold: 0.5 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} className="text-center">
      <div className="font-display text-5xl lg:text-6xl font-bold text-white">
        {count}{suffix}
      </div>
      <div className="text-white/60 text-sm mt-2 font-medium tracking-wide uppercase">{label}</div>
    </div>
  )
}

/* ━━━ Property Card ━━━ */
function PropertyCard({ property }) {
  const primary = property.images?.find(i => i.isPrimary) || property.images?.[0]
  const imgSrc  = getImageUrl(primary?.url)

  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
    >
      <Link to={`/properties/${property.slug}`} className="group block">
        <div className="rounded-2xl overflow-hidden bg-white shadow-soft hover:shadow-large transition-shadow duration-500">
          {/* Image */}
          <div className="relative h-72 overflow-hidden">
            {imgSrc && (
              <img
                src={imgSrc}
                alt={property.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent" />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white backdrop-blur-sm ${
                property.type === 'BUY' ? 'bg-teal/90' : property.type === 'RENT' ? 'bg-rose/90' : 'bg-terracotta/90'
              }`}>
                {property.type === 'BUY' ? 'For Sale' : property.type === 'RENT' ? 'For Rent' : 'Commercial'}
              </span>
              {property.featured && (
                <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gold/90 text-charcoal backdrop-blur-sm flex items-center gap-1">
                  <Star className="w-3 h-3 fill-current" /> Featured
                </span>
              )}
            </div>

            {/* Price */}
            <div className="absolute bottom-4 left-4">
              <span className="font-display text-2xl font-bold text-white drop-shadow-lg">
                {formatPrice(property.price)}
              </span>
              {property.type === 'RENT' && <span className="text-white/80 text-sm ml-1">/yr</span>}
            </div>

            {/* Specs overlay */}
            <div className="absolute bottom-4 right-4 flex items-center gap-3 text-white/90 text-xs font-medium">
              {property.bedrooms > 0 && (
                <span className="flex items-center gap-1 bg-black/30 backdrop-blur-sm rounded-lg px-2.5 py-1.5">
                  <Bed className="w-3.5 h-3.5" /> {property.bedrooms}
                </span>
              )}
              <span className="flex items-center gap-1 bg-black/30 backdrop-blur-sm rounded-lg px-2.5 py-1.5">
                <Bath className="w-3.5 h-3.5" /> {property.bathrooms}
              </span>
              <span className="flex items-center gap-1 bg-black/30 backdrop-blur-sm rounded-lg px-2.5 py-1.5">
                <Maximize className="w-3.5 h-3.5" /> {property.area?.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-5">
            <div className="flex items-center gap-1.5 text-warm-gray text-xs mb-2">
              <MapPin className="w-3.5 h-3.5 text-teal shrink-0" />
              <span className="truncate">{property.address}, {property.city}</span>
            </div>
            <h3 className="font-display text-xl font-semibold text-charcoal group-hover:text-teal transition-colors line-clamp-1">
              {property.title}
            </h3>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}


/* ════════════════════════════════════════════════════════
   HOME PAGE
   ════════════════════════════════════════════════════════ */
export default function Home() {
  const heroRef       = useRef(null)
  const statsRef      = useRef(null)
  const parallaxRef   = useRef(null)
  const servicesRef   = useRef(null)
  const navigate      = useNavigate()

  const [heroSlide, setHeroSlide]   = useState(0)
  const [searchType, setSearchType] = useState('BUY')
  const [searchQuery, setSearchQuery] = useState('')
  const [testimonialIndex, setTestimonialIndex] = useState(0)
  const [featuredProperties, setFeaturedProperties] = useState([])
  const [recentProperties, setRecentProperties]     = useState([])
  const [typeCounts, setTypeCounts] = useState({ BUY: 0, RENT: 0, COMMERCIAL: 0 })

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroScale   = useTransform(scrollYProgress, [0, 1], [1, 1.15])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  /* ── Data fetching ── */
  useEffect(() => {
    Promise.all([
      api.get('/properties?featured=true&limit=6'),
      api.get('/properties?limit=8&sort=createdAt'),
      api.get('/properties?type=BUY&limit=1'),
      api.get('/properties?type=RENT&limit=1'),
      api.get('/properties?type=COMMERCIAL&limit=1'),
    ]).then(([featRes, recentRes, buyRes, rentRes, commRes]) => {
      setFeaturedProperties(featRes.data.properties || [])
      setRecentProperties(recentRes.data.properties || [])
      setTypeCounts({
        BUY:        buyRes.data.total  || 0,
        RENT:       rentRes.data.total || 0,
        COMMERCIAL: commRes.data.total || 0,
      })
    }).catch(err => console.error('Home fetch error:', err))
  }, [])

  /* ── Hero slideshow ── */
  useEffect(() => {
    const t = setInterval(() => setHeroSlide(p => (p + 1) % heroSlides.length), 6000)
    return () => clearInterval(t)
  }, [])

  /* ── GSAP parallax on stats ── */
  useEffect(() => {
    if (!parallaxRef.current || !statsRef.current) return
    const ctx = gsap.context(() => {
      gsap.to(parallaxRef.current, {
        yPercent: -20,
        ease: 'none',
        scrollTrigger: { trigger: statsRef.current, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    })
    return () => ctx.revert()
  }, [])

  /* ── GSAP section reveals ── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.gsap-fade-up').forEach(el => {
        gsap.fromTo(el,
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' } }
        )
      })
    })
    return () => ctx.revert()
  }, [])

  /* ── Testimonial auto-cycle ── */
  useEffect(() => {
    const t = setInterval(() => setTestimonialIndex(p => (p + 1) % sampleTestimonials.length), 5000)
    return () => clearInterval(t)
  }, [])

  /* ── Search handler ── */
  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/properties?type=${searchType}${searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ''}`)
  }

  const propertyTypes = [
    { type: 'BUY',        icon: HomeIcon,  label: 'Buy a Home',       desc: 'Luxury villas, penthouses & apartments',  img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80' },
    { type: 'RENT',       icon: Key,       label: 'Rent a Property',  desc: 'Premium rentals in prime locations',        img: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=600&q=80' },
    { type: 'COMMERCIAL', icon: Building2, label: 'Commercial Space', desc: 'Grade-A offices and retail spaces',         img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&q=80' },
  ]

  const whyFeatures = [
    { icon: ShieldCheck, title: 'RERA Certified',       desc: 'Fully licensed and regulated by Dubai\'s Real Estate Regulatory Agency' },
    { icon: Globe,       title: 'Global Network',       desc: 'Connected to international buyers and sellers across 50+ countries' },
    { icon: Award,       title: '15+ Years Experience', desc: 'Deep market knowledge built over a decade of Dubai real estate' },
    { icon: Users,       title: 'Dedicated Team',       desc: 'Personal agent assigned to guide you through every step' },
  ]

  return (
    <div className="overflow-hidden">

      {/* ═══════════════════════════════════════════
          HERO — Full-screen slideshow with parallax
         ═══════════════════════════════════════════ */}
      <section ref={heroRef} className="relative h-screen min-h-[750px] flex items-center justify-center">
        {/* Slideshow background */}
        <AnimatePresence mode="sync">
          <motion.div
            key={heroSlide}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            <motion.img
              style={{ scale: heroScale }}
              src={heroSlides[heroSlide].src}
              alt={heroSlides[heroSlide].alt}
              className="w-full h-full object-cover will-change-transform"
            />
          </motion.div>
        </AnimatePresence>

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70 z-[1]" />

        {/* Slide indicators */}
        <div className="absolute bottom-32 right-8 z-20 flex flex-col gap-2">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroSlide(i)}
              className={`w-2 rounded-full transition-all duration-500 ${
                i === heroSlide ? 'h-10 bg-gold' : 'h-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>

        {/* Hero content */}
        <motion.div style={{ opacity: heroOpacity }} className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10">
          <div className="max-w-3xl">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="flex items-center gap-3 mb-8"
            >
              <div className="h-px w-12 bg-gold" />
              <span className="text-gold text-sm font-semibold uppercase tracking-[0.25em]">
                Dubai's Premier Real Estate
              </span>
            </motion.div>

            {/* Headline — word stagger */}
            <motion.h1
              variants={wordContainer}
              initial="hidden"
              animate="visible"
              className="font-display text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold text-white leading-[1.05] mb-8"
              style={{ perspective: '600px' }}
            >
              {['Find', 'Your', 'Dream'].map((w, i) => (
                <motion.span key={i} variants={wordVariant} className="inline-block" style={{ marginRight: '0.25em' }}>
                  {w}
                </motion.span>
              ))}
              <br className="hidden sm:block" />
              <motion.span variants={wordVariant} className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-gold-light to-gold" style={{ marginRight: '0.25em' }}>
                Property
              </motion.span>
              {['in', 'Dubai'].map((w, i) => (
                <motion.span key={`b-${i}`} variants={wordVariant} className="inline-block" style={{ marginRight: i === 0 ? '0.25em' : '0' }}>
                  {w}
                </motion.span>
              ))}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.9 }}
              className="text-white/75 text-lg lg:text-xl max-w-xl mb-12 leading-relaxed"
            >
              Exceptional homes, premium offices, and exclusive investments curated by Dubai's most trusted consultants.
            </motion.p>

            {/* Search bar */}
            <motion.form
              onSubmit={handleSearch}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.1 }}
              className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/15 p-3 max-w-2xl shadow-2xl"
            >
              {/* Tabs */}
              <div className="flex gap-1 mb-3">
                {['BUY', 'RENT', 'COMMERCIAL'].map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSearchType(t)}
                    className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                      searchType === t
                        ? 'bg-teal text-white shadow-md shadow-teal/30'
                        : 'text-white/60 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {t === 'BUY' ? 'Buy' : t === 'RENT' ? 'Rent' : 'Commercial'}
                  </button>
                ))}
              </div>
              {/* Input row */}
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-3 px-5 py-3.5 bg-white rounded-xl">
                  <Search className="w-5 h-5 text-warm-gray shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search by location, community, or property name..."
                    className="w-full bg-transparent outline-none text-charcoal placeholder-warm-gray-light text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-7 py-3.5 bg-gradient-to-r from-teal to-teal-dark text-white font-semibold rounded-xl hover:shadow-glow-teal transition-all duration-300 whitespace-nowrap text-sm flex items-center gap-2"
                >
                  Search <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.form>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
        >
          <span className="text-white/30 text-[10px] uppercase tracking-[0.25em]">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-6 h-10 rounded-full border border-white/20 flex items-start justify-center p-1.5"
          >
            <div className="w-1.5 h-2.5 rounded-full bg-gold/70" />
          </motion.div>
        </motion.div>
      </section>


      {/* ═══════════════════════════════════════════
          FLOATING STATS BAR
         ═══════════════════════════════════════════ */}
      <section className="relative z-20 -mt-16 mb-8">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl shadow-large p-8 grid grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {[
              { label: 'Properties Sold', val: '1,200+', color: 'text-teal' },
              { label: 'Happy Clients', val: '850+', color: 'text-gold' },
              { label: 'Years Experience', val: '15+', color: 'text-rose' },
              { label: 'Expert Agents', val: '40+', color: 'text-sage' },
            ].map(({ label, val, color }, i) => (
              <div key={i} className="text-center">
                <div className={`font-display text-4xl lg:text-5xl font-bold ${color}`}>{val}</div>
                <div className="text-warm-gray text-sm mt-1 font-medium">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════
          FEATURED PROPERTIES
         ═══════════════════════════════════════════ */}
      <section className="py-24 bg-ivory">
        <div className="max-w-7xl mx-auto px-6">
          <div className="gsap-fade-up flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="h-px w-8 bg-teal" />
                <span className="text-teal text-sm font-semibold uppercase tracking-[0.2em]">Our Collection</span>
              </div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold text-charcoal">Featured Properties</h2>
            </div>
            <Link
              to="/properties"
              className="flex items-center gap-2 text-teal font-semibold hover:gap-3 transition-all group text-sm"
            >
              View All Properties
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {featuredProperties.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden bg-white shadow-soft animate-pulse">
                  <div className="h-72 bg-sand/40" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 bg-sand/40 rounded w-1/2" />
                    <div className="h-5 bg-sand/30 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProperties.slice(0, 6).map((property, i) => (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ delay: i * 0.1, duration: 0.5, ease: [0.0, 0.0, 0.2, 1] }}
                >
                  <PropertyCard property={property} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>


      {/* ═══════════════════════════════════════════
          EXPLORE BY TYPE — Interactive cards
         ═══════════════════════════════════════════ */}
      <section className="py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-6">
          <div className="gsap-fade-up text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-rose" />
              <span className="text-rose text-sm font-semibold uppercase tracking-[0.2em]">What We Offer</span>
              <div className="h-px w-8 bg-rose" />
            </div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-charcoal">Explore by Type</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {propertyTypes.map(({ type, icon: Icon, label, desc, img }, i) => (
              <motion.div
                key={type}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                whileHover={{ y: -10 }}
              >
                <Link to={`/properties?type=${type}`} className="group block relative rounded-3xl overflow-hidden h-[420px] shadow-medium hover:shadow-large transition-shadow duration-500">
                  <img
                    src={img}
                    alt={label}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Content */}
                  <div className="absolute bottom-0 left-0 right-0 p-8">
                    <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20 group-hover:bg-teal/80 transition-colors duration-300">
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white mb-2">{label}</h3>
                    <p className="text-white/70 text-sm mb-4">{desc}</p>
                    <div className="flex items-center justify-between">
                      <span className="px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white/90 text-xs font-semibold border border-white/15">
                        {typeCounts[type]} Properties
                      </span>
                      <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white group-hover:bg-teal transition-colors duration-300">
                        <ArrowRight className="w-5 h-5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════
          CINEMATIC PARALLAX STATS
         ═══════════════════════════════════════════ */}
      <section ref={statsRef} className="relative py-32 overflow-hidden">
        <img
          ref={parallaxRef}
          src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1920&q=80"
          alt=""
          className="absolute left-0 right-0 w-full object-cover pointer-events-none"
          style={{ top: '-100px', height: 'calc(100% + 200px)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-teal-dark/90 to-charcoal/85" />

        <div className="relative max-w-7xl mx-auto px-6 text-center">
          <div className="gsap-fade-up mb-16">
            <span className="text-gold/80 text-sm font-semibold uppercase tracking-[0.25em]">By The Numbers</span>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mt-3">A Legacy of Excellence</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
            {companyStats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.6 }}
              >
                <StatCounter {...stat} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════
          WHY CHOOSE US — Split layout
         ═══════════════════════════════════════════ */}
      <section className="py-24 bg-ivory">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Image side with floating elements */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              <div className="rounded-3xl overflow-hidden shadow-large">
                <img
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80"
                  alt="Luxury interior"
                  className="w-full h-[550px] object-cover"
                />
              </div>
              {/* Floating review card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="absolute -bottom-6 -right-6 lg:-right-10 bg-white rounded-2xl p-5 shadow-large max-w-[240px] border border-sand/30"
              >
                <div className="flex items-center gap-1 mb-2">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-gold text-gold" />)}
                </div>
                <p className="text-sm text-warm-gray leading-relaxed">"The best real estate experience we've ever had."</p>
                <p className="text-xs text-teal font-semibold mt-2">— Michael T., Palm Jumeirah</p>
              </motion.div>
              {/* Decorative element */}
              <div className="absolute -top-6 -left-6 w-32 h-32 rounded-3xl bg-gradient-to-br from-teal/10 to-sage/10 -z-10" />
            </motion.div>

            {/* Text side */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px w-8 bg-gold" />
                <span className="text-gold text-sm font-semibold uppercase tracking-[0.2em]">Why ClickAI</span>
              </div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold text-charcoal mb-6 leading-tight">
                Your Trusted Partner in{' '}
                <span className="gradient-text-gold">Luxury Real Estate</span>
              </h2>
              <p className="text-warm-gray text-lg leading-relaxed mb-10">
                With over 15 years in Dubai's property market, we combine deep local knowledge with global expertise to deliver exceptional results for every client.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {whyFeatures.map(({ icon: Icon, title, desc }, i) => (
                  <motion.div
                    key={i}
                    className="group p-5 rounded-2xl border border-sand/50 bg-white/50 hover:bg-white hover:shadow-soft hover:border-teal/20 transition-all duration-300"
                    whileHover={{ y: -2 }}
                  >
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal/10 to-sage/10 flex items-center justify-center mb-3 group-hover:from-teal group-hover:to-teal-dark transition-all duration-300">
                      <Icon className="w-5 h-5 text-teal group-hover:text-white transition-colors" />
                    </div>
                    <h4 className="font-semibold text-charcoal mb-1 text-sm">{title}</h4>
                    <p className="text-xs text-warm-gray leading-relaxed">{desc}</p>
                  </motion.div>
                ))}
              </div>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 mt-8 px-7 py-3.5 bg-gradient-to-r from-teal to-teal-dark text-white font-semibold rounded-xl hover:shadow-glow-teal hover:-translate-y-0.5 transition-all duration-300"
              >
                Learn More <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════
          TESTIMONIALS — Cinematic carousel
         ═══════════════════════════════════════════ */}
      <section className="py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-6">
          <div className="gsap-fade-up text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-sage" />
              <span className="text-sage text-sm font-semibold uppercase tracking-[0.2em]">Client Stories</span>
              <div className="h-px w-8 bg-sage" />
            </div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-charcoal">What Our Clients Say</h2>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative bg-white rounded-3xl shadow-medium p-10 lg:p-14">
              <Quote className="absolute top-8 left-8 w-12 h-12 text-teal/8" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={testimonialIndex}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.4 }}
                  className="text-center"
                >
                  <img
                    src={sampleTestimonials[testimonialIndex].avatar}
                    alt={sampleTestimonials[testimonialIndex].name}
                    className="w-20 h-20 rounded-full object-cover mx-auto mb-8 ring-4 ring-sand/50 shadow-medium"
                  />
                  <p className="font-display text-xl lg:text-2xl text-charcoal italic leading-relaxed mb-8 max-w-2xl mx-auto">
                    "{sampleTestimonials[testimonialIndex].text}"
                  </p>
                  <div className="flex items-center gap-1 justify-center mb-3">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-gold text-gold" />)}
                  </div>
                  <h4 className="font-semibold text-charcoal text-lg">{sampleTestimonials[testimonialIndex].name}</h4>
                  <p className="text-warm-gray text-sm">{sampleTestimonials[testimonialIndex].role}</p>
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex items-center justify-center gap-4 mt-10">
                <button
                  onClick={() => setTestimonialIndex(p => p === 0 ? sampleTestimonials.length - 1 : p - 1)}
                  className="w-11 h-11 rounded-full border border-sand-dark/40 flex items-center justify-center text-warm-gray hover:border-teal hover:text-teal hover:bg-teal/5 transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex gap-2">
                  {sampleTestimonials.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setTestimonialIndex(i)}
                      className={`h-2.5 rounded-full transition-all duration-300 ${
                        i === testimonialIndex ? 'bg-teal w-8' : 'bg-sand-dark w-2.5 hover:bg-warm-gray'
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => setTestimonialIndex(p => (p + 1) % sampleTestimonials.length)}
                  className="w-11 h-11 rounded-full border border-sand-dark/40 flex items-center justify-center text-warm-gray hover:border-teal hover:text-teal hover:bg-teal/5 transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════
          CTA — Full-width cinematic
         ═══════════════════════════════════════════ */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=80"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/90 to-teal-dark/80" />
        </div>

        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="font-display text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Ready to Find Your
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-light to-gold">
                Perfect Property?
              </span>
            </h2>
            <p className="text-white/70 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
              Let our expert team guide you through Dubai's finest properties. Whether buying, renting, or investing — we're here to help.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/properties"
                className="px-8 py-4 bg-white text-teal-dark font-bold rounded-xl shadow-large hover:shadow-glow-teal hover:-translate-y-1 transition-all duration-300 text-lg inline-flex items-center gap-2"
              >
                Browse Properties <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/contact"
                className="px-8 py-4 border-2 border-white/40 hover:border-white text-white font-semibold rounded-xl transition-all duration-300 text-lg inline-flex items-center gap-2 hover:-translate-y-1"
              >
                <Phone className="w-5 h-5" /> Schedule a Call
              </Link>
            </div>
          </motion.div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════
          TRUSTED BY — Developer logos marquee
         ═══════════════════════════════════════════ */}
      <section className="py-16 bg-ivory border-t border-sand/30">
        <p className="text-center text-warm-gray-light text-xs uppercase tracking-[0.25em] font-medium mb-10">
          Trusted by Leading Developers
        </p>
        <div className="relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-ivory to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-ivory to-transparent z-10 pointer-events-none" />
          <div className="animate-marquee flex items-center gap-20 whitespace-nowrap">
            {['Emaar', 'DAMAC', 'Nakheel', 'Meraas', 'Dubai Properties', 'Sobha', 'Azizi', 'DEYAAR',
              'Emaar', 'DAMAC', 'Nakheel', 'Meraas', 'Dubai Properties', 'Sobha', 'Azizi', 'DEYAAR'].map((name, i) => (
              <span
                key={i}
                className="font-display text-3xl font-bold text-sand-dark/40 hover:text-teal/50 transition-colors duration-300 select-none cursor-default"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}
