import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Calendar, ArrowRight, Tag, Clock } from 'lucide-react'
import api from '@/lib/api'
import { getImageUrl } from '@/lib/utils'
import AnimatedSection from '@/components/common/AnimatedSection'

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

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80',
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
  'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80',
  'https://images.unsplash.com/photo-1555636222-cae831e670b3?w=800&q=80',
  'https://images.unsplash.com/photo-1565402170291-8491f14678db?w=800&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
]

function getCover(post, index) {
  if (post.coverImage) return getImageUrl(post.coverImage)
  return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length]
}

function FeaturedPost({ post }) {
  const cover = getCover(post, 0)
  const minutes = readingTime(post.content)

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.0, 0.0, 0.2, 1] }}
      className="group grid lg:grid-cols-2 gap-0 rounded-3xl overflow-hidden bg-cream border border-sand/40 shadow-soft hover:shadow-large transition-all duration-500"
    >
      {/* Image */}
      <Link to={`/blog/${post.slug}`} className="block overflow-hidden aspect-[16/10] lg:aspect-auto">
        <img
          src={cover}
          alt={post.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </Link>

      {/* Content */}
      <div className="p-10 lg:p-14 flex flex-col justify-center">
        <div className="flex items-center gap-3 mb-6">
          {post.category && (
            <span className="font-body text-xs text-teal border border-teal/30 rounded-full px-3 py-1 uppercase tracking-widest">
              {post.category}
            </span>
          )}
          <span className="font-body text-warm-gray-light text-xs uppercase tracking-widest">
            Featured
          </span>
        </div>

        <Link to={`/blog/${post.slug}`}>
          <h2 className="font-display text-3xl lg:text-4xl text-charcoal font-light leading-snug mb-4 hover:text-teal transition-colors duration-200">
            {post.title}
          </h2>
        </Link>

        {post.excerpt && (
          <p className="font-body text-warm-gray leading-relaxed mb-8 line-clamp-3">
            {post.excerpt}
          </p>
        )}

        <div className="flex items-center justify-between border-t border-sand/40 pt-6">
          <div className="flex items-center gap-4">
            {post.author?.avatar ? (
              <img
                src={getImageUrl(post.author.avatar)}
                alt={post.author?.name}
                className="w-9 h-9 rounded-full object-cover"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-teal/10 flex items-center justify-center">
                <span className="font-body text-teal text-xs font-semibold">
                  {(post.author?.name || 'A')[0]}
                </span>
              </div>
            )}
            <div>
              <p className="font-body text-charcoal text-sm font-medium">{post.author?.name || 'ClickAI Editorial'}</p>
              <p className="font-body text-warm-gray-light text-xs flex items-center gap-2">
                <Calendar size={11} />
                {formatDate(post.publishedAt)}
                <span>·</span>
                <Clock size={11} />
                {minutes} min read
              </p>
            </div>
          </div>

          <Link
            to={`/blog/${post.slug}`}
            className="inline-flex items-center gap-2 text-teal font-body text-sm font-semibold hover:gap-3 transition-all duration-200"
          >
            Read More
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

function PostCard({ post, index }) {
  const cover = getCover(post, index + 1)
  const minutes = readingTime(post.content)

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.1, ease: [0.0, 0.0, 0.2, 1] }}
      className="group bg-cream border border-sand/40 rounded-3xl overflow-hidden hover:shadow-large transition-all duration-500 flex flex-col"
    >
      {/* Image */}
      <Link to={`/blog/${post.slug}`} className="block overflow-hidden">
        <div className="overflow-hidden aspect-[16/10]">
          <img
            src={cover}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      </Link>

      {/* Content */}
      <div className="p-7 flex flex-col flex-1">
        {post.category && (
          <div className="flex items-center gap-2 mb-4">
            <Tag size={11} className="text-teal" />
            <span className="font-body text-teal text-xs uppercase tracking-widest">{post.category}</span>
          </div>
        )}

        <Link to={`/blog/${post.slug}`}>
          <h3 className="font-display text-xl text-charcoal font-medium leading-snug mb-3 hover:text-teal transition-colors duration-200 line-clamp-2">
            {post.title}
          </h3>
        </Link>

        {post.excerpt && (
          <p className="font-body text-warm-gray text-sm leading-relaxed line-clamp-2 mb-6 flex-1">
            {post.excerpt}
          </p>
        )}

        <div className="flex items-center justify-between border-t border-sand/40 pt-5 mt-auto">
          <p className="font-body text-warm-gray-light text-xs flex items-center gap-2">
            <Calendar size={11} />
            {formatDate(post.publishedAt)}
          </p>
          <p className="font-body text-warm-gray-light text-xs flex items-center gap-1">
            <Clock size={11} />
            {minutes} min
          </p>
        </div>
      </div>
    </motion.article>
  )
}

