import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, Users, TrendingUp, Building2 } from 'lucide-react'
import AnimatedSection from '@/components/common/AnimatedSection'

gsap.registerPlugin(ScrollTrigger)

const stats = [
  { value: 500, suffix: '+', label: 'Properties Sold', icon: Building2 },
  { value: 15, suffix: '+', label: 'Years of Excellence', icon: Award },
  { value: 1200, suffix: '+', label: 'Happy Clients', icon: Users },
  { value: 2, suffix: 'B+', label: 'AED in Sales', icon: TrendingUp, prefix: 'AED ' },
]

const values = [
  {
    title: 'Integrity First',
    description:
      "Every transaction is conducted with absolute transparency. We believe that trust, once earned, is the foundation of lasting relationships and sustainable success in Dubai's competitive market.",
    icon: '◈',
  },
  {
    title: 'Market Mastery',
    description:
      "With 15 years of deep market intelligence, we navigate Dubai's ever-evolving real estate landscape with precision — offering clients unparalleled insight into emerging opportunities.",
    icon: '◇',
  },
  {
    title: 'Bespoke Service',
    description:
      'From Palm Jumeirah penthouses to Downtown investment studios, every client receives a fully tailored experience designed around their unique vision, timeline, and lifestyle goals.',
    icon: '◆',
  },
]

function StatCounter({ value, suffix, prefix, label, icon: Icon }) {
  const numRef = useRef(null)
  const wrapRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const obj = { val: 0 }
      gsap.to(obj, {
        val: value,
        duration: 2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top 80%',
          once: true,
        },
        onUpdate() {
          if (numRef.current) {
            numRef.current.textContent =
              (prefix || '') + Math.round(obj.val).toLocaleString() + suffix
          }
        },
      })
    }, wrapRef)
    return () => ctx.revert()
  }, [value, suffix, prefix])

  return (
    <div ref={wrapRef} className="flex flex-col items-center text-center group">
      <div className="w-16 h-16 rounded-2xl bg-teal/10 flex items-center justify-center mb-5 group-hover:bg-teal/20 transition-colors duration-300">
        <Icon size={28} className="text-teal" />
      </div>
      <div
        ref={numRef}
        className="font-display text-5xl lg:text-6xl font-semibold text-charcoal mb-2"
      >
        0
      </div>
      <p className="font-body text-warm-gray text-sm uppercase tracking-widest">{label}</p>
    </div>
  )
}

