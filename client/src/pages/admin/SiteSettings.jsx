import { useState, useEffect } from 'react'
import { Save, Globe, Phone, Mail, MapPin, Type, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/card'
import api from '@/lib/api'

const defaultSettings = {
  company_name:     'ClickAI Real Estate',
  company_tagline:  'Luxury Living, Redefined',
  company_phone:    '+971 4 123 4567',
  company_email:    'info@clickai-realestate.com',
  company_address:  'Level 25, Burj Daman, DIFC, Dubai, UAE',
  hero_title:       'Find Your Dream Property in Dubai',
  hero_subtitle:    'Discover exceptional homes, premium offices, and exclusive investments curated by our expert team.',
  facebook_url:     '',
  instagram_url:    '',
  linkedin_url:     '',
  twitter_url:      '',
}

function FieldRow({ label, name, value, onChange, type = 'text', placeholder }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input
        type={type}
        value={value}
        onChange={e => onChange(name, e.target.value)}
        placeholder={placeholder}
      />
    </div>
  )
}

export default function SiteSettings() {
  const [settings, setSettings] = useState(defaultSettings)
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)

  useEffect(() => {
    api.get('/settings')
      .then(({ data }) => setSettings(prev => ({ ...prev, ...data })))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const update = (key, value) => setSettings(prev => ({ ...prev, [key]: value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const tid = toast.loading('Saving settings...')
    try {
      await api.put('/settings', settings)
      toast.dismiss(tid)
      toast.success('Settings saved!')
    } catch (err) {
      toast.dismiss(tid)
      toast.error(err.response?.data?.error || 'Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="space-y-1.5">
          <Skeleton className="h-7 w-48 rounded-lg" />
          <Skeleton className="h-4 w-72 rounded" />
        </div>
        {[1, 2, 3].map(i => (
          <Card key={i} className="border-border/60">
            <CardHeader><Skeleton className="h-5 w-40 rounded" /></CardHeader>
            <CardContent className="space-y-4">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="space-y-1.5">
                  <Skeleton className="h-4 w-24 rounded" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Site Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your website content and company information</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Company Info */}
        <Card className="border-border/60">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" /> Company Information
            </CardTitle>
            <CardDescription>Your company's public-facing details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FieldRow label="Company Name" name="company_name" value={settings.company_name} onChange={update} placeholder="ClickAI Real Estate" />
            <FieldRow label="Tagline" name="company_tagline" value={settings.company_tagline} onChange={update} placeholder="Luxury Living, Redefined" />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-muted-foreground" /> Phone</Label>
                <Input value={settings.company_phone} onChange={e => update('company_phone', e.target.value)} placeholder="+971 4 123 4567" />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-muted-foreground" /> Email</Label>
                <Input type="email" value={settings.company_email} onChange={e => update('company_email', e.target.value)} placeholder="info@company.com" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-muted-foreground" /> Office Address</Label>
              <Input value={settings.company_address} onChange={e => update('company_address', e.target.value)} placeholder="Level 25, Burj Daman, DIFC, Dubai" />
            </div>
          </CardContent>
        </Card>

        {/* Hero Section */}
        <Card className="border-border/60">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Type className="h-4 w-4 text-rose" /> Hero Section
            </CardTitle>
            <CardDescription>Content shown in the homepage hero banner</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FieldRow label="Hero Title" name="hero_title" value={settings.hero_title} onChange={update} placeholder="Find Your Dream Property in Dubai" />
            <div className="space-y-1.5">
              <Label>Hero Subtitle</Label>
              <textarea
                value={settings.hero_subtitle}
                onChange={e => update('hero_subtitle', e.target.value)}
                rows={3}
                placeholder="Brief description shown below the hero title..."
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
              />
            </div>
          </CardContent>
        </Card>

        {/* Social Media */}
        <Card className="border-border/60">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Share2 className="h-4 w-4 text-gold" /> Social Media
            </CardTitle>
            <CardDescription>Links shown in the website footer</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {['facebook', 'instagram', 'linkedin', 'twitter'].map(platform => (
                <div key={platform} className="space-y-1.5">
                  <Label className="capitalize">{platform}</Label>
                  <Input
                    type="url"
                    value={settings[`${platform}_url`] || ''}
                    onChange={e => update(`${platform}_url`, e.target.value)}
                    placeholder={`https://${platform}.com/...`}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={saving}
            className="px-8 rounded-lg"
          >
            <Save className="mr-2 h-4 w-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  )
}
