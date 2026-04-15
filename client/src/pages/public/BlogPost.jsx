import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Calendar, ArrowLeft, Tag, Clock, ChevronRight } from 'lucide-react'
import api from '@/lib/api'
import { getImageUrl } from '@/lib/utils'
import AnimatedSection from '@/components/common/AnimatedSection'

gsap.registerPlugin(ScrollTrigger)

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-AE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function readingTime(content = '') {
  const words = content.replace(/<[^>]+>/g, '').split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}

const FALLBACK_COVER = 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1920&q=80'
const FALLBACK_POSTS_IMAGES = [
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&q=80',
  'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=80',
  'https://images.unsplash.com/photo-1555636222-cae831e670b3?w=400&q=80',
]

function RecentPostCard({ post, index }) {
  const cover = post.coverImage
    ? getImageUrl(post.coverImage)
    : FALLBACK_POSTS_IMAGES[index % FALLBACK_POSTS_IMAGES.length]

  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group flex gap-4 items-start p-4 rounded-2xl hover:bg-cream transition-colors duration-200"
    >
      <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0">
        <img
          src={cover}
          alt={post.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-body text-charcoal text-sm font-medium leading-snug line-clamp-2 group-hover:text-teal transition-colors duration-200">
          {post.title}
        </p>
        <p className="font-body text-warm-gray-light text-xs mt-1 flex items-center gap-1">
          <Calendar size={10} />
          {formatDate(post.publishedAt)}
        </p>
      </div>
    </Link>
  )
}

