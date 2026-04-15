import { useState, useEffect, useCallback } from 'react'
import { Mail, Phone, Clock, CheckCircle2, MessageSquare, Building2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import api from '@/lib/api'
import { cn } from '@/lib/utils'

const statusConfig = {
  NEW:     { label: 'New',     className: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  READ:    { label: 'Read',    className: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  REPLIED: { label: 'Replied', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
}

function StatusBadge({ status }) {
  const cfg = statusConfig[status] ?? { label: status, className: 'bg-gray-100 text-gray-600' }
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold', cfg.className)}>
      {cfg.label}
    </span>
  )
}

export default function Inquiries() {
  const [inquiries, setInquiries]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [filter, setFilter]         = useState('')
  const [selected, setSelected]     = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  const fetchInquiries = useCallback(async () => {
    try {
      const { data } = await api.get('/contact?limit=200')
      setInquiries(data.contacts || [])
    } catch { toast.error('Failed to load inquiries.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchInquiries() }, [fetchInquiries])

  const filtered = filter ? inquiries.filter(i => i.status === filter) : inquiries

  const statusCounts = {
    NEW:     inquiries.filter(i => i.status === 'NEW').length,
    READ:    inquiries.filter(i => i.status === 'READ').length,
    REPLIED: inquiries.filter(i => i.status === 'REPLIED').length,
  }

  const updateStatus = async (id, status) => {
    setUpdatingId(id)
    try {
      await api.put(`/contact/${id}`, { status })
      setInquiries(prev => prev.map(i => i.id === id ? { ...i, status } : i))
      if (selected?.id === id) setSelected(prev => ({ ...prev, status }))
      if (status === 'REPLIED') toast.success('Marked as replied.')
    } catch {
      toast.error('Failed to update status.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleSelect = (inq) => {
    setSelected(inq)
    if (inq.status === 'NEW') updateStatus(inq.id, 'READ')
  }

  const tabs = [
    { value: '', label: 'All', count: inquiries.length },
    { value: 'NEW', label: 'New', count: statusCounts.NEW },
    { value: 'READ', label: 'Read', count: statusCounts.READ },
    { value: 'REPLIED', label: 'Replied', count: statusCounts.REPLIED },
  ]

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Inquiries</h1>
        <p className="text-muted-foreground text-sm mt-1">{inquiries.length} total messages</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map(({ value, label, count }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2',
              filter === value
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-background text-muted-foreground border border-border/60 hover:border-primary/40 hover:text-foreground'
            )}
          >
            {label}
            <span className={cn('px-1.5 py-0.5 rounded-md text-xs', filter === value ? 'bg-white/20' : 'bg-muted')}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="border-border/60">
                <CardContent className="flex items-center gap-4 p-5">
                  <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-1/3 rounded" />
                    <Skeleton className="h-3 w-2/3 rounded" />
                  </div>
                  <Skeleton className="h-5 w-14 rounded-full" />
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="border-border/60 h-fit">
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-12 w-12 rounded-full mx-auto" />
              <Skeleton className="h-4 w-32 mx-auto rounded" />
              <Skeleton className="h-3 w-full rounded" />
              <Skeleton className="h-3 w-full rounded" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List */}
          <div className="lg:col-span-2">
            {filtered.length === 0 ? (
              <Card className="border-border/60">
                <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground/30 mb-4" />
                  <h3 className="text-lg font-semibold mb-1">No inquiries</h3>
                  <p className="text-sm text-muted-foreground">
                    {filter ? `No ${filter.toLowerCase()} inquiries.` : 'No messages received yet.'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {filtered.map(inq => (
                  <Card
                    key={inq.id}
                    onClick={() => handleSelect(inq)}
                    className={cn(
                      'border-border/60 cursor-pointer transition-all duration-200',
                      selected?.id === inq.id
                        ? 'border-primary/50 bg-primary/5 shadow-sm'
                        : 'hover:border-border hover:shadow-sm'
                    )}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                            {inq.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-foreground">{inq.name}</h4>
                            <p className="text-xs text-muted-foreground truncate">{inq.email}</p>
                          </div>
                        </div>
                        <StatusBadge status={inq.status} />
                      </div>
                      <p className="text-sm text-muted-foreground mt-3 line-clamp-2 leading-relaxed">{inq.message}</p>
                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/40">
                        {inq.property?.title ? (
                          <p className="text-xs text-primary font-medium flex items-center gap-1">
                            <Building2 className="h-3 w-3" /> {inq.property.title}
                          </p>
                        ) : (
                          <p className="text-xs text-muted-foreground">General inquiry</p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {new Date(inq.createdAt).toLocaleDateString('en-AE', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Detail Panel */}
          <div className="lg:sticky lg:top-6 self-start">
            <Card className="border-border/60">
              {selected ? (
                <CardContent className="p-6">
                  {/* Avatar + name */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl shrink-0">
                      {selected.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{selected.name}</h3>
                      <StatusBadge status={selected.status} />
                    </div>
                  </div>

                  {/* Contact details */}
                  <div className="space-y-3 mb-6">
                    <a href={`mailto:${selected.email}`} className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-primary transition-colors">
                      <Mail className="h-4 w-4 text-primary shrink-0" />
                      <span className="truncate">{selected.email}</span>
                    </a>
                    {selected.phone && (
                      <a href={`tel:${selected.phone}`} className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-primary transition-colors">
                        <Phone className="h-4 w-4 text-primary shrink-0" />
                        {selected.phone}
                      </a>
                    )}
                    <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4 text-primary shrink-0" />
                      {new Date(selected.createdAt).toLocaleString('en-AE')}
                    </div>
                  </div>

                  {/* Property interest */}
                  {selected.property?.title && (
                    <div className="mb-5 px-3 py-2.5 rounded-xl bg-primary/5 border border-primary/10">
                      <p className="text-xs text-primary font-semibold uppercase tracking-wider mb-0.5">Property Interest</p>
                      <p className="text-sm font-semibold text-foreground">{selected.property.title}</p>
                    </div>
                  )}

                  <Separator className="mb-5" />

                  {/* Message */}
                  <div className="mb-6">
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">Message</p>
                    <ScrollArea className="max-h-40">
                      <p className="text-sm text-foreground leading-relaxed bg-muted/40 rounded-xl p-4">
                        {selected.message}
                      </p>
                    </ScrollArea>
                  </div>

                  {/* Action */}
                  {selected.status !== 'REPLIED' ? (
                    <Button
                      onClick={() => updateStatus(selected.id, 'REPLIED')}
                      disabled={updatingId === selected.id}
                      className="w-full rounded-lg"
                    >
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      {updatingId === selected.id ? 'Updating...' : 'Mark as Replied'}
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => updateStatus(selected.id, 'READ')}
                      className="w-full rounded-xl"
                    >
                      Mark as Unread
                    </Button>
                  )}
                </CardContent>
              ) : (
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground/20 mb-4" />
                  <p className="text-sm text-muted-foreground">Select an inquiry to view details</p>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
