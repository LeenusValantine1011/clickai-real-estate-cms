import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Plus, Edit2, Trash2, Eye, EyeOff, Calendar, Upload, X, FileText,
  MoreHorizontal, Bold, Italic, List, ListOrdered, Heading2, Heading3,
  Undo, Redo, ArrowUpDown,
} from 'lucide-react'
import { toast } from 'sonner'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import {
  useReactTable, getCoreRowModel, getSortedRowModel,
  getPaginationRowModel, flexRender,
} from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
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
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import api, { uploadFiles } from '@/lib/api'
import { getImageUrl, cn } from '@/lib/utils'

// ── TipTap Toolbar ─────────────────────────────────────────────────────────
function EditorToolbar({ editor }) {
  if (!editor) return null
  const btn = (action, isActive, title, children) => (
    <button
      type="button"
      onClick={action}
      title={title}
      className={cn(
        'p-1.5 rounded-lg text-sm transition-colors',
        isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      {children}
    </button>
  )
  return (
    <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-border bg-muted/40">
      {btn(() => editor.chain().focus().toggleBold().run(),       editor.isActive('bold'),                    'Bold',         <Bold className="h-4 w-4" />)}
      {btn(() => editor.chain().focus().toggleItalic().run(),     editor.isActive('italic'),                  'Italic',       <Italic className="h-4 w-4" />)}
      <div className="w-px h-4 bg-border mx-1" />
      {btn(() => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }), 'H2', <Heading2 className="h-4 w-4" />)}
      {btn(() => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }), 'H3', <Heading3 className="h-4 w-4" />)}
      <div className="w-px h-4 bg-border mx-1" />
      {btn(() => editor.chain().focus().toggleBulletList().run(),  editor.isActive('bulletList'),  'Bullet list',  <List className="h-4 w-4" />)}
      {btn(() => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'), 'Ordered list', <ListOrdered className="h-4 w-4" />)}
      <div className="w-px h-4 bg-border mx-1" />
      {btn(() => editor.chain().focus().undo().run(), false, 'Undo', <Undo className="h-4 w-4" />)}
      {btn(() => editor.chain().focus().redo().run(), false, 'Redo', <Redo className="h-4 w-4" />)}
    </div>
  )
}

