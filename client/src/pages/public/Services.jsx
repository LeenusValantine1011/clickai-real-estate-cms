import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'
import {
  Home,
  Key,
  Building2,
  TrendingUp,
  BarChart3,
  MapPin,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react'
import AnimatedSection from '@/components/common/AnimatedSection'

gsap.registerPlugin(ScrollTrigger)

const services = [
  {
    icon: Home,
    title: 'Property Sales',
    description:
      "Whether you're listing a family villa or acquiring a luxury penthouse, our sales team delivers results. We market your property across premium platforms and leverage our extensive buyer network to achieve the best possible outcome.",
    highlights: ['Exclusive listing packages', 'Professional photography & staging', 'Global buyer network'],
    gradient: 'from-teal to-teal-dark',
    accent: '#0D7377',
  },
  {
    icon: Key,
    title: 'Luxury Rentals',
    description:
      "Access Dubai's most prestigious rental properties — from beachfront apartments on JBR to private compounds in Al Barari. Our rental specialists match lifestyles to addresses with precision.",
    highlights: ['Curated long & short-term options', 'Tenant screening & vetting', 'Lease negotiation support'],
    gradient: 'from-gold to-terracotta',
    accent: '#D4A853',
  },
  {
    icon: Building2,
    title: 'Property Management',
    description:
      "Maximise your return on investment without the headaches. Our property management division handles everything from tenant placement and rent collection to maintenance coordination and regulatory compliance.",
    highlights: ['Full-service management', 'Monthly financial reporting', 'Maintenance & repairs'],
    gradient: 'from-sage to-teal',
    accent: '#7A9E7E',
  },
  {
    icon: TrendingUp,
    title: 'Investment Advisory',
    description:
      "Dubai's real estate market offers exceptional yields for those who know where to look. Our investment advisors provide data-driven analysis on emerging hotspots, expected returns, and optimal entry timing.",
    highlights: ['Portfolio strategy', 'ROI analysis & forecasting', 'Off-market opportunities'],
    gradient: 'from-rose to-rose-dark',
    accent: '#B5485F',
  },
  {
    icon: BarChart3,
    title: 'Off-Plan Projects',
    description:
      "Gain early access to Dubai's most anticipated developments before they reach the public market. We partner directly with Emaar, DAMAC, Sobha, and Nakheel to bring you exclusive off-plan inventory.",
    highlights: ["Tier-1 developer partnerships", 'Exclusive pre-launch pricing', 'Payment plan guidance'],
    gradient: 'from-terracotta to-rose',
    accent: '#C4704B',
  },
  {
    icon: MapPin,
    title: 'Relocation Services',
    description:
      "Moving to Dubai? Our white-glove relocation service covers everything — school searches, neighbourhood orientation, temporary accommodation, and ongoing concierge support to ensure a seamless transition.",
    highlights: ['End-to-end relocation support', 'School & community guides', 'Visa & PRO assistance'],
    gradient: 'from-teal-light to-sage',
    accent: '#15999E',
  },
]

const whyUs = [
  'RERA-certified property consultants',
  'Multilingual team — Arabic, English, Russian, Hindi',
  'Exclusive access to off-market listings',
  'Transparent, no-hidden-fees structure',
  'Average 18-day time-to-sale record',
  'Post-sale concierge & community support',
]

export default function Services() {
  const heroRef = useRef(null)
  const parallaxBgRef = useRef(null)
  const whySectionRef = useRef(null)
  const cardsRef = useRef(null)

  const heroWords = 'Comprehensive Real Estate Services Built for Dubai'.split(' ')
  const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
  const word = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.0, 0.0, 0.2, 1] } },
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Why Choose Us parallax background
      gsap.to(parallaxBgRef.current, {
        yPercent: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: whySectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })

      // Service cards 3D entrance
      const cards = cardsRef.current?.querySelectorAll('.service-card')
      if (cards?.length) {
        gsap.fromTo(
          cards,
          { opacity: 0, rotateY: 15, z: -100, transformPerspective: 1000 },
          {
            opacity: 1,
            rotateY: 0,
            z: 0,
            duration: 0.85,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: cardsRef.current,
              start: 'top 75%',
            },
          }
        )
      }
    })
    return () => ctx.revert()
  }, [])

  return (
    <div className="bg-ivory">
      {/* ── Hero ── */}
      <section
        ref={heroRef}
        className="relative min-h-[75vh] bg-charcoal flex items-center overflow-hidden"
      >
        {/* Background texture */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1583416750470-965b2707b355?w=1920&q=80"
            alt="Dubai properties"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-charcoal via-charcoal/95 to-teal-dark/80" />
        </div>

        {/* Decorative lines */}
        <div className="absolute top-0 left-0 w-px h-full bg-teal/10" style={{ left: '8%' }} />
        <div className="absolute top-0 left-0 w-px h-full bg-teal/5" style={{ left: '92%' }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-32 lg:py-40">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-body text-teal-light text-sm uppercase tracking-[0.25em] mb-6"
          >
            What We Do
          </motion.p>

          <motion.h1
            variants={container}
            initial="hidden"
            animate="show"
            className="font-display text-5xl md:text-6xl lg:text-7xl text-white font-light leading-none max-w-4xl mb-8"
          >
            {heroWords.map((w, i) => (
              <motion.span key={i} variants={word} className="inline-block">
                {w}&nbsp;
              </motion.span>
            ))}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="font-body text-white/60 text-lg max-w-2xl leading-relaxed"
          >
            From your first property search to portfolio management at scale, ClickAI Real Estate
            delivers every service with the discretion and expertise that Dubai's finest clients
            expect.
          </motion.p>
        </div>
      </section>

      {/* ── Services Grid ── */}
      <section className="py-24 lg:py-36 bg-ivory">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <AnimatedSection className="text-center mb-20">
            <span className="font-body text-teal text-sm uppercase tracking-[0.25em]">
              Our Services
            </span>
            <div className="w-12 h-px bg-teal mx-auto mt-3 mb-6" />
            <h2 className="font-display text-4xl lg:text-5xl text-charcoal font-light">
              Everything You Need,
              <br />
              <em>Under One Roof</em>
            </h2>
          </AnimatedSection>

          <div ref={cardsRef} className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((svc) => {
              const Icon = svc.icon
              return (
                <div
                  key={svc.title}
                  className="service-card group bg-cream border border-sand/40 rounded-3xl p-8 hover:shadow-large transition-all duration-500 hover:-translate-y-1"
                >
                  {/* Icon */}
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${svc.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon size={24} className="text-white" />
                  </div>

                  <h3 className="font-display text-2xl text-charcoal font-medium mb-3">
                    {svc.title}
                  </h3>
                  <p className="font-body text-warm-gray text-sm leading-relaxed mb-6">
                    {svc.description}
                  </p>

                  <ul className="space-y-2">
                    {svc.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2 font-body text-sm text-charcoal">
                        <CheckCircle2 size={14} style={{ color: svc.accent }} className="shrink-0" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Why Choose Us (parallax) ── */}
      <section ref={whySectionRef} className="relative py-24 lg:py-36 overflow-hidden">
        <div ref={parallaxBgRef} className="absolute inset-0 scale-110">
          <img
            src="https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1920&q=80"
            alt="Dubai real estate"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-charcoal/85" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <AnimatedSection>
              <span className="font-body text-teal-light text-sm uppercase tracking-[0.25em]">
                Why ClickAI
              </span>
              <div className="w-12 h-px bg-teal-light mt-3 mb-8" />
              <h2 className="font-display text-4xl lg:text-5xl xl:text-6xl text-white font-light leading-tight mb-6">
                The Standard Others
                <br />
                <em className="text-teal-light">Measure Against</em>
              </h2>
              <p className="font-body text-white/60 text-lg leading-relaxed">
                In a market as dynamic as Dubai, the right advisor makes all the difference. Our
                commitment to excellence, market knowledge, and client-first approach sets us apart
                at every price point.
              </p>
            </AnimatedSection>

            <AnimatedSection direction="left" delay={0.2}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {whyUs.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl p-5"
                  >
                    <div className="w-5 h-5 rounded-full bg-teal/20 flex items-center justify-center shrink-0 mt-0.5">
                      <div className="w-2 h-2 rounded-full bg-teal" />
                    </div>
                    <p className="font-body text-white/80 text-sm leading-snug">{item}</p>
                  </div>
                ))}
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 lg:py-32 bg-cream">
        <div className="max-w-4xl mx-auto px-6 lg:px-12 text-center">
          <AnimatedSection>
            <span className="font-body text-teal text-sm uppercase tracking-[0.25em]">
              Ready to Begin?
            </span>
            <div className="w-12 h-px bg-teal mx-auto mt-3 mb-8" />
            <h2 className="font-display text-4xl lg:text-5xl xl:text-6xl text-charcoal font-light leading-tight mb-6">
              Let's Find Your
              <br />
              <em>Perfect Property</em>
            </h2>
            <p className="font-body text-warm-gray text-lg max-w-xl mx-auto leading-relaxed mb-12">
              Whether you're buying, renting, or investing, our specialists are ready to guide you
              through every step of the journey.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/contact"
                className="inline-flex items-center gap-3 bg-gradient-to-r from-teal to-teal-dark text-white px-8 py-4 rounded-xl font-semibold hover:shadow-glow-teal transition-all duration-300 font-body"
              >
                Talk to an Expert
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/properties"
                className="inline-flex items-center gap-3 border border-teal/30 text-teal px-8 py-4 rounded-xl hover:bg-teal hover:text-white transition-all duration-300 font-body font-semibold"
              >
                Browse Properties
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </div>
  )
}
