import { useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, MapPin, Bed, Bath, Maximize, ArrowRight, X, SlidersHorizontal,
} from 'lucide-react'
import AnimatedSection from '@/components/common/AnimatedSection'
import api from '@/lib/api'
import { formatPrice, getImageUrl } from '@/lib/utils'

const TYPE_FILTERS = [
  { value: '',           label: 'All Properties' },
  { value: 'BUY',        label: 'Buy' },
  { value: 'RENT',       label: 'Rent' },
  { value: 'COMMERCIAL', label: 'Commercial' },
]

const BED_FILTERS = [
  { value: '', label: 'Any' },
  { value: '1', label: '1+' },
  { value: '2', label: '2+' },
  { value: '3', label: '3+' },
  { value: '4', label: '4+' },
  { value: '5', label: '5+' },
]

function PropertyCard({ property, index }) {
  const primary = property.images?.find(i => i.isPrimary) || property.images?.[0]
  const imgSrc  = getImageUrl(primary?.url)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      whileHover={{ scale: 1.02, y: -4 }}
    >
      <Link to={`/properties/${property.slug}`} className="group block h-full">
        <div className="rounded-2xl overflow-hidden bg-white shadow-soft border border-sand/30 h-full">
          {/* Image */}
          <div className="relative h-64 overflow-hidden bg-sand/20">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={property.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-warm-gray-light text-sm">No image</div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Type badge */}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className={`px-3 py-1 rounded-lg text-xs font-bold text-white backdrop-blur-sm ${
                property.type === 'BUY' ? 'bg-teal' : property.type === 'RENT' ? 'bg-rose' : 'bg-terracotta'
              }`}>
                {property.type === 'BUY' ? 'For Sale' : property.type === 'RENT' ? 'For Rent' : 'Commercial'}
              </span>
              {property.featured && (
                <span className="px-3 py-1 rounded-lg text-xs font-bold bg-gold/90 text-charcoal">Featured</span>
              )}
            </div>

            {/* Hover stats overlay */}
            <div className="absolute bottom-4 left-4 right-4 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400">
              <div className="flex items-center gap-4 text-white text-sm">
                {property.bedrooms > 0 && <span className="flex items-center gap-1"><Bed className="w-4 h-4" />{property.bedrooms}</span>}
                <span className="flex items-center gap-1"><Bath className="w-4 h-4" />{property.bathrooms}</span>
                {property.area && <span className="flex items-center gap-1"><Maximize className="w-4 h-4" />{property.area?.toLocaleString()} sqft</span>}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-5">
            <div className="flex items-center gap-1.5 text-warm-gray text-xs mb-2">
              <MapPin className="w-3 h-3 shrink-0 text-teal/60" />
              <span className="truncate">{property.address}, {property.city}</span>
            </div>
            <h3 className="font-display text-lg font-semibold text-charcoal group-hover:text-teal transition-colors line-clamp-1 mb-3">
              {property.title}
            </h3>
            <div className="flex items-center justify-between">
              <span className="font-display text-xl font-bold gradient-text-teal">
                {formatPrice(property.price)}
                {property.type === 'RENT' && <span className="text-sm text-warm-gray font-normal">/yr</span>}
              </span>
              <span className="w-9 h-9 rounded-xl bg-teal/10 flex items-center justify-center group-hover:bg-teal group-hover:text-white text-teal transition-all duration-300">
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export default function Properties() {
  const [searchParams] = useSearchParams()
  const initialType = searchParams.get('type') || ''

  const [properties, setProperties] = useState([])
  const [total, setTotal]           = useState(0)
  const [loading, setLoading]       = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState(initialType)
  const [bedFilter, setBedFilter]   = useState('')
  const [debSearch, setDebSearch]   = useState('')

  useEffect(() => {
    const t = setTimeout(() => setDebSearch(searchTerm), 400)
    return () => clearTimeout(t)
  }, [searchTerm])

  const fetchProperties = useCallback(async () => {
    setLoading(true)
    try {
      const p = new URLSearchParams()
      if (typeFilter) p.set('type', typeFilter)
      if (bedFilter)  p.set('bedrooms', bedFilter)
      if (debSearch)  p.set('search', debSearch)
      p.set('limit', '50')
      const { data } = await api.get(`/properties?${p}`)
      setProperties(data.properties || [])
      setTotal(data.total || 0)
    } catch (err) {
      console.error('Failed to fetch properties:', err)
    } finally {
      setLoading(false)
    }
  }, [typeFilter, bedFilter, debSearch])

  useEffect(() => { fetchProperties() }, [fetchProperties])

  const hasFilters = typeFilter || bedFilter || searchTerm
  const clearFilters = () => { setTypeFilter(''); setBedFilter(''); setSearchTerm('') }

  return (
    <div className="bg-ivory min-h-screen">
      {/* ── Page Header ── */}
      <div className="pt-28 pb-10 bg-gradient-to-b from-cream to-ivory border-b border-sand/30">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection>
            <span className="text-teal text-sm font-semibold uppercase tracking-widest">Browse</span>
            <h1 className="font-display text-4xl lg:text-5xl font-bold text-charcoal mt-2">Our Properties</h1>
            <div className="line-accent mt-4" />
          </AnimatedSection>

          {/* Search + type filters */}
          <div className="mt-10 flex flex-col lg:flex-row gap-3">
            <div className="flex-1 flex items-center gap-3 px-5 py-3.5 bg-white rounded-xl border border-sand/50 shadow-soft focus-within:border-teal/40 transition-colors">
              <Search className="w-5 h-5 text-warm-gray shrink-0" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search by location or property name..."
                className="w-full bg-transparent outline-none text-charcoal placeholder-warm-gray-light text-sm"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="text-warm-gray hover:text-charcoal transition-colors">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="flex gap-2 flex-wrap">
              {TYPE_FILTERS.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setTypeFilter(value)}
                  className={`px-5 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                    typeFilter === value
                      ? 'bg-teal text-white shadow-glow-teal'
                      : 'bg-white text-warm-gray border border-sand/50 hover:border-teal/30 hover:text-teal'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Bedroom filter + result count */}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-warm-gray font-medium flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4" /> Bedrooms:
              </span>
              <div className="flex gap-1.5 flex-wrap">
                {BED_FILTERS.map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setBedFilter(value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                      bedFilter === value
                        ? 'bg-rose/10 text-rose border border-rose/30'
                        : 'bg-white text-warm-gray border border-sand/50 hover:border-rose/20 hover:text-rose'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1" />
            <div className="flex items-center gap-3 text-sm text-warm-gray">
              {!loading && <span>{total} properties</span>}
              {hasFilters && (
                <button onClick={clearFilters} className="flex items-center gap-1 text-teal font-semibold hover:text-teal-dark transition-colors">
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Property Grid ── */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden bg-white shadow-soft animate-pulse">
                <div className="h-64 bg-sand/40" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-sand/30 rounded w-1/2" />
                  <div className="h-5 bg-sand/40 rounded w-3/4" />
                  <div className="h-6 bg-sand/30 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-24"
            >
              <div className="w-20 h-20 rounded-2xl bg-sand/40 flex items-center justify-center mx-auto mb-6">
                <Search className="w-8 h-8 text-warm-gray-light" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-charcoal mb-2">No properties found</h3>
              <p className="text-warm-gray mb-6">Try adjusting your filters to see more results.</p>
              <button
                onClick={clearFilters}
                className="px-6 py-3 bg-teal text-white rounded-xl font-semibold hover:shadow-glow-teal transition-all"
              >
                Clear All Filters
              </button>
            </motion.div>
          </AnimatePresence>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${typeFilter}-${bedFilter}-${debSearch}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {properties.map((property, i) => (
                <PropertyCard key={property.id} property={property} index={i} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
