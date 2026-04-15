import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'
import { Phone, Mail, Building2, ArrowRight } from 'lucide-react'
import { FaInstagram, FaLinkedinIn } from 'react-icons/fa6'
import api from '@/lib/api'
import { getImageUrl } from '@/lib/utils'
import AnimatedSection from '@/components/common/AnimatedSection'

gsap.registerPlugin(ScrollTrigger)

const FALLBACK_AVATARS = [
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80',
]

function AgentCard({ agent, index }) {
  const avatar =
    agent.avatar
      ? getImageUrl(agent.avatar)
      : FALLBACK_AVATARS[index % FALLBACK_AVATARS.length]

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.1, ease: [0.0, 0.0, 0.2, 1] }}
      className="group relative overflow-hidden rounded-3xl bg-cream border border-sand/40 shadow-soft hover:shadow-large transition-all duration-500"
    >
      {/* Photo */}
      <div className="relative overflow-hidden aspect-[3/4]">
        <img
          src={avatar}
          alt={agent.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex flex-col justify-end p-6">
          <div className="flex items-center gap-3 mb-4">
            {agent.linkedin && (
              <a
                href={agent.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-teal transition-colors duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <FaLinkedinIn size={15} />
              </a>
            )}
            {agent.instagram && (
              <a
                href={agent.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-teal transition-colors duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <FaInstagram size={15} />
              </a>
            )}
            {agent.email && (
              <a
                href={`mailto:${agent.email}`}
                className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-teal transition-colors duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <Mail size={15} />
              </a>
            )}
            {agent.phone && (
              <a
                href={`tel:${agent.phone}`}
                className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-teal transition-colors duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <Phone size={15} />
              </a>
            )}
          </div>
          <p className="font-body text-white/70 text-xs leading-relaxed line-clamp-3">
            {agent.bio || "Specialist in Dubai's luxury real estate market."}
          </p>
        </div>

        {/* Always visible gradient at bottom */}
        <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-cream to-transparent pointer-events-none" />
      </div>

      {/* Info */}
      <div className="p-6 pt-4">
        <h3 className="font-display text-xl text-charcoal font-medium leading-tight mb-1">
          {agent.name}
        </h3>
        <p className="font-body text-teal text-xs uppercase tracking-widest mb-3">
          {agent.specialization || 'Property Specialist'}
        </p>

        {typeof agent._count?.properties === 'number' && (
          <div className="flex items-center gap-2 font-body text-warm-gray text-xs">
            <Building2 size={12} className="text-warm-gray-light" />
            {agent._count.properties} active listing{agent._count.properties !== 1 ? 's' : ''}
          </div>
        )}
      </div>
    </motion.div>
  )
}

function AgentSkeleton() {
  return (
    <div className="rounded-3xl bg-cream border border-sand/40 overflow-hidden animate-pulse">
      <div className="aspect-[3/4] bg-sand" />
      <div className="p-6 space-y-3">
        <div className="h-5 w-3/4 bg-sand rounded-lg" />
        <div className="h-3 w-1/2 bg-sand rounded-lg" />
        <div className="h-3 w-1/3 bg-sand rounded-lg" />
      </div>
    </div>
  )
}

export default function Agents() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)

  const heroWords = 'Meet Our Property Specialists'.split(' ')
  const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
  const word = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.0, 0.0, 0.2, 1] } },
  }

  useEffect(() => {
    api
      .get('/agents')
      .then((res) => setAgents(Array.isArray(res.data) ? res.data : []))
      .catch(() => setAgents([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="bg-ivory">
      {/* ── Hero ── */}
      <section className="pt-32 pb-20 bg-gradient-to-b from-cream to-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-body text-teal text-sm uppercase tracking-[0.25em] mb-4"
            >
              Our Team
            </motion.p>
            <div className="w-12 h-px bg-teal mb-8" />

            <motion.h1
              variants={container}
              initial="hidden"
              animate="show"
              className="font-display text-5xl md:text-6xl lg:text-7xl text-charcoal font-light leading-none mb-8"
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
              transition={{ duration: 0.7, delay: 0.9 }}
              className="font-body text-warm-gray text-lg leading-relaxed"
            >
              Every member of our team brings deep local expertise, a passion for property, and a
              commitment to finding exactly the right match for each client's needs.
            </motion.p>
          </div>
        </div>
      </section>

      {/* ── Agents Grid ── */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <AgentSkeleton key={i} />
              ))}
            </div>
          ) : agents.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-6">🏠</div>
              <h3 className="font-display text-2xl text-charcoal font-light mb-3">
                Team profiles coming soon
              </h3>
              <p className="font-body text-warm-gray">
                Our agents are being added to the system.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {agents.map((agent, i) => (
                <AgentCard key={agent.id} agent={agent} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Join CTA ── */}
      <section className="py-24 lg:py-32 bg-charcoal">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <AnimatedSection>
              <span className="font-body text-teal-light text-sm uppercase tracking-[0.25em]">
                Join Our Team
              </span>
              <div className="w-12 h-px bg-teal-light mt-3 mb-8" />
              <h2 className="font-display text-4xl lg:text-5xl xl:text-6xl text-white font-light leading-tight mb-6">
                Build Your Career
                <br />
                <em className="text-teal-light">in Luxury Real Estate</em>
              </h2>
              <p className="font-body text-white/60 text-lg leading-relaxed mb-10">
                We're always looking for talented, driven property professionals to join the ClickAI
                family. If you're passionate about Dubai's real estate market and committed to
                exceptional client service, we'd love to hear from you.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-3 bg-gradient-to-r from-teal to-teal-dark text-white px-8 py-4 rounded-xl font-semibold hover:shadow-glow-teal transition-all duration-300 font-body"
              >
                Apply Now
                <ArrowRight size={18} />
              </Link>
            </AnimatedSection>

            <AnimatedSection direction="left" delay={0.2}>
              <div className="bg-cream/5 border border-white/10 rounded-3xl p-10">
                <div className="space-y-6">
                  {[
                    { label: 'Competitive Commission Structure', desc: 'Industry-leading splits with performance bonuses' },
                    { label: 'Exclusive Listing Access', desc: 'Off-market inventory not available to other agencies' },
                    { label: 'Marketing Support', desc: 'Full in-house marketing, photography, and staging team' },
                    { label: 'Training & Mentorship', desc: 'Continuous professional development and RERA certification' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-start gap-4">
                      <div className="w-2 h-2 rounded-full bg-teal mt-2 shrink-0" />
                      <div>
                        <p className="font-body text-white font-medium text-sm">{item.label}</p>
                        <p className="font-body text-white/50 text-sm mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </div>
  )
}
