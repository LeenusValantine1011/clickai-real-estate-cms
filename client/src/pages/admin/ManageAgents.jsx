import { useState, useEffect, useRef, useCallback } from 'react'
import { Plus, Edit2, Trash2, Building2, Phone, Mail, Upload, X, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import api, { uploadFiles } from '@/lib/api'
import { getImageUrl, cn } from '@/lib/utils'

// ── Agent Form ────────────────────────────────────────────────────────────────
function AgentForm({ open, onClose, editing, onSaved }) {
  const [submitting, setSubmitting] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [featured, setFeatured] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setAvatarUrl(editing?.avatar ? getImageUrl(editing.avatar) : '')
      setFeatured(editing?.featured ?? false)
      setError('')
    }
  }, [open, editing])

  const handleAvatarUpload = async (files) => {
    if (!files || files.length === 0) return
    setUploading(true)
    const tid = toast.loading('Uploading photo...')
    try {
      const uploaded = await uploadFiles([files[0]])
      setAvatarUrl(getImageUrl(uploaded[0]?.url || ''))
      toast.dismiss(tid)
    } catch {
      toast.dismiss(tid)
      toast.error('Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const fd = new FormData(e.target)
    const payload = {
      name:           fd.get('name'),
      email:          fd.get('email'),
      phone:          fd.get('phone'),
      specialization: fd.get('specialization'),
      bio:            fd.get('bio'),
      linkedin:       fd.get('linkedin') || null,
      instagram:      fd.get('instagram') || null,
      avatar:         avatarUrl ? avatarUrl.replace('http://localhost:5001', '') : null,
      featured,
    }
    const tid = toast.loading(editing ? 'Updating agent...' : 'Creating agent...')
    try {
      if (editing) {
        await api.put(`/agents/${editing.id}`, payload)
      } else {
        await api.post('/agents', payload)
      }
      toast.dismiss(tid)
      toast.success(editing ? 'Agent updated!' : 'Agent created!')
      onSaved()
      onClose()
    } catch (err) {
      toast.dismiss(tid)
      const msg = err.response?.data?.error || 'Failed to save agent.'
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{editing ? 'Edit Agent' : 'Add Agent'}</DialogTitle>
        </DialogHeader>

        {error && (
          <div className="px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive">{error}</div>
        )}

        <form key={editing?.id ?? 'new'} onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar */}
          <div className="flex justify-center">
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleAvatarUpload(e.target.files)} />
            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative w-24 h-24 rounded-full border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary/40 transition-colors overflow-hidden group"
            >
              {uploading ? (
                <div className="h-6 w-6 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
              ) : avatarUrl ? (
                <>
                  <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Upload className="h-5 w-5 text-white" />
                  </div>
                </>
              ) : (
                <Upload className="h-6 w-6 text-muted-foreground/50" />
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Full Name</Label>
            <Input name="name" defaultValue={editing?.name} required placeholder="Sarah Al-Hassan" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input name="email" type="email" defaultValue={editing?.email} required placeholder="sarah@clickai.ae" />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input name="phone" type="tel" defaultValue={editing?.phone} required placeholder="+971 50 123 4567" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Specialization</Label>
            <Input name="specialization" defaultValue={editing?.specialization} required placeholder="Luxury Residential" />
          </div>

          <div className="space-y-1.5">
            <Label>Bio</Label>
            <textarea
              name="bio"
              rows={3}
              defaultValue={editing?.bio}
              required
              placeholder="Brief professional biography..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>LinkedIn <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <Input name="linkedin" defaultValue={editing?.linkedin} placeholder="https://linkedin.com/in/..." />
            </div>
            <div className="space-y-1.5">
              <Label>Instagram <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <Input name="instagram" defaultValue={editing?.instagram} placeholder="https://instagram.com/..." />
            </div>
          </div>

          <div className="flex items-center gap-3 py-1">
            <Switch id="agent-featured" checked={featured} onCheckedChange={setFeatured} />
            <Label htmlFor="agent-featured" className="cursor-pointer font-normal">Featured agent</Label>
          </div>

          <div className="flex gap-3 pt-2 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 rounded-xl">Cancel</Button>
            <Button type="submit" disabled={submitting || uploading} className="flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
              {submitting ? 'Saving...' : editing ? 'Update Agent' : 'Create Agent'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ManageAgents() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  const fetchAgents = useCallback(async () => {
    try {
      const { data } = await api.get('/agents')
      setAgents(data || [])
    } catch { /* silent */ }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchAgents() }, [fetchAgents])

  const handleDelete = async () => {
    if (!deleteId) return
    const tid = toast.loading('Deleting agent...')
    try {
      await api.delete(`/agents/${deleteId}`)
      toast.dismiss(tid)
      toast.success('Agent deleted.')
      setDeleteId(null)
      fetchAgents()
    } catch (err) {
      toast.dismiss(tid)
      toast.error(err.response?.data?.error || 'Failed to delete agent.')
    }
  }

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Agents</h1>
          <p className="text-muted-foreground text-sm mt-1">{agents.length} team members</p>
        </div>
        <Button
          onClick={() => { setEditing(null); setFormOpen(true) }}
          className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-sm transition-all"
        >
          <Plus className="mr-2 h-4 w-4" /> Add Agent
        </Button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="border-border/60 overflow-hidden">
              <Skeleton className="h-56 w-full rounded-none" />
              <CardContent className="p-5 space-y-2">
                <Skeleton className="h-4 w-2/3 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
                <Skeleton className="h-3 w-full rounded mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : agents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Users className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold mb-1">No agents yet</h3>
          <p className="text-sm text-muted-foreground mb-6">Add your first team member to get started.</p>
          <Button onClick={() => { setEditing(null); setFormOpen(true) }} className="rounded-xl">
            <Plus className="mr-2 h-4 w-4" /> Add Agent
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {agents.map(agent => (
            <Card key={agent.id} className="border-border/60 overflow-hidden group hover:shadow-md transition-shadow duration-300">
              {/* Photo */}
              <div className="relative h-56 overflow-hidden bg-muted">
                {agent.avatar ? (
                  <img
                    src={getImageUrl(agent.avatar)}
                    alt={agent.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal/8 to-sage/8">
                    <span className="font-display text-5xl font-bold text-teal/20">{agent.name?.charAt(0)}</span>
                  </div>
                )}
                {/* Actions overlay */}
                <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => { setEditing(agent); setFormOpen(true) }}
                    className="h-8 w-8 rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center text-foreground hover:text-gold shadow-sm transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteId(agent.id)}
                    className="h-8 w-8 rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center text-foreground hover:text-destructive shadow-sm transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Info */}
              <CardContent className="p-5">
                <h3 className="font-display text-lg font-semibold text-foreground">{agent.name}</h3>
                <p className="text-primary text-sm font-medium mt-0.5">{agent.specialization}</p>
                <p className="text-muted-foreground text-sm mt-2 line-clamp-2 leading-relaxed">{agent.bio}</p>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/60 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-primary/60" />
                    {agent._count?.properties ?? 0} listings
                  </div>
                  {agent.phone && (
                    <a href={`tel:${agent.phone}`} className="flex items-center gap-1.5 text-primary font-semibold hover:underline">
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Form */}
      <AgentForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null) }}
        editing={editing}
        onSaved={fetchAgents}
      />

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete agent?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the agent from your team.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
