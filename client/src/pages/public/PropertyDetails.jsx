import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MapPin, Bed, Bath, Maximize, Car, Calendar, Check, ChevronLeft, ChevronRight,
  Heart, Share2, Phone, Mail, ArrowRight, Home, X, Sofa, PawPrint, Send,
  CheckCircle2, Grid3x3, ZoomIn,
} from 'lucide-react'
import AnimatedSection from '@/components/common/AnimatedSection'
import MapEmbed from '@/components/common/MapEmbed'
import api from '@/lib/api'
import { formatPrice, getImageUrl } from '@/lib/utils'

export default function PropertyDetails() {
  const { slug } = useParams()
  const [property, setProperty]                 = useState(null)
  const [similar, setSimilar]                   = useState([])
  const [loading, setLoading]                   = useState(true)
  const [notFound, setNotFound]                 = useState(false)
  const [activeImage, setActiveImage]           = useState(0)
  const [lightboxOpen, setLightboxOpen]         = useState(false)
  const [activeTab, setActiveTab]               = useState('overview')
  const [form, setForm]                         = useState({ name: '', email: '', phone: '', message: '' })
  const [submitting, setSubmitting]             = useState(false)
  const [submitted, setSubmitted]               = useState(false)
  const [formError, setFormError]               = useState('')

  useEffect(() => {
    const fetch = async () => {
      setLoading(true); setNotFound(false)
      try {
        const { data } = await api.get(`/properties/${slug}`)
        setProperty(data)
        const simRes = await api.get(`/properties?type=${data.type}&limit=4`)
        setSimilar((simRes.data.properties || []).filter(p => p.id !== data.id).slice(0, 3))
      } catch (err) {
        if (err.response?.status === 404) setNotFound(true)
        else console.error(err)
      } finally { setLoading(false) }
    }
    fetch()
  }, [slug])

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape')     setLightboxOpen(false)
      if (e.key === 'ArrowRight') setActiveImage(i => (i + 1) % images.length)
      if (e.key === 'ArrowLeft')  setActiveImage(i => i === 0 ? images.length - 1 : i - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxOpen])

  const handleSubmit = async (e) => {
    e.preventDefault(); setFormError(''); setSubmitting(true)
    try {
      await api.post('/contact', {
        name: form.name, email: form.email,
        phone: form.phone || undefined,
        message: form.message || `I am interested in: ${property?.title}`,
        propertyId: property?.id,
      })
      setSubmitted(true)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to send inquiry. Please try again.')
    } finally { setSubmitting(false) }
  }

  if (loading) {
    return (
      <div className="pt-24 pb-20 bg-ivory min-h-screen">
        <div className="max-w-7xl mx-auto px-6 animate-pulse space-y-6">
          <div className="h-[500px] bg-sand/40 rounded-2xl" />
          <div className="grid lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-8 bg-sand/40 rounded w-2/3" />
              <div className="h-6 bg-sand/30 rounded w-1/3" />
              <div className="h-4 bg-sand/20 rounded w-full mt-4" />
            </div>
            <div className="space-y-4">
              <div className="h-48 bg-sand/30 rounded-2xl" />
              <div className="h-64 bg-sand/20 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (notFound || !property) {
    return (
      <div className="pt-32 pb-20 text-center min-h-screen bg-ivory">
        <h1 className="font-display text-3xl text-charcoal mb-4">Property not found</h1>
        <Link to="/properties" className="text-teal font-semibold hover:underline">
          ← Back to Properties
        </Link>
      </div>
    )
  }

  const images = property.images || []
  const agent  = property.agent  || null

  return (
    <div className="pt-24 pb-20 bg-ivory min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center gap-2 text-sm text-warm-gray">
          <Link to="/"           className="hover:text-teal transition-colors">Home</Link>
          <span className="text-sand-dark">/</span>
          <Link to="/properties" className="hover:text-teal transition-colors">Properties</Link>
          <span className="text-sand-dark">/</span>
          <span className="text-charcoal font-medium truncate max-w-[200px]">{property.title}</span>
        </div>
      </div>

      {/* ── Gallery Grid ── */}
      <div className="max-w-7xl mx-auto px-6 mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 h-[500px] rounded-2xl overflow-hidden">
          {/* Main image */}
          <button
            className="lg:col-span-2 relative cursor-pointer group overflow-hidden bg-sand/20"
            onClick={() => { setActiveImage(0); setLightboxOpen(true) }}
          >
            {images[0]?.url ? (
              <img
                src={getImageUrl(images[0].url)}
                alt={images[0]?.alt || property.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-warm-gray-light">No image</div>
            )}
            <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/10 transition-colors" />
            <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 bg-charcoal/50 backdrop-blur-sm rounded-lg text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn className="w-3.5 h-3.5" /> View gallery
            </div>
          </button>

          {/* Thumbnail grid */}
          <div className="hidden lg:grid grid-rows-2 gap-2">
            {images.slice(1, 3).map((img, i) => (
              <button
                key={i}
                className="relative overflow-hidden group bg-sand/20"
                onClick={() => { setActiveImage(i + 1); setLightboxOpen(true) }}
              >
                <img
                  src={getImageUrl(img.url)}
                  alt={img.alt || ''}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/15 transition-colors" />
              </button>
            ))}
            {images.length > 3 && (
              <button
                className="hidden"
                onClick={() => setLightboxOpen(true)}
              />
            )}
            {images.length <= 1 && (
              <div className="bg-sand/30 flex items-center justify-center text-warm-gray-light text-sm rounded-lg">
                No more images
              </div>
            )}
          </div>
        </div>

        {/* Show all photos button */}
        {images.length > 3 && (
          <button
            onClick={() => setLightboxOpen(true)}
            className="mt-3 flex items-center gap-2 px-4 py-2 bg-white border border-sand/50 rounded-xl text-sm font-semibold text-warm-gray hover:text-teal hover:border-teal/30 transition-all"
          >
            <Grid3x3 className="w-4 h-4" />
            Show all {images.length} photos
          </button>
        )}
      </div>

      {/* ── Lightbox ── */}
      <AnimatePresence>
        {lightboxOpen && images.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] bg-charcoal/96 flex items-center justify-center"
            onClick={() => setLightboxOpen(false)}
          >
            {/* Close */}
            <button
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              onClick={() => setLightboxOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Counter */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 text-white/60 text-sm">
              {activeImage + 1} / {images.length}
            </div>

            {/* Prev */}
            <button
              className="absolute left-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              onClick={e => { e.stopPropagation(); setActiveImage(i => i === 0 ? images.length - 1 : i - 1) }}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Image */}
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                src={getImageUrl(images[activeImage]?.url)}
                alt=""
                className="max-w-[90vw] max-h-[85vh] object-contain rounded-xl"
                onClick={e => e.stopPropagation()}
              />
            </AnimatePresence>

            {/* Next */}
            <button
              className="absolute right-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              onClick={e => { e.stopPropagation(); setActiveImage(i => (i + 1) % images.length) }}
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
                {images.slice(0, 8).map((img, i) => (
                  <button
                    key={i}
                    onClick={e => { e.stopPropagation(); setActiveImage(i) }}
                    className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                      i === activeImage ? 'border-white scale-110' : 'border-white/20 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={getImageUrl(img.url)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Content ── */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-3 gap-10">

          {/* Left: Property Info */}
          <div className="lg:col-span-2">
            <AnimatedSection>
              {/* Title row */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`px-3 py-1 rounded-lg text-xs font-bold text-white ${
                      property.type === 'BUY' ? 'bg-teal' : property.type === 'RENT' ? 'bg-rose' : 'bg-terracotta'
                    }`}>
                      {property.type === 'BUY' ? 'For Sale' : property.type === 'RENT' ? 'For Rent' : 'Commercial'}
                    </span>
                    {property.featured && (
                      <span className="px-3 py-1 rounded-lg text-xs font-bold bg-gold/20 text-gold">Featured</span>
                    )}
                  </div>
                  <h1 className="font-display text-3xl lg:text-4xl font-bold text-charcoal">{property.title}</h1>
                  <div className="flex items-center gap-1.5 text-warm-gray mt-2">
                    <MapPin className="w-4 h-4 text-teal shrink-0" />
                    <span>{property.address}, {property.city}{property.country ? `, ${property.country}` : ''}</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button className="w-10 h-10 rounded-xl bg-white border border-sand/50 flex items-center justify-center text-warm-gray hover:text-rose hover:border-rose/30 transition-all">
                    <Heart className="w-5 h-5" />
                  </button>
                  <button className="w-10 h-10 rounded-xl bg-white border border-sand/50 flex items-center justify-center text-warm-gray hover:text-teal hover:border-teal/30 transition-all">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="font-display text-3xl font-bold gradient-text-teal mb-8">
                {formatPrice(property.price)}
                {property.type === 'RENT' && <span className="text-lg text-warm-gray font-normal"> /year</span>}
              </div>
            </AnimatedSection>

            {/* Quick stats */}
            <AnimatedSection delay={0.1}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                {[
                  { icon: Bed,      label: 'Bedrooms',  value: property.bedrooms > 0 ? property.bedrooms : 'Studio' },
                  { icon: Bath,     label: 'Bathrooms', value: property.bathrooms },
                  { icon: Maximize, label: 'Area',      value: property.area ? `${property.area?.toLocaleString()} sqft` : '—' },
                  { icon: Car,      label: 'Parking',   value: property.parking ?? '—' },
                ].map(({ icon: Icon, label, value }, i) => (
                  <div key={i} className="bg-white rounded-2xl p-4 border border-sand/40 text-center">
                    <Icon className="w-5 h-5 text-teal mx-auto mb-2" />
                    <div className="text-lg font-bold text-charcoal">{value}</div>
                    <div className="text-xs text-warm-gray mt-0.5">{label}</div>
                  </div>
                ))}
              </div>
            </AnimatedSection>

            {/* Tabs */}
            <div className="border-b border-sand/40 mb-6">
              <div className="flex gap-6">
                {['overview', 'features', 'location'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 text-sm font-semibold capitalize transition-all border-b-2 -mb-px ${
                      activeTab === tab ? 'text-teal border-teal' : 'text-warm-gray border-transparent hover:text-charcoal'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <h3 className="font-display text-xl font-semibold text-charcoal mb-4">Description</h3>
                  <p className="text-warm-gray leading-relaxed mb-6">{property.description}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {property.yearBuilt && (
                      <div className="flex items-center gap-3 p-3.5 bg-white rounded-xl border border-sand/40">
                        <Calendar className="w-5 h-5 text-teal shrink-0" />
                        <div><div className="text-xs text-warm-gray">Year Built</div><div className="text-sm font-semibold text-charcoal">{property.yearBuilt}</div></div>
                      </div>
                    )}
                    <div className="flex items-center gap-3 p-3.5 bg-white rounded-xl border border-sand/40">
                      <Sofa className="w-5 h-5 text-teal shrink-0" />
                      <div><div className="text-xs text-warm-gray">Furnished</div><div className="text-sm font-semibold text-charcoal">{property.furnished ? 'Yes' : 'No'}</div></div>
                    </div>
                    <div className="flex items-center gap-3 p-3.5 bg-white rounded-xl border border-sand/40">
                      <PawPrint className="w-5 h-5 text-teal shrink-0" />
                      <div><div className="text-xs text-warm-gray">Pet Friendly</div><div className="text-sm font-semibold text-charcoal">{property.petFriendly ? 'Yes' : 'No'}</div></div>
                    </div>
                    <div className="flex items-center gap-3 p-3.5 bg-white rounded-xl border border-sand/40">
                      <Home className="w-5 h-5 text-teal shrink-0" />
                      <div><div className="text-xs text-warm-gray">Status</div><div className="text-sm font-semibold text-charcoal">{property.status}</div></div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'features' && (
                <motion.div key="features" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  {property.features?.length > 0 && (
                    <div className="mb-8">
                      <h3 className="font-display text-xl font-semibold text-charcoal mb-4">Features</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {property.features.map((f, i) => (
                          <div key={i} className="flex items-center gap-2 p-2.5 bg-white rounded-xl border border-sand/30 text-sm">
                            <Check className="w-4 h-4 text-teal shrink-0" />
                            <span className="text-warm-gray">{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {property.amenities?.length > 0 && (
                    <div>
                      <h3 className="font-display text-xl font-semibold text-charcoal mb-4">Amenities</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {property.amenities.map((a, i) => (
                          <div key={i} className="flex items-center gap-2 p-2.5 bg-white rounded-xl border border-sand/30 text-sm">
                            <Check className="w-4 h-4 text-sage shrink-0" />
                            <span className="text-warm-gray">{a}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {!property.features?.length && !property.amenities?.length && (
                    <p className="text-warm-gray text-sm">No features listed for this property.</p>
                  )}
                </motion.div>
              )}

              {activeTab === 'location' && (
                <motion.div key="location" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <h3 className="font-display text-xl font-semibold text-charcoal mb-4">Location</h3>
                  <div className="flex items-start gap-2 text-warm-gray text-sm mb-4">
                    <MapPin className="w-4 h-4 text-teal shrink-0 mt-0.5" />
                    <span>{property.address}, {property.city}{property.country ? `, ${property.country}` : ''}</span>
                  </div>
                  {property.lat && property.lng ? (
                    <MapEmbed
                      lat={property.lat}
                      lng={property.lng}
                      label={`${property.title} — ${property.address}, ${property.city}`}
                      zoom={15}
                      className="h-80 w-full rounded-2xl overflow-hidden border border-sand/40"
                    />
                  ) : (
                    <div className="bg-sand/20 rounded-2xl h-72 flex items-center justify-center border border-sand/40">
                      <div className="text-center">
                        <MapPin className="w-10 h-10 text-teal/30 mx-auto mb-3" />
                        <p className="text-warm-gray text-sm">Map coordinates not available</p>
                        <p className="text-xs text-warm-gray-light mt-1">Contact our agent for directions</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Similar Properties */}
            {similar.length > 0 && (
              <AnimatedSection className="mt-14">
                <h3 className="font-display text-2xl font-semibold text-charcoal mb-6">Similar Properties</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {similar.map(sp => {
                    const img = sp.images?.find(i => i.isPrimary) || sp.images?.[0]
                    return (
                      <motion.div key={sp.id} whileHover={{ scale: 1.02, y: -2 }} transition={{ duration: 0.25 }}>
                        <Link to={`/properties/${sp.slug}`} className="group block">
                          <div className="rounded-xl overflow-hidden bg-white shadow-soft border border-sand/30">
                            <div className="h-40 overflow-hidden bg-sand/20">
                              {img?.url && (
                                <img
                                  src={getImageUrl(img.url)}
                                  alt={sp.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              )}
                            </div>
                            <div className="p-4">
                              <h4 className="font-display text-sm font-semibold text-charcoal line-clamp-1 group-hover:text-teal transition-colors">{sp.title}</h4>
                              <p className="text-sm font-bold gradient-text-teal mt-1">{formatPrice(sp.price)}</p>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    )
                  })}
                </div>
              </AnimatedSection>
            )}
          </div>

          {/* ── Sidebar ── */}
          <div className="space-y-5 lg:sticky lg:top-28 self-start">
            {/* Agent card */}
            {agent && (
              <AnimatedSection delay={0.2}>
                <div className="bg-white rounded-2xl p-6 border border-sand/40 shadow-soft">
                  <div className="flex items-center gap-4 mb-5">
                    {agent.avatar ? (
                      <img
                        src={getImageUrl(agent.avatar)}
                        alt={agent.name}
                        className="w-14 h-14 rounded-xl object-cover ring-2 ring-sand/50"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-teal/20 to-sage/20 flex items-center justify-center text-teal font-bold text-xl">
                        {agent.name?.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold text-charcoal">{agent.name}</h4>
                      <p className="text-xs text-teal font-medium mt-0.5">{agent.specialization || 'Property Agent'}</p>
                    </div>
                  </div>
                  <div className="space-y-2.5 mb-5">
                    {agent.phone && (
                      <a href={`tel:${agent.phone}`} className="flex items-center gap-3 text-sm text-warm-gray hover:text-teal transition-colors">
                        <Phone className="w-4 h-4 text-teal/60" /> {agent.phone}
                      </a>
                    )}
                    {agent.email && (
                      <a href={`mailto:${agent.email}`} className="flex items-center gap-3 text-sm text-warm-gray hover:text-teal transition-colors">
                        <Mail className="w-4 h-4 text-teal/60" /> {agent.email}
                      </a>
                    )}
                  </div>
                  {agent.phone && (
                    <a
                      href={`tel:${agent.phone}`}
                      className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-gradient-to-r from-teal to-teal-dark text-white font-semibold rounded-xl hover:shadow-glow-teal transition-all text-sm"
                    >
                      <Phone className="w-4 h-4" /> Call Agent
                    </a>
                  )}
                </div>
              </AnimatedSection>
            )}

            {/* Inquiry form */}
            <AnimatedSection delay={0.3}>
              <div className="bg-white rounded-2xl p-6 border border-sand/40 shadow-soft">
                <h4 className="font-display text-lg font-semibold text-charcoal mb-4">Interested in this property?</h4>

                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-8"
                    >
                      <CheckCircle2 className="w-12 h-12 text-teal mx-auto mb-3" />
                      <p className="font-semibold text-charcoal">Inquiry Sent!</p>
                      <p className="text-sm text-warm-gray mt-1">We'll get back to you soon.</p>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      onSubmit={handleSubmit}
                      className="space-y-3"
                      initial={{ opacity: 1 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      {formError && (
                        <div className="text-xs text-rose bg-rose/10 rounded-lg px-3 py-2">{formError}</div>
                      )}
                      {[
                        { name: 'name',  type: 'text',  placeholder: 'Your Name',            required: true },
                        { name: 'email', type: 'email', placeholder: 'Email Address',         required: true },
                        { name: 'phone', type: 'tel',   placeholder: 'Phone (optional)',      required: false },
                      ].map(({ name, type, placeholder, required }) => (
                        <input
                          key={name}
                          type={type}
                          placeholder={placeholder}
                          required={required}
                          value={form[name]}
                          onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))}
                          className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-sand/40 text-sm text-charcoal placeholder-warm-gray-light focus:outline-none focus:border-teal/50 focus:ring-2 focus:ring-teal/10 transition-all"
                        />
                      ))}
                      <textarea
                        rows="3"
                        placeholder="Your message..."
                        value={form.message}
                        onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-sand/40 text-sm text-charcoal placeholder-warm-gray-light focus:outline-none focus:border-teal/50 focus:ring-2 focus:ring-teal/10 transition-all resize-none"
                      />
                      <motion.button
                        type="submit"
                        disabled={submitting}
                        whileHover={{ scale: submitting ? 1 : 1.02 }}
                        className="w-full px-5 py-3 bg-gradient-to-r from-rose to-rose-dark text-white font-semibold rounded-xl hover:shadow-glow-rose transition-shadow flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" />
                        {submitting ? 'Sending...' : 'Send Inquiry'}
                      </motion.button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </div>
    </div>
  )
}