function PostCardSkeleton() {
  return (
    <div className="bg-cream border border-sand/40 rounded-3xl overflow-hidden animate-pulse">
      <div className="aspect-[16/10] bg-sand" />
      <div className="p-7 space-y-3">
        <div className="h-3 w-1/4 bg-sand rounded" />
        <div className="h-5 w-full bg-sand rounded" />
        <div className="h-5 w-3/4 bg-sand rounded" />
        <div className="h-3 w-full bg-sand rounded mt-2" />
        <div className="h-3 w-4/5 bg-sand rounded" />
      </div>
    </div>
  )
}

function FeaturedSkeleton() {
  return (
    <div className="grid lg:grid-cols-2 gap-0 rounded-3xl overflow-hidden bg-cream border border-sand/40 animate-pulse">
      <div className="aspect-[16/10] lg:aspect-auto bg-sand" />
      <div className="p-14 space-y-4">
        <div className="h-3 w-1/4 bg-sand rounded" />
        <div className="h-8 w-full bg-sand rounded" />
        <div className="h-8 w-3/4 bg-sand rounded" />
        <div className="h-3 w-full bg-sand rounded mt-4" />
        <div className="h-3 w-5/6 bg-sand rounded" />
        <div className="h-3 w-4/5 bg-sand rounded" />
      </div>
    </div>
  )
}

export default function Blog() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  const heroWords = 'Insights from Dubai\'s Property Market'.split(' ')
  const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
  const word = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.0, 0.0, 0.2, 1] } },
  }

  useEffect(() => {
    api
      .get('/blog')
      .then((res) => {
        const data = res.data
        setPosts(Array.isArray(data) ? data : data?.posts ?? [])
      })
      .catch(() => setPosts([]))
      .finally(() => setLoading(false))
  }, [])

  const [featured, ...rest] = posts

  return (
    <div className="bg-ivory">
      {/* ── Header ── */}
      <section className="pt-32 pb-20 bg-gradient-to-b from-cream to-ivory">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-body text-teal text-sm uppercase tracking-[0.25em] mb-4"
            >
              Market Intelligence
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
              Expert analysis, neighbourhood guides, and investment perspectives from the
              ClickAI Real Estate team.
            </motion.p>
          </div>
        </div>
      </section>

      {/* ── Content ── */}
      <section className="pb-24 lg:pb-36">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          {/* Featured Post */}
          {loading ? (
            <FeaturedSkeleton />
          ) : featured ? (
            <FeaturedPost post={featured} />
          ) : null}

          {/* Rest of posts */}
          {(loading || rest.length > 0) && (
            <div className="mt-16">
              <AnimatedSection className="mb-10">
                <h2 className="font-display text-3xl text-charcoal font-light">
                  Latest <em>Articles</em>
                </h2>
              </AnimatedSection>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading
                  ? [...Array(6)].map((_, i) => <PostCardSkeleton key={i} />)
                  : rest.map((post, i) => <PostCard key={post.id} post={post} index={i} />)}
              </div>
            </div>
          )}

          {/* Empty state */}
          {!loading && posts.length === 0 && (
            <div className="text-center py-32">
              <div className="text-6xl mb-6">📰</div>
              <h3 className="font-display text-3xl text-charcoal font-light mb-4">
                No articles yet
              </h3>
              <p className="font-body text-warm-gray text-lg mb-10">
                Our editorial team is preparing insightful content on Dubai's property market.
              </p>
              <Link
                to="/properties"
                className="inline-flex items-center gap-3 bg-gradient-to-r from-teal to-teal-dark text-white px-8 py-4 rounded-xl font-semibold hover:shadow-glow-teal transition-all duration-300 font-body"
              >
                Browse Properties
                <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
