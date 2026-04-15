import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowLeft, Upload, X, Building2, Save, ImageIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import api, { uploadFiles } from '@/lib/api'
import { getImageUrl, cn } from '@/lib/utils'

// ── Schema ─────────────────────────────────────────────────────────────────────
const optionalFloat = z.preprocess(
  v => (v === '' || v === null || v === undefined ? undefined : Number(v)),
  z.number().optional(),
)

const schema = z.object({
  title:       z.string().min(3, 'Title must be at least 3 characters'),
  type:        z.enum(['BUY', 'RENT', 'COMMERCIAL']),
  status:      z.enum(['ACTIVE', 'DRAFT', 'SOLD', 'RENTED']),
  price:       z.coerce.number({ invalid_type_error: 'Enter a valid price' }).positive('Price must be positive'),
  area:        z.coerce.number({ invalid_type_error: 'Enter a valid area' }).positive('Area must be positive'),
  bedrooms:    z.coerce.number().min(0).default(0),
  bathrooms:   z.coerce.number().min(0).default(0),
  parking:     z.coerce.number().min(0).default(0),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  address:     z.string().min(1, 'Address is required'),
  city:        z.string().min(1, 'City is required'),
  lat:         optionalFloat,
  lng:         optionalFloat,
  agentId:     z.string().min(1, 'Please select an agent'),
  featured:    z.boolean().default(false),
})

// ── Section wrapper ─────────────────────────────────────────────────────────────
function FormSection({ title, children }) {
  return (
    <Card className="border-border/60">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">{title}</CardTitle>
      </CardHeader>
      <Separator className="mb-0" />
      <CardContent className="pt-5 space-y-4">{children}</CardContent>
    </Card>
  )
}