export default function BlogPost() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [recentPosts, setRecentPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const heroRef = useRef(null)
  const heroImgRef = useRef(null)
  const progressRef = useRef(null)

  useEffect(() => {
    setLoading(true)
    setError(false)

    Promise.all([
      api.get(`/blog/${slug}`),
      api.get('/blog?limit=4'),
    ])
      .then(([postRes, allRes]) => {
        const p = postRes.data?.post ?? postRes.data
        setPost(p)
        const allPosts = Array.isArray(allRes.data)
          ? allRes.data
          : allRes.data?.posts ?? []
        setRecentPosts(allPosts.filter((x) => x.slug !== slug).slice(0, 3))
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [slug])

  useEffect(() => {
    if (!post) return
    const ctx = gsap.context(() => {
      // Hero parallax
      if (heroImgRef.current && heroRef.current) {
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
      }

      // Reading progress bar
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        })
      }
    })
    return () => ctx.revert()
  }, [post])

  if (loading) {
    return (
      <div className="bg-ivory min-h-screen">
        {/* Hero skeleton */}
        <div className="h-[65vh] bg-sand animate-pulse" />
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className={`h-4 bg-sand rounded animate-pulse ${i % 3 === 2 ? 'w-2/3' : 'w-full'}`} />
              ))}
            </div>
            <div className="space-y-4">
              <div className="h-32 bg-sand rounded-2xl animate-pulse" />
              <div className="h-24 bg-sand rounded-2xl animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="bg-ivory min-h-screen flex items-center justify-center">
        <div className="text-center px-6">
          <div className="text-6xl mb-6">📄</div>
          <h2 className="font-display text-3xl text-charcoal font-light mb-4">Article not found</h2>
          <p className="font-body text-warm-gray mb-10">
            The article you're looking for may have been moved or removed.
          </p>
          <Link
            to="/blog"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-teal to-teal-dark text-white px-8 py-4 rounded-xl font-semibold hover:shadow-glow-teal transition-all duration-300 font-body"
          >
            <ArrowLeft size={18} />
            Back to Blog
          </Link>
        </div>
      </div>
    )
  }

  const coverSrc = post.coverImage ? getImageUrl(post.coverImage) : FALLBACK_COVER
  const minutes = readingTime(post.content)

  return (
    <div className="bg-ivory">
      {/* Reading Progress Bar */}
      <div
        ref={progressRef}
        className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-teal origin-left"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* ── Hero ── */}
      <section
        ref={heroRef}
        className="relative h-[70vh] min-h-[500px] overflow-hidden flex items-end"
      >
        <div ref={heroImgRef} className="absolute inset-0 scale-110">
          <img
            src={coverSrc}
            alt={post.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/95 via-charcoal/40 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pb-14 w-full">
          {/* Breadcrumb */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center gap-2 mb-6"
          >
            <Link
              to="/blog"
              className="font-body text-white/60 text-xs uppercase tracking-widest hover:text-white transition-colors duration-200 flex items-center gap-1"
            >
              <ArrowLeft size={12} />
              Blog
            </Link>
            <ChevronRight size={12} className="text-white/30" />
            {post.category && (
              <span className="font-body text-teal-light text-xs uppercase tracking-widest">
                {post.category}
              </span>
            )}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.0, 0.0, 0.2, 1] }}
            className="font-display text-4xl md:text-5xl lg:text-6xl text-white font-light leading-tight max-w-4xl mb-6"
          >
            {post.title}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="flex flex-wrap items-center gap-5"
          >
            {/* Author */}
            <div className="flex items-center gap-3">
              {post.author?.avatar ? (
                <img
                  src={getImageUrl(post.author.avatar)}
                  alt={post.author?.name}
                  className="w-9 h-9 rounded-full object-cover border-2 border-white/20"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-teal/20 border-2 border-white/20 flex items-center justify-center">
                  <span className="font-body text-white text-xs font-semibold">
                    {(post.author?.name || 'A')[0]}
                  </span>
                </div>
              )}
              <span className="font-body text-white/80 text-sm">
                {post.author?.name || 'ClickAI Editorial'}
              </span>
            </div>

            <span className="text-white/30">·</span>

            <span className="font-body text-white/60 text-sm flex items-center gap-2">
              <Calendar size={13} />
              {formatDate(post.publishedAt)}
            </span>

            <span className="text-white/30">·</span>

            <span className="font-body text-white/60 text-sm flex items-center gap-2">
              <Clock size={13} />
              {minutes} min read
            </span>
          </motion.div>
        </div>
      </section>

      {/* ── Content + Sidebar ── */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-3 gap-12 xl:gap-16">
            {/* Article Body */}
            <article className="lg:col-span-2">
              {/* Excerpt / Lead */}
              {post.excerpt && (
                <p className="font-body text-warm-gray text-xl leading-relaxed border-l-2 border-teal pl-6 mb-10">
                  {post.excerpt}
                </p>
              )}

              {/* Content */}
              <div
                className="prose prose-lg max-w-none
                  prose-headings:font-display prose-headings:font-light prose-headings:text-charcoal
                  prose-p:font-body prose-p:text-warm-gray prose-p:leading-relaxed
                  prose-a:text-teal prose-a:no-underline hover:prose-a:underline
                  prose-strong:text-charcoal prose-strong:font-semibold
                  prose-blockquote:border-l-teal prose-blockquote:text-warm-gray prose-blockquote:font-display prose-blockquote:text-2xl prose-blockquote:font-light
                  prose-img:rounded-2xl prose-img:shadow-medium
                  prose-li:font-body prose-li:text-warm-gray"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-12 pt-8 border-t border-sand/40">
                  <Tag size={14} className="text-warm-gray-light" />
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-body text-xs text-warm-gray border border-sand rounded-full px-3 py-1 hover:border-teal hover:text-teal transition-colors duration-200 cursor-default"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Author box */}
              <div className="mt-12 bg-cream border border-sand/40 rounded-3xl p-8 flex items-start gap-6">
                {post.author?.avatar ? (
                  <img
                    src={getImageUrl(post.author.avatar)}
                    alt={post.author?.name}
                    className="w-16 h-16 rounded-2xl object-cover shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-teal/10 flex items-center justify-center shrink-0">
                    <span className="font-display text-teal text-2xl font-light">
                      {(post.author?.name || 'A')[0]}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-body text-xs text-warm-gray-light uppercase tracking-widest mb-1">Written by</p>
                  <h4 className="font-display text-xl text-charcoal font-medium mb-2">
                    {post.author?.name || 'ClickAI Editorial Team'}
                  </h4>
                  <p className="font-body text-warm-gray text-sm leading-relaxed">
                    Expert insights from the ClickAI Real Estate research and advisory team, covering Dubai's
                    dynamic property market with over 15 years of on-the-ground experience.
                  </p>
                </div>
              </div>
            </article>

            {/* ── Sidebar ── */}
            <aside className="space-y-8">
              {/* CTA Card */}
              <AnimatedSection direction="left">
                <div className="bg-charcoal rounded-3xl p-8">
                  <p className="font-body text-teal-light text-xs uppercase tracking-widest mb-4">
                    Ready to Invest?
                  </p>
                  <h3 className="font-display text-2xl text-white font-light leading-snug mb-4">
                    Talk to a Dubai Property Expert
                  </h3>
                  <p className="font-body text-white/50 text-sm leading-relaxed mb-6">
                    Our advisors are available for a free, no-obligation consultation on any Dubai property enquiry.
                  </p>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 bg-teal text-white px-6 py-3 rounded-xl font-body text-sm font-semibold hover:bg-teal-dark transition-colors duration-200 w-full justify-center"
                  >
                    Get Free Consultation
                  </Link>
                </div>
              </AnimatedSection>

              {/* Recent Posts */}
              {recentPosts.length > 0 && (
                <AnimatedSection direction="left" delay={0.1}>
                  <div className="bg-cream border border-sand/40 rounded-3xl p-6">
                    <h3 className="font-display text-xl text-charcoal font-medium mb-5 px-2">
                      Recent Articles
                    </h3>
                    <div className="space-y-1">
                      {recentPosts.map((p, i) => (
                        <RecentPostCard key={p.id} post={p} index={i} />
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t border-sand/40">
                      <Link
                        to="/blog"
                        className="inline-flex items-center gap-2 text-teal font-body text-sm font-semibold hover:gap-3 transition-all duration-200 px-2"
                      >
                        View All Articles
                        <ArrowLeft size={14} className="rotate-180" />
                      </Link>
                    </div>
                  </div>
                </AnimatedSection>
              )}

              {/* Properties CTA */}
              <AnimatedSection direction="left" delay={0.2}>
                <div className="bg-cream border border-sand/40 rounded-3xl p-8">
                  <h3 className="font-display text-xl text-charcoal font-medium mb-3">
                    Browse Listings
                  </h3>
                  <p className="font-body text-warm-gray text-sm leading-relaxed mb-6">
                    Explore our curated selection of Dubai's finest properties.
                  </p>
                  <Link
                    to="/properties"
                    className="inline-flex items-center gap-2 border border-teal/30 text-teal px-6 py-3 rounded-xl hover:bg-teal hover:text-white transition-all duration-300 font-body text-sm font-semibold w-full justify-center"
                  >
                    View Properties
                  </Link>
                </div>
              </AnimatedSection>
            </aside>
          </div>
        </div>
      </section>

      {/* ── Back to Blog ── */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between border-t border-sand/40 pt-10">
            <Link
              to="/blog"
              className="inline-flex items-center gap-3 font-body text-warm-gray hover:text-teal transition-colors duration-200"
            >
              <ArrowLeft size={18} />
              Back to all articles
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-3 bg-gradient-to-r from-teal to-teal-dark text-white px-6 py-3 rounded-xl font-body text-sm font-semibold hover:shadow-glow-teal transition-all duration-300"
            >
              Speak to an Expert
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