// ── Blog Post Form ──────────────────────────────────────────────────────────
function BlogForm({ open, onClose, editing, onSaved }) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [published, setPublished] = useState(false)
  const fileInputRef = useRef(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Write your article content here...' }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none min-h-[200px] px-4 py-3 focus:outline-none text-foreground',
      },
    },
  })

  useEffect(() => {
    if (open && editor) {
      editor.commands.setContent(editing?.content || '')
      setCoverUrl(editing?.coverImage ? getImageUrl(editing.coverImage) : '')
      setPublished(editing?.published ?? false)
      setError('')
    }
  }, [open, editing, editor])

  const handleCoverUpload = async (files) => {
    if (!files || files.length === 0) return
    setUploading(true)
    const tid = toast.loading('Uploading cover...')
    try {
      const uploaded = await uploadFiles([files[0]])
      setCoverUrl(getImageUrl(uploaded[0]?.url || ''))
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
    const content = editor?.getHTML() || ''
    if (!content || content === '<p></p>') {
      setError('Content is required.')
      setSubmitting(false)
      return
    }
    const tagsRaw = fd.get('tags') || ''
    const payload = {
      title:      fd.get('title'),
      excerpt:    fd.get('excerpt'),
      content,
      category:   fd.get('category'),
      tags:       tagsRaw.split(',').map(t => t.trim()).filter(Boolean),
      published,
      coverImage: coverUrl ? coverUrl.replace('http://localhost:5001', '') : null,
    }
    const tid = toast.loading(editing ? 'Updating post...' : 'Creating post...')
    try {
      if (editing) {
        await api.put(`/blog/${editing.id}`, payload)
      } else {
        await api.post('/blog', payload)
      }
      toast.dismiss(tid)
      toast.success(editing ? 'Post updated!' : 'Post created!')
      onSaved()
      onClose()
    } catch (err) {
      toast.dismiss(tid)
      const msg = err.response?.data?.error || 'Failed to save post.'
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{editing ? 'Edit Post' : 'New Blog Post'}</DialogTitle>
        </DialogHeader>

        {error && (
          <div className="px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive">{error}</div>
        )}

        <form key={editing?.id ?? 'new'} onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input name="title" defaultValue={editing?.title} required placeholder="Article title" />
          </div>

          {/* Cover Image */}
          <div className="space-y-1.5">
            <Label>Cover Image</Label>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleCoverUpload(e.target.files)} />
            {coverUrl ? (
              <div className="relative rounded-xl overflow-hidden">
                <img src={coverUrl} alt="" className="w-full h-44 object-cover" />
                <button
                  type="button"
                  onClick={() => setCoverUrl('')}
                  className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-destructive text-white flex items-center justify-center"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-xl p-5 text-center hover:border-primary/40 hover:bg-muted/30 transition-colors cursor-pointer"
              >
                {uploading
                  ? <p className="text-sm text-muted-foreground">Uploading...</p>
                  : <><Upload className="h-5 w-5 text-muted-foreground/50 mx-auto mb-1.5" /><p className="text-sm text-muted-foreground">Upload cover image</p></>
                }
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input name="category" defaultValue={editing?.category} required placeholder="Market Insights" />
            </div>
            <div className="space-y-1.5">
              <Label>Tags <span className="text-muted-foreground font-normal">(comma separated)</span></Label>
              <Input name="tags" defaultValue={editing?.tags?.join(', ')} placeholder="dubai, luxury, off-plan" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Excerpt</Label>
            <textarea
              name="excerpt"
              rows={2}
              defaultValue={editing?.excerpt}
              required
              placeholder="Brief summary shown on the blog listing..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
            />
          </div>

          {/* Rich Text Content */}
          <div className="space-y-1.5">
            <Label>Content</Label>
            <div className="rounded-xl border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-ring transition-shadow">
              <EditorToolbar editor={editor} />
              <EditorContent editor={editor} />
            </div>
          </div>

          <div className="flex items-center gap-3 py-1">
            <Switch id="publish-post" checked={published} onCheckedChange={setPublished} />
            <Label htmlFor="publish-post" className="cursor-pointer font-normal">
              Publish immediately
            </Label>
          </div>

          <div className="flex gap-3 pt-2 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 rounded-xl">Cancel</Button>
            <Button type="submit" disabled={submitting || uploading} className="flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
              {submitting ? 'Saving...' : editing ? 'Update Post' : 'Publish Post'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ManageBlog() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sorting, setSorting] = useState([])
  const [rowSelection, setRowSelection] = useState({})
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  const fetchPosts = useCallback(async () => {
    try {
      const { data } = await api.get('/blog')
      setPosts(data.posts || [])
    } catch { toast.error('Failed to load posts.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchPosts() }, [fetchPosts])

  const togglePublish = async (post) => {
    const tid = toast.loading(post.published ? 'Unpublishing...' : 'Publishing...')
    try {
      await api.put(`/blog/${post.id}`, { published: !post.published })
      setPosts(prev => prev.map(p => p.id === post.id ? { ...p, published: !p.published } : p))
      toast.dismiss(tid)
      toast.success(post.published ? 'Post unpublished.' : 'Post published!')
    } catch {
      toast.dismiss(tid)
      toast.error('Failed to update status.')
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const tid = toast.loading('Deleting post...')
    try {
      await api.delete(`/blog/${deleteId}`)
      toast.dismiss(tid)
      toast.success('Post deleted.')
      setDeleteId(null)
      fetchPosts()
    } catch (err) {
      toast.dismiss(tid)
      toast.error(err.response?.data?.error || 'Failed to delete.')
    }
  }

  const columns = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={v => table.toggleAllPageRowsSelected(!!v)} />
      ),
      cell: ({ row }) => (
        <Checkbox checked={row.getIsSelected()} onCheckedChange={v => row.toggleSelected(!!v)} />
      ),
      enableSorting: false,
    },
    {
      id: 'post',
      accessorKey: 'title',
      header: ({ column }) => (
        <Button variant="ghost" size="sm" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-auto p-0 font-semibold hover:bg-transparent">
          Post <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => {
        const p = row.original
        return (
          <div className="flex items-center gap-3">
            <div className="h-10 w-14 rounded-lg overflow-hidden bg-muted shrink-0">
              {p.coverImage ? (
                <img src={getImageUrl(p.coverImage)} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground/40" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate max-w-[220px]">{p.title}</p>
              <p className="text-xs text-muted-foreground truncate max-w-[220px]">{p.excerpt}</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: ({ row }) => (
        <Badge variant="secondary" className="bg-rose/10 text-rose border-0 text-xs font-semibold">
          {row.getValue('category')}
        </Badge>
      ),
    },
    {
      accessorKey: 'published',
      header: 'Status',
      cell: ({ row }) => {
        const p = row.original
        return (
          <button
            onClick={() => togglePublish(p)}
            className={cn(
              'flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full transition-colors',
              p.published
                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400'
                : 'bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400'
            )}
          >
            {p.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            {p.published ? 'Published' : 'Draft'}
          </button>
        )
      },
    },
    {
      accessorKey: 'createdAt',
      header: ({ column }) => (
        <Button variant="ghost" size="sm" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-auto p-0 font-semibold hover:bg-transparent">
          Date <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => {
        const p = row.original
        const d = p.publishedAt || p.createdAt
        return (
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {new Date(d).toLocaleDateString('en-AE', { year: 'numeric', month: 'short', day: 'numeric' })}
          </span>
        )
      },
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
              {p.published && (
                <DropdownMenuItem asChild>
                  <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" className="cursor-pointer">
                    <Eye className="mr-2 h-4 w-4" /> Preview
                  </a>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => { setEditing(p); setFormOpen(true) }}>
                <Edit2 className="mr-2 h-4 w-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(p.id)}>
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const table = useReactTable({
    data: posts,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 15 } },
  })

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Blog Posts</h1>
          <p className="text-muted-foreground text-sm mt-1">{posts.length} posts total</p>
        </div>
        <Button
          onClick={() => { setEditing(null); setFormOpen(true) }}
          className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-sm transition-all"
        >
          <Plus className="mr-2 h-4 w-4" /> New Post
        </Button>
      </div>

      {/* Table */}
      <Card className="border-border/60">
        {loading ? (
          <div className="p-6 space-y-2">
            <Skeleton className="h-10 w-full rounded-lg" />
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FileText className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-semibold mb-1">No posts yet</h3>
            <p className="text-sm text-muted-foreground mb-6">Write your first blog post to engage visitors.</p>
            <Button onClick={() => { setEditing(null); setFormOpen(true) }} className="rounded-xl">
              <Plus className="mr-2 h-4 w-4" /> New Post
            </Button>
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
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/60">
              <p className="text-xs text-muted-foreground">
                Showing {table.getState().pagination.pageIndex * 15 + 1}–
                {Math.min((table.getState().pagination.pageIndex + 1) * 15, posts.length)} of {posts.length}
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="rounded-lg text-xs h-8">Previous</Button>
                <span className="text-xs text-muted-foreground px-1">Page {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}</span>
                <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="rounded-lg text-xs h-8">Next</Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Form */}
      <BlogForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null) }}
        editing={editing}
        onSaved={fetchPosts}
      />

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete post?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently remove the blog post.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
