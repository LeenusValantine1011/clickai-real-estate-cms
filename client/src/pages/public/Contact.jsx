import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import AnimatedSection from '@/components/common/AnimatedSection'

const contactInfo = [
  {
    icon: MapPin,
    label: 'Our Office',
    value: 'Level 14, Burj Al Salam Tower\nTrade Centre, Dubai, UAE',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+971 4 500 1234\n+971 55 100 2345',
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'hello@clickairealestate.ae\ninvestors@clickairealestate.ae',
  },
  {
    icon: Clock,
    label: 'Office Hours',
    value: 'Monday – Friday: 9am – 7pm\nSaturday: 10am – 5pm',
  },
]

const interestOptions = [
  { value: '', label: 'I am interested in...' },
  { value: 'Buy', label: 'Buying a Property' },
  { value: 'Rent', label: 'Renting a Property' },
  { value: 'Commercial', label: 'Commercial Real Estate' },
  { value: 'Investment', label: 'Investment Advisory' },
]

function SuccessState({ onReset }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5, ease: [0.0, 0.0, 0.2, 1] }}
      className="flex flex-col items-center justify-center h-full text-center py-16 px-8"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        className="w-20 h-20 rounded-full bg-teal/10 flex items-center justify-center mb-8"
      >
        <CheckCircle2 size={40} className="text-teal" />
      </motion.div>
      <h3 className="font-display text-3xl text-charcoal font-light mb-4">Message Received</h3>
      <p className="font-body text-warm-gray leading-relaxed max-w-sm mb-10">
        Thank you for reaching out. One of our property specialists will contact you within 24
        hours to discuss your requirements.
      </p>
      <button
        onClick={onReset}
        className="inline-flex items-center gap-2 border border-teal/30 text-teal px-6 py-3 rounded-xl hover:bg-teal hover:text-white transition-all duration-300 font-body text-sm font-semibold"
      >
        Send Another Message
      </button>
    </motion.div>
  )
}

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    interest: '',
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email.trim()) {
      e.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Please enter a valid email'
    }
    if (!form.phone.trim()) e.phone = 'Phone is required'
    if (!form.interest) e.interest = 'Please select an interest'
    if (!form.message.trim()) e.message = 'Message is required'
    return e
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length > 0) {
      setErrors(e2)
      return
    }

    setLoading(true)
    try {
      await api.post('/contact', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: form.interest,
        message: form.message,
      })
      setSuccess(true)
      toast.success('Your message has been sent successfully!')
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setSuccess(false)
    setForm({ name: '', email: '', phone: '', interest: '', message: '' })
    setErrors({})
  }

  const inputClass = (field) =>
    `w-full bg-ivory border rounded-xl px-4 py-3 font-body text-charcoal text-sm placeholder:text-warm-gray-light focus:outline-none focus:ring-2 transition-all duration-200 ${
      errors[field]
        ? 'border-rose/50 focus:ring-rose/20'
        : 'border-sand/50 focus:ring-teal/20 focus:border-teal/50'
    }`

  return (
    <div className="bg-ivory">
      {/* ── Page Header ── */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-cream to-ivory">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <AnimatedSection>
            <span className="font-body text-teal text-sm uppercase tracking-[0.25em]">
              Get In Touch
            </span>
            <div className="w-12 h-px bg-teal mx-auto mt-3 mb-6" />
            <h1 className="font-display text-5xl lg:text-6xl text-charcoal font-light leading-tight">
              Start Your Property
              <br />
              <em>Journey Today</em>
            </h1>
          </AnimatedSection>
        </div>
      </section>

      {/* ── Main Contact Block ── */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-5 gap-0 rounded-3xl overflow-hidden shadow-large">
            {/* Left Panel — dark */}
            <div className="lg:col-span-2 bg-charcoal p-10 lg:p-14 flex flex-col justify-between">
              <div>
                <p className="font-body text-teal-light text-xs uppercase tracking-[0.25em] mb-4">
                  ClickAI Real Estate
                </p>
                <h2 className="font-display text-3xl lg:text-4xl text-white font-light leading-snug mb-4">
                  We'd Love to
                  <br />
                  <em>Hear From You</em>
                </h2>
                <p className="font-body text-white/50 text-sm leading-relaxed mb-12">
                  Whether you have a quick question or are ready to begin a detailed property
                  search, our team is here to help.
                </p>

                <div className="space-y-8">
                  {contactInfo.map((item) => {
                    const Icon = item.icon
                    return (
                      <div key={item.label} className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-teal/10 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon size={18} className="text-teal-light" />
                        </div>
                        <div>
                          <p className="font-body text-white/40 text-xs uppercase tracking-widest mb-1">
                            {item.label}
                          </p>
                          <p className="font-body text-white/80 text-sm leading-relaxed whitespace-pre-line">
                            {item.value}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Decorative bottom element */}
              <div className="mt-16 pt-8 border-t border-white/10">
                <p className="font-body text-white/30 text-xs">
                  RERA Registered · DLD Licensed · ISO 9001:2015 Certified
                </p>
              </div>
            </div>

            {/* Right Panel — white */}
            <div className="lg:col-span-3 bg-white p-10 lg:p-14 flex flex-col">
              <AnimatePresence mode="wait">
                {success ? (
                  <SuccessState key="success" onReset={handleReset} />
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex flex-col h-full"
                  >
                    <h3 className="font-display text-2xl text-charcoal font-medium mb-8">
                      Send Us a Message
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-5 mb-5">
                      {/* Name */}
                      <div>
                        <label className="font-body text-xs text-warm-gray uppercase tracking-widest mb-2 block">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          placeholder="Ahmed Al Mansoori"
                          className={inputClass('name')}
                        />
                        {errors.name && (
                          <p className="font-body text-rose text-xs mt-1">{errors.name}</p>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label className="font-body text-xs text-warm-gray uppercase tracking-widest mb-2 block">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          placeholder="ahmed@example.com"
                          className={inputClass('email')}
                        />
                        {errors.email && (
                          <p className="font-body text-rose text-xs mt-1">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5 mb-5">
                      {/* Phone */}
                      <div>
                        <label className="font-body text-xs text-warm-gray uppercase tracking-widest mb-2 block">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          placeholder="+971 50 123 4567"
                          className={inputClass('phone')}
                        />
                        {errors.phone && (
                          <p className="font-body text-rose text-xs mt-1">{errors.phone}</p>
                        )}
                      </div>

                      {/* Interest */}
                      <div>
                        <label className="font-body text-xs text-warm-gray uppercase tracking-widest mb-2 block">
                          Interested In *
                        </label>
                        <select
                          name="interest"
                          value={form.interest}
                          onChange={handleChange}
                          className={`${inputClass('interest')} cursor-pointer`}
                        >
                          {interestOptions.map((opt) => (
                            <option key={opt.value} value={opt.value} disabled={opt.value === ''}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {errors.interest && (
                          <p className="font-body text-rose text-xs mt-1">{errors.interest}</p>
                        )}
                      </div>
                    </div>

                    {/* Message */}
                    <div className="mb-8 flex-1">
                      <label className="font-body text-xs text-warm-gray uppercase tracking-widest mb-2 block">
                        Your Message *
                      </label>
                      <textarea
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        rows={6}
                        placeholder="Tell us about your property requirements, budget range, preferred locations, or any questions you have..."
                        className={`${inputClass('message')} resize-none`}
                      />
                      {errors.message && (
                        <p className="font-body text-rose text-xs mt-1">{errors.message}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex items-center justify-center gap-3 bg-gradient-to-r from-teal to-teal-dark text-white px-8 py-4 rounded-xl font-body font-semibold hover:shadow-glow-teal transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed self-start"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Message
                          <Send size={16} />
                        </>
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ── Map placeholder ── */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="rounded-3xl overflow-hidden bg-cream border border-sand/40 h-64 flex items-center justify-center">
            <div className="text-center">
              <MapPin size={32} className="text-teal mx-auto mb-3" />
              <p className="font-display text-xl text-charcoal font-light">
                Burj Al Salam Tower, Trade Centre, Dubai
              </p>
              <p className="font-body text-warm-gray text-sm mt-1">Level 14 · Sheikh Zayed Road</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
