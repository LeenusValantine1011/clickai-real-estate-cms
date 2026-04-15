import { useState, useEffect, useCallback, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Plus, Search, Eye, Trash2, Edit2, MoreHorizontal,
  ArrowUpDown, Building2,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  useReactTable, getCoreRowModel, getSortedRowModel,
  getPaginationRowModel, flexRender,
} from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import api from '@/lib/api'
import { formatPrice, getImageUrl, cn } from '@/lib/utils'

const statusConfig = {
  ACTIVE:  { label: 'Active',  className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  DRAFT:   { label: 'Draft',   className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  SOLD:    { label: 'Sold',    className: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400' },
  RENTED:  { label: 'Rented', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
}
const typeConfig = {
  BUY:        { label: 'Buy',        className: 'bg-teal/10 text-teal border-0' },
  RENT:       { label: 'Rent',       className: 'bg-rose/10 text-rose border-0' },
  COMMERCIAL: { label: 'Commercial', className: 'bg-terracotta/10 text-terracotta border-0' },
}

function StatusBadge({ status }) {
  const cfg = statusConfig[status] ?? { label: status, className: 'bg-gray-100 text-gray-600' }
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold', cfg.className)}>
      {cfg.label}
    </span>
  )
}
function TypeBadge({ type }) {
  const cfg = typeConfig[type] ?? { label: type, className: 'bg-gray-100 text-gray-600' }
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold', cfg.className)}>
      {cfg.label}
    </span>
  )
}

// ── [PropertyForm removed — now lives at /admin/properties/new and /admin/properties/:slug/edit]

function _PropertyForm({ open, onClose, editing, agents, onSaved }) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [uploadedImages, setUploadedImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [featured, setFeatured] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setUploadedImages(editing?.images?.map(img => getImageUrl(img.url)) || [])
      setFeatured(editing?.featured ?? false)
      setError('')
    }
  }, [open, editing])

  const handleImageFiles = async (files) => {
    if (!files || files.length === 0) return
    setUploading(true)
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const fd = new FormData(e.target)
    const images = uploadedImages.map((url, i) => ({
      url: url.replace('http://localhost:5001', ''),
      alt: fd.get('title') || '',
      order: i,
      isPrimary: i === 0,
    }))

    const payload = {
      title:       fd.get('title'),
      type:        fd.get('type'),
      status:      fd.get('status'),
      price:       parseFloat(fd.get('price')),
      area:        parseFloat(fd.get('area')),
      bedrooms:    parseInt(fd.get('bedrooms')) || 0,
      bathrooms:   parseInt(fd.get('bathrooms')) || 0,
      parking:     parseInt(fd.get('parking')) || 0,
      description: fd.get('description'),
      address:     fd.get('address'),
      city:        fd.get('city') || 'Dubai',
      country:     'UAE',
      lat:         fd.get('lat') ? parseFloat(fd.get('lat')) : null,
      lng:         fd.get('lng') ? parseFloat(fd.get('lng')) : null,
      agentId:     fd.get('agentId'),
      featured,
      images,
    }

    if (!payload.agentId) {
      setError('Please select an agent.')
      setSubmitting(false)
      return
    }

    const tid = toast.loading(editing ? 'Updating listing...' : 'Creating listing...')
    try {
      if (editing) {
        await api.put(`/properties/${editing.id}`, payload)
      } else {
        await api.post('/properties', payload)
      }
      toast.dismiss(tid)
      toast.success(editing ? 'Listing updated!' : 'Listing created!')
      onSaved()
      onClose()
    } catch (err) {
      toast.dismiss(tid)
      const msg = err.response?.data?.error || 'Failed to save listing.'
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {editing ? 'Edit Listing' : 'Add New Listing'}
          </DialogTitle>
        </DialogHeader>

        {error && (
          <div className="px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive">
            {error}
          </div>
        )}

        <form key={editing?.id ?? 'new'} onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input name="title" defaultValue={editing?.title} required placeholder="e.g. Modern 2BR in Downtown Dubai" />
          </div>

          {/* Type + Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select name="type" defaultValue={editing?.type || 'BUY'}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="BUY">Buy</SelectItem>
                  <SelectItem value="RENT">Rent</SelectItem>
                  <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select name="status" defaultValue={editing?.status || 'ACTIVE'}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="SOLD">Sold</SelectItem>
                  <SelectItem value="RENTED">Rented</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Price + Area + Beds */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Price (AED)</Label>
              <Input name="price" type="number" defaultValue={editing?.price} required placeholder="2500000" />
            </div>
            <div className="space-y-1.5">
              <Label>Area (sqft)</Label>
              <Input name="area" type="number" defaultValue={editing?.area} required placeholder="1200" />
            </div>
            <div className="space-y-1.5">
              <Label>Bedrooms</Label>
              <Input name="bedrooms" type="number" defaultValue={editing?.bedrooms} min="0" placeholder="2" />
            </div>
          </div>

          {/* Baths + Parking */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Bathrooms</Label>
              <Input name="bathrooms" type="number" defaultValue={editing?.bathrooms} min="0" placeholder="2" />
            </div>
            <div className="space-y-1.5">
              <Label>Parking</Label>
              <Input name="parking" type="number" defaultValue={editing?.parking} min="0" placeholder="1" />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label>Description</Label>
            <textarea
              name="description"
              rows={3}
              defaultValue={editing?.description}
              required
              placeholder="Describe the property..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
            />
          </div>

          {/* Address + City */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Address</Label>
              <Input name="address" defaultValue={editing?.address} required placeholder="Downtown Dubai" />
            </div>
            <div className="space-y-1.5">
              <Label>City</Label>
              <Input name="city" defaultValue={editing?.city || 'Dubai'} required />
            </div>
          </div>

          {/* Lat + Lng */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Latitude <span className="text-muted-foreground font-normal">(map pin)</span></Label>
              <Input name="lat" type="number" step="any" defaultValue={editing?.lat ?? ''} placeholder="25.2048" />
            </div>
            <div className="space-y-1.5">
              <Label>Longitude <span className="text-muted-foreground font-normal">(map pin)</span></Label>
              <Input name="lng" type="number" step="any" defaultValue={editing?.lng ?? ''} placeholder="55.2708" />
            </div>
          </div>

          {/* Agent */}
          <div className="space-y-1.5">
            <Label>Assign Agent</Label>
            <Select name="agentId" defaultValue={editing?.agentId || ''}>
              <SelectTrigger><SelectValue placeholder="Select agent..." /></SelectTrigger>
              <SelectContent>
                {agents.map(a => (
                  <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Featured toggle */}
          <div className="flex items-center gap-3 py-1">
            <Switch id="featured" checked={featured} onCheckedChange={setFeatured} />
            <Label htmlFor="featured" className="cursor-pointer font-normal">
              Featured listing <span className="text-muted-foreground">(shown on homepage)</span>
            </Label>
          </div>

          {/* Images */}
          <div className="space-y-2">
            <Label>Images</Label>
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
              className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/40 hover:bg-muted/30 transition-colors cursor-pointer"
            >
              {uploading ? (
                <p className="text-sm text-muted-foreground">Uploading...</p>
              ) : (
                <>
                  <Upload className="h-7 w-7 text-muted-foreground/50 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Click to upload or drag & drop</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">PNG, JPG, WEBP — 10MB max each</p>
                </>
              )}
            </div>
            {uploadedImages.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {uploadedImages.map((url, i) => (
                  <div key={i} className="relative group">
                    <img src={url} alt="" className="h-16 w-20 rounded-lg object-cover border border-border" />
                    <button
                      type="button"
                      onClick={() => setUploadedImages(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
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
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 rounded-xl">
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || uploading} className="flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
              {submitting ? 'Saving...' : editing ? 'Update Listing' : 'Create Listing'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ManageProperties() {
  const navigate = useNavigate()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sorting, setSorting] = useState([])
  const [rowSelection, setRowSelection] = useState({})
  const [deleteId, setDeleteId] = useState(null)

  const fetchProperties = useCallback(async () => {
    try {
      const { data } = await api.get('/properties?status=all&limit=200')
      setProperties(data.properties || [])
    } catch { /* silent */ }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchProperties()
  }, [fetchProperties])

  const filtered = useMemo(() => properties.filter(p => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false
    if (typeFilter !== 'all' && p.type !== typeFilter) return false
    if (globalFilter) {
      const s = globalFilter.toLowerCase()
      return p.title.toLowerCase().includes(s) || (p.address || '').toLowerCase().includes(s) || (p.city || '').toLowerCase().includes(s)
    }
    return true
  }), [properties, statusFilter, typeFilter, globalFilter])

  const columns = useMemo(() => [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
    },
    {
      id: 'property',
      accessorKey: 'title',
      header: ({ column }) => (
        <Button variant="ghost" size="sm" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-auto p-0 font-semibold hover:bg-transparent">
          Property <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => {
        const p = row.original
        const img = p.images?.find(i => i.isPrimary) || p.images?.[0]
        return (
          <div className="flex items-center gap-3">
            <div className="h-10 w-13 rounded-lg overflow-hidden bg-muted shrink-0">
              {img?.url ? (
                <img src={getImageUrl(img.url)} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground/40" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate max-w-[180px]">{p.title}</p>
              <p className="text-xs text-muted-foreground">{p.bedrooms}bd · {p.bathrooms}ba · {p.area} sqft</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => <TypeBadge type={row.getValue('type')} />,
    },
    {
      accessorKey: 'price',
      header: ({ column }) => (
        <Button variant="ghost" size="sm" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-auto p-0 font-semibold hover:bg-transparent">
          Price <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-sm font-semibold text-foreground">{formatPrice(row.getValue('price'))}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.getValue('status')} />,
    },
    {
      accessorKey: 'city',
      header: 'Location',
      cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.getValue('city')}</span>,
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const p = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-xl w-44">
              <DropdownMenuItem asChild>
                <a href={`/properties/${p.slug}`} target="_blank" rel="noreferrer" className="cursor-pointer">
                  <Eye className="mr-2 h-4 w-4" /> Preview
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate(`/admin/properties/${p.slug}/edit`)}>
                <Edit2 className="mr-2 h-4 w-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => setDeleteId(p.id)}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ], [navigate, setDeleteId])

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 15 } },
  })

  const selectedRows = table.getFilteredSelectedRowModel().rows

  const handleBulkDelete = async () => {
    const ids = selectedRows.map(r => r.original.id)
    const tid = toast.loading(`Deleting ${ids.length} listings...`)
    try {
      await Promise.all(ids.map(id => api.delete(`/properties/${id}`)))
      toast.dismiss(tid)
      toast.success(`${ids.length} listings deleted.`)
      setRowSelection({})
      fetchProperties()
    } catch {
      toast.dismiss(tid)
      toast.error('Some deletions failed.')
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const tid = toast.loading('Deleting listing...')
    try {
      await api.delete(`/properties/${deleteId}`)
      toast.dismiss(tid)
      toast.success('Listing deleted.')
      setDeleteId(null)
      fetchProperties()
    } catch (err) {
      toast.dismiss(tid)
      toast.error(err.response?.data?.error || 'Failed to delete.')
    }
  }

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Listings</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {filtered.length} of {properties.length} properties
          </p>
        </div>
        <Button
          onClick={() => navigate('/admin/properties/new')}
          className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all"
        >
          <Plus className="mr-2 h-4 w-4" /> Add Listing
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search listings..."
            className="pl-9 rounded-xl"
            value={globalFilter}
            onChange={e => setGlobalFilter(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 rounded-xl">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="DRAFT">Draft</SelectItem>
            <SelectItem value="SOLD">Sold</SelectItem>
            <SelectItem value="RENTED">Rented</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-40 rounded-xl">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="BUY">Buy</SelectItem>
            <SelectItem value="RENT">Rent</SelectItem>
            <SelectItem value="COMMERCIAL">Commercial</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Bulk action bar */}
      {selectedRows.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-2.5 bg-muted rounded-xl border border-border/60">
          <span className="text-sm font-medium">{selectedRows.length} selected</span>
          <Separator orientation="vertical" className="h-4" />
          <Button variant="destructive" size="sm" onClick={handleBulkDelete} className="rounded-lg text-xs h-7">
            <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete selected
          </Button>
          <Button variant="outline" size="sm" onClick={() => table.resetRowSelection()} className="rounded-lg text-xs h-7">
            Clear selection
          </Button>
        </div>
      )}

      {/* Table */}
      <Card className="border-border/60">
        {loading ? (
          <div className="p-6 space-y-2">
            <Skeleton className="h-10 w-full rounded-lg" />
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Building2 className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-semibold mb-1">No listings found</h3>
            <p className="text-sm text-muted-foreground mb-6">
              {globalFilter || statusFilter !== 'all' || typeFilter !== 'all'
                ? 'Try adjusting your filters.'
                : 'Create your first listing to get started.'}
            </p>
            {!globalFilter && statusFilter === 'all' && typeFilter === 'all' && (
              <Button onClick={() => navigate('/admin/properties/new')} className="rounded-xl">
                <Plus className="mr-2 h-4 w-4" /> Add Listing
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map(hg => (
                    <TableRow key={hg.id} className="border-border/60 hover:bg-transparent">
                      {hg.headers.map(header => (
                        <TableHead key={header.id} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows.map(row => (
                    <TableRow key={row.id} className="border-border/40 hover:bg-muted/40" data-state={row.getIsSelected() && 'selected'}>
                      {row.getVisibleCells().map(cell => (
                        <TableCell key={cell.id} className="py-3">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/60">
              <p className="text-xs text-muted-foreground">
                Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}–
                {Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, filtered.length)} of {filtered.length} results
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="rounded-lg text-xs h-8"
                >
                  Previous
                </Button>
                <span className="text-xs text-muted-foreground px-1">
                  Page {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="rounded-lg text-xs h-8"
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete listing?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The listing will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