// ── Field wrapper ───────────────────────────────────────────────────────────────
function Field({ label, error, children, hint }) {
  return (
    <div className="space-y-1.5">
      <Label className={cn('text-sm font-medium', error && 'text-destructive')}>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function PropertyFormPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const isEditing = !!slug

  const [agents, setAgents] = useState([])
  const [loadingData, setLoadingData] = useState(isEditing)
  const [propertyId, setPropertyId] = useState(null)
  const [uploadedImages, setUploadedImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [imagesError, setImagesError] = useState('')
  const fileInputRef = useRef(null)

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '', type: 'BUY', status: 'ACTIVE',
      price: '', area: '', bedrooms: 0, bathrooms: 0, parking: 0,
      description: '', address: '', city: 'Dubai',
      lat: '', lng: '', agentId: '', featured: false,
    },
  })

  // Fetch agents + property data (if editing)
  useEffect(() => {
    api.get('/agents').then(({ data }) => setAgents(data || [])).catch(() => {})

    if (isEditing) {
      api.get(`/properties/${slug}`)
        .then(({ data }) => {
          setPropertyId(data.id)
          reset({
            title:       data.title       ?? '',
            type:        data.type        ?? 'BUY',
            status:      data.status      ?? 'ACTIVE',
            price:       data.price       ?? '',
            area:        data.area        ?? '',
            bedrooms:    data.bedrooms    ?? 0,
            bathrooms:   data.bathrooms   ?? 0,
            parking:     data.parking     ?? 0,
            description: data.description ?? '',
            address:     data.address     ?? '',
            city:        data.city        ?? 'Dubai',
            lat:         data.lat         ?? '',
            lng:         data.lng         ?? '',
            agentId:     data.agentId     ?? '',
            featured:    data.featured    ?? false,
          })
          setUploadedImages(data.images?.map(img => getImageUrl(img.url)) ?? [])
        })
        .catch(() => {
          toast.error('Failed to load listing.')
          navigate('/admin/properties')
        })
        .finally(() => setLoadingData(false))
    }
  }, [slug, isEditing, reset, navigate])

  // Image upload
  const handleImageFiles = async (files) => {
    if (!files?.length) return
    setUploading(true)
    setImagesError('')
    const tid = toast.loading('Uploading images...')
    try {
      const uploaded = await uploadFiles(files)
      setUploadedImages(prev => [...prev, ...uploaded.map(f => getImageUrl(f.url))])
      toast.dismiss(tid)
    } catch {
      toast.dismiss(tid)
      toast.error('Image upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    handleImageFiles(e.dataTransfer.files)
  }

  // Submit
  const onSubmit = async (values) => {
    if (uploadedImages.length === 0) {
      setImagesError('Add at least one image.')
      return
    }

    const images = uploadedImages.map((url, i) => ({
      url: url.replace(/^https?:\/\/localhost:\d+/, ''),
      alt: values.title,
      order: i,
      isPrimary: i === 0,
    }))

    const payload = { ...values, country: 'UAE', images }

    const tid = toast.loading(isEditing ? 'Updating listing...' : 'Creating listing...')
    try {
      if (isEditing) {
        await api.put(`/properties/${propertyId}`, payload)
      } else {
        await api.post('/properties', payload)
      }
      toast.dismiss(tid)
      toast.success(isEditing ? 'Listing updated!' : 'Listing created!')
      navigate('/admin/properties')
    } catch (err) {
      toast.dismiss(tid)
      toast.error(err.response?.data?.error || 'Failed to save listing.')
    }
  }

  // Loading skeleton while fetching edit data
  if (loadingData) {
    return (
      <div className="space-y-6 max-w-5xl">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <Skeleton className="h-7 w-48 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {[120, 200, 300].map((h, i) => <Skeleton key={i} className={`h-${h > 150 ? '48' : '28'} w-full rounded-xl`} />)}
          </div>
          <div className="space-y-6">
            {[1,2,3].map(i => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="outline"
            size="icon"
            asChild
            className="shrink-0 h-9 w-9 rounded-lg border-border/60"
          >
            <Link to="/admin/properties">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-0.5">
              <Link to="/admin/properties" className="hover:text-foreground transition-colors">
                Listings
              </Link>
              <span>/</span>
              <span>{isEditing ? 'Edit Listing' : 'New Listing'}</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-foreground truncate">
              {isEditing ? 'Edit Listing' : 'Add New Listing'}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            onClick={() => navigate('/admin/properties')}
            className="rounded-xl border-border/60"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting || uploading}
            className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          >
            <Save className="h-4 w-4" />
            {isSubmitting ? 'Saving…' : isEditing ? 'Update Listing' : 'Create Listing'}
          </Button>
        </div>
      </div>

      {/* Form body */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* ── Left column (main content) ── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Basic info */}
            <FormSection title="Basic Information">
              <Field label="Title" error={errors.title?.message}>
                <Input
                  {...register('title')}
                  placeholder="e.g. Modern 2BR Apartment in Downtown Dubai"
                  className={cn('rounded-xl', errors.title && 'border-destructive')}
                />
              </Field>

              <Field label="Description" error={errors.description?.message}>
                <textarea
                  {...register('description')}
                  rows={5}
                  placeholder="Describe the property, its features and surroundings…"
                  className={cn(
                    'w-full rounded-xl border border-input bg-background px-3 py-2 text-sm',
                    'placeholder:text-muted-foreground resize-none',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    errors.description && 'border-destructive',
                  )}
                />
              </Field>
            </FormSection>

            {/* Images */}
            <FormSection title="Images">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={e => handleImageFiles(e.target.files)}
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
                className={cn(
                  'border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer',
                  'hover:border-primary/40 hover:bg-muted/20',
                  imagesError ? 'border-destructive/50' : 'border-border',
                )}
              >
                {uploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                    <p className="text-sm text-muted-foreground">Uploading…</p>
                  </div>
                ) : (
                  <>
                    <ImageIcon className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground">Click or drag images here</p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WEBP — max 10MB each</p>
                  </>
                )}
              </div>
              {imagesError && <p className="text-xs text-destructive">{imagesError}</p>}
              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-1">
                  {uploadedImages.map((url, i) => (
                    <div key={i} className="relative group aspect-square">
                      <img
                        src={url}
                        alt=""
                        className="h-full w-full rounded-lg object-cover border border-border"
                      />
                      <button
                        type="button"
                        onClick={() => setUploadedImages(prev => prev.filter((_, idx) => idx !== i))}
                        className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      {i === 0 && (
                        <span className="absolute bottom-0 inset-x-0 text-center text-white text-[9px] font-bold bg-primary/80 rounded-b-lg py-0.5">
                          Cover
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </FormSection>

            {/* Location */}
            <FormSection title="Location">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Address" error={errors.address?.message}>
                  <Input
                    {...register('address')}
                    placeholder="e.g. Downtown Dubai"
                    className={cn('rounded-xl', errors.address && 'border-destructive')}
                  />
                </Field>
                <Field label="City" error={errors.city?.message}>
                  <Input
                    {...register('city')}
                    className={cn('rounded-xl', errors.city && 'border-destructive')}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Latitude" hint="Optional — enables map pin" error={errors.lat?.message}>
                  <Input
                    {...register('lat')}
                    type="number"
                    step="any"
                    placeholder="25.2048"
                    className="rounded-xl"
                  />
                </Field>
                <Field label="Longitude" hint="Optional — enables map pin" error={errors.lng?.message}>
                  <Input
                    {...register('lng')}
                    type="number"
                    step="any"
                    placeholder="55.2708"
                    className="rounded-xl"
                  />
                </Field>
              </div>
            </FormSection>
          </div>

          {/* ── Right column (settings) ── */}
          <div className="space-y-6">

            {/* Status & Type */}
            <FormSection title="Listing Details">
              <Field label="Listing Type" error={errors.type?.message}>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="BUY">Buy</SelectItem>
                        <SelectItem value="RENT">Rent</SelectItem>
                        <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field label="Status" error={errors.status?.message}>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="DRAFT">Draft</SelectItem>
                        <SelectItem value="SOLD">Sold</SelectItem>
                        <SelectItem value="RENTED">Rented</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field label="Assign Agent" error={errors.agentId?.message}>
                <Controller
                  name="agentId"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={cn('rounded-xl', errors.agentId && 'border-destructive')}>
                        <SelectValue placeholder="Select agent…" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {agents.map(a => (
                          <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-sm font-medium text-foreground">Featured</p>
                  <p className="text-xs text-muted-foreground">Show on homepage</p>
                </div>
                <Controller
                  name="featured"
                  control={control}
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
            </FormSection>

            {/* Pricing */}
            <FormSection title="Pricing & Size">
              <Field label="Price (AED)" error={errors.price?.message}>
                <Input
                  {...register('price')}
                  type="number"
                  placeholder="2,500,000"
                  className={cn('rounded-xl', errors.price && 'border-destructive')}
                />
              </Field>
              <Field label="Area (sqft)" error={errors.area?.message}>
                <Input
                  {...register('area')}
                  type="number"
                  placeholder="1,200"
                  className={cn('rounded-xl', errors.area && 'border-destructive')}
                />
              </Field>
            </FormSection>

            {/* Rooms */}
            <FormSection title="Rooms">
              <Field label="Bedrooms" error={errors.bedrooms?.message}>
                <Input
                  {...register('bedrooms')}
                  type="number"
                  min="0"
                  placeholder="2"
                  className="rounded-xl"
                />
              </Field>
              <Field label="Bathrooms" error={errors.bathrooms?.message}>
                <Input
                  {...register('bathrooms')}
                  type="number"
                  min="0"
                  placeholder="2"
                  className="rounded-xl"
                />
              </Field>
              <Field label="Parking" error={errors.parking?.message}>
                <Input
                  {...register('parking')}
                  type="number"
                  min="0"
                  placeholder="1"
                  className="rounded-xl"
                />
              </Field>
            </FormSection>

          </div>
        </div>
      </form>
    </div>
  )
}