export default function About() {
  const heroRef = useRef(null)
  const heroImgRef = useRef(null)
  const storyImgRef = useRef(null)
  const storyContainerRef = useRef(null)
  const valuesRef = useRef(null)
  const textRevealRef = useRef(null)

  const heroText = "Defining Dubai's Luxury Real Estate Standard"
  const words = heroText.split(' ')
  const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
  const word = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.0, 0.0, 0.2, 1] } },
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero parallax
      gsap.to(heroImgRef.current, {
        yPercent: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      // Story image parallax
      gsap.to(storyImgRef.current, {
        yPercent: -15,
        ease: 'none',
        scrollTrigger: {
          trigger: storyContainerRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })

      // Text reveal lines
      const lines = textRevealRef.current?.querySelectorAll('.reveal-line')
      if (lines?.length) {
        gsap.fromTo(
          lines,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: textRevealRef.current,
              start: 'top 75%',
            },
          }
        )
      }

      // Values 3D entrance
      const cards = valuesRef.current?.querySelectorAll('.value-card')
      if (cards?.length) {
        gsap.fromTo(
          cards,
          { opacity: 0, rotateY: 15, z: -100, transformPerspective: 1000 },
          {
            opacity: 1,
            rotateY: 0,
            z: 0,
            duration: 0.9,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: valuesRef.current,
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
        className="relative h-[90vh] min-h-[640px] overflow-hidden flex items-center"
      >
        <div ref={heroImgRef} className="absolute inset-0 scale-110">
          <img
            src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1920&q=80"
            alt="Dubai skyline"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/50 to-charcoal/80" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-body text-teal-light text-sm uppercase tracking-[0.25em] mb-6"
          >
            Our Story
          </motion.p>

          <motion.h1
            variants={container}
            initial="hidden"
            animate="show"
            className="font-display text-5xl md:text-6xl lg:text-7xl xl:text-8xl text-white font-light leading-none max-w-4xl mb-8"
          >
            {words.map((w, i) => (
              <motion.span key={i} variants={word} className="inline-block">
                {w}&nbsp;
              </motion.span>
            ))}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="font-body text-white/70 text-lg max-w-xl leading-relaxed"
          >
            Since 2009, ClickAI Real Estate has been the trusted name for discerning buyers,
            investors, and families seeking excellence in Dubai's property market.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="font-body text-white/50 text-xs uppercase tracking-widest">Scroll</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/50 to-transparent" />
        </motion.div>
      </section>

      {/* ── Our Story ── */}
      <section ref={storyContainerRef} className="py-24 lg:py-36 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            {/* Image */}
            <div className="relative order-2 lg:order-1">
              <div className="relative overflow-hidden rounded-3xl aspect-[4/5]">
                <div ref={storyImgRef} className="absolute inset-0 scale-125">
                  <img
                    src="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80"
                    alt="Dubai Marina at sunset"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 bg-teal text-white rounded-2xl px-8 py-6 shadow-large">
                <div className="font-display text-4xl font-semibold">15+</div>
                <div className="font-body text-teal-light/80 text-xs uppercase tracking-widest mt-1">
                  Years of Trust
                </div>
              </div>
            </div>

            {/* Text */}
            <div ref={textRevealRef} className="order-1 lg:order-2">
              <div className="reveal-line">
                <span className="font-body text-teal text-sm uppercase tracking-[0.25em]">
                  Our Story
                </span>
                <div className="w-12 h-px bg-teal mt-3 mb-8" />
              </div>
              <h2 className="reveal-line font-display text-4xl lg:text-5xl xl:text-6xl text-charcoal font-light leading-tight mb-8">
                Built on Vision,
                <br />
                <em>Anchored in Trust</em>
              </h2>
              <p className="reveal-line font-body text-warm-gray text-lg leading-relaxed mb-6">
                ClickAI Real Estate was founded with a single conviction: that every person deserves
                access to Dubai's most exceptional properties — guided by advisors who put their
                interests first. What began as a boutique brokerage in Downtown Dubai has grown into
                one of the emirate's most respected real estate firms.
              </p>
              <p className="reveal-line font-body text-warm-gray leading-relaxed mb-10">
                We have navigated market cycles, welcomed thousands of families to their new homes,
                and helped astute investors build significant wealth. Our story is one of continuous
                growth rooted in unwavering integrity — and it's far from over.
              </p>
              <div className="reveal-line">
                <Link
                  to="/properties"
                  className="inline-flex items-center gap-3 bg-gradient-to-r from-teal to-teal-dark text-white px-8 py-4 rounded-xl font-semibold hover:shadow-glow-teal transition-all duration-300 font-body"
                >
                  Explore Properties
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-24 lg:py-32 bg-cream">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <AnimatedSection className="text-center mb-16">
            <span className="font-body text-teal text-sm uppercase tracking-[0.25em]">
              By The Numbers
            </span>
            <div className="w-12 h-px bg-teal mx-auto mt-3 mb-6" />
            <h2 className="font-display text-4xl lg:text-5xl text-charcoal font-light">
              A Legacy of <em>Achievement</em>
            </h2>
          </AnimatedSection>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
            {stats.map((stat) => (
              <StatCounter key={stat.label} {...stat} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="py-24 lg:py-36 bg-ivory">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <AnimatedSection className="text-center mb-16">
            <span className="font-body text-teal text-sm uppercase tracking-[0.25em]">
              What We Stand For
            </span>
            <div className="w-12 h-px bg-teal mx-auto mt-3 mb-6" />
            <h2 className="font-display text-4xl lg:text-5xl text-charcoal font-light">
              Our Core <em>Values</em>
            </h2>
          </AnimatedSection>

          <div ref={valuesRef} className="grid md:grid-cols-3 gap-8">
            {values.map((v) => (
              <div
                key={v.title}
                className="value-card bg-cream border border-sand/40 rounded-3xl p-10 hover:shadow-medium transition-all duration-500 group"
              >
                <div className="text-4xl text-teal mb-6 group-hover:scale-110 transition-transform duration-300">
                  {v.icon}
                </div>
                <h3 className="font-display text-2xl text-charcoal font-medium mb-4">{v.title}</h3>
                <p className="font-body text-warm-gray leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Team teaser ── */}
      <section className="py-24 lg:py-32 bg-charcoal overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <AnimatedSection>
              <span className="font-body text-teal-light text-sm uppercase tracking-[0.25em]">
                The People
              </span>
              <div className="w-12 h-px bg-teal-light mt-3 mb-8" />
              <h2 className="font-display text-4xl lg:text-5xl xl:text-6xl text-white font-light leading-tight mb-6">
                Meet the Minds
                <br />
                <em className="text-teal-light">Behind Every Deal</em>
              </h2>
              <p className="font-body text-white/60 text-lg leading-relaxed mb-10">
                Our team of multilingual property specialists brings together decades of combined
                experience across Dubai's most coveted communities — from Palm Jumeirah to Emirates
                Hills.
              </p>
              <Link
                to="/agents"
                className="inline-flex items-center gap-3 border border-teal/30 text-teal-light px-8 py-4 rounded-xl hover:bg-teal hover:text-white transition-all duration-300 font-body font-semibold"
              >
                Meet Our Agents
                <ArrowRight size={18} />
              </Link>
            </AnimatedSection>

            <AnimatedSection direction="left" delay={0.2}>
              <div className="grid grid-cols-2 gap-4">
                {[
                  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
                  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
                  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
                  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80',
                ].map((src, i) => (
                  <div
                    key={i}
                    className={`overflow-hidden rounded-2xl ${i % 2 === 1 ? 'mt-6' : ''}`}
                  >
                    <img
                      src={src}
                      alt="Team member"
                      className="w-full aspect-[3/4] object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                ))}
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </div>
  )
}
