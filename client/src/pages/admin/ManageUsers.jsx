import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, X, UserCog, Mail, FileText, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'

export default function ManageUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Controlled form state
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users')
      setUsers(data || [])
    } catch (err) {
      toast.error('Failed to load users.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [])

  const openAdd = () => {
    setEditing(null)
    setForm({ name: '', email: '', password: '' })
    setError('')
    setShowForm(true)
  }

  const openEdit = (user) => {
    setEditing(user)
    setForm({ name: user.name, email: user.email, password: '' })
    setError('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditing(null)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!editing && !form.password) {
      setError('Password is required for new users.')
      return
    }

    setSubmitting(true)
    const payload = { name: form.name, email: form.email }
    if (form.password) payload.password = form.password

    try {
      if (editing) {
        await api.put(`/users/${editing.id}`, payload)
        toast.success('User updated!')
      } else {
        await api.post('/users', payload)
        toast.success('User created!')
      }
      await fetchUsers()
      closeForm()
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save user.'
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (user) => {
    if (!confirm(`Delete user "${user.name}"? This cannot be undone.`)) return
    try {
      await api.delete(`/users/${user.id}`)
      setUsers(prev => prev.filter(u => u.id !== user.id))
      toast.success('User deleted.')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete user.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal">Admin Users</h1>
          <p className="text-warm-gray text-sm mt-1">{users.length} admin account{users.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all text-sm"
        >
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 px-4 py-3 bg-teal/5 border border-teal/20 rounded-xl">
        <ShieldCheck className="w-5 h-5 text-teal shrink-0 mt-0.5" />
        <p className="text-sm text-teal">All accounts listed here have full admin access to the CMS. Only create accounts for trusted team members.</p>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-sand/50 shadow-soft overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-warm-gray">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <UserCog className="w-12 h-12 text-sand mx-auto mb-3" />
            <p className="text-warm-gray">No users found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-sand/50 bg-cream/30">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-warm-gray uppercase tracking-wider">User</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-warm-gray uppercase tracking-wider">Role</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-warm-gray uppercase tracking-wider">Blog Posts</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-warm-gray uppercase tracking-wider">Joined</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-warm-gray uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/50">
                {users.map(user => (
                  <tr key={user.id} className="hover:bg-cream/20 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="w-full h-full rounded-xl object-cover" />
                          ) : (
                            user.name?.charAt(0)
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-charcoal">{user.name}</p>
                          <p className="text-xs text-warm-gray flex items-center gap-1">
                            <Mail className="w-3 h-3" /> {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-teal/10 text-teal">{user.role}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-1.5 text-sm text-warm-gray">
                        <FileText className="w-3.5 h-3.5" />
                        {user._count?.posts ?? 0}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-warm-gray">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(user)}
                          className="p-2 rounded-lg hover:bg-cream/50 text-warm-gray hover:text-gold transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
                          disabled={users.length <= 1}
                          className="p-2 rounded-lg hover:bg-rose/5 text-warm-gray hover:text-rose transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          title={users.length <= 1 ? 'Cannot delete the last admin' : 'Delete user'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-charcoal/30 backdrop-blur-sm" onClick={closeForm} />
          <div className="relative bg-white rounded-2xl shadow-large w-full max-w-md p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold text-charcoal">
                {editing ? 'Edit User' : 'Add Admin User'}
              </h2>
              <button onClick={closeForm} className="p-2 rounded-lg hover:bg-sand/30 text-warm-gray"><X className="w-5 h-5" /></button>
            </div>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-rose/10 border border-rose/20 text-sm text-rose">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-warm-gray uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="mt-1.5 w-full px-4 py-2.5 rounded-xl bg-ivory border border-sand/50 text-charcoal focus:outline-none focus:border-teal/50 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-warm-gray uppercase tracking-wider">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  className="mt-1.5 w-full px-4 py-2.5 rounded-xl bg-ivory border border-sand/50 text-charcoal focus:outline-none focus:border-teal/50 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-warm-gray uppercase tracking-wider">
                  Password {editing && <span className="normal-case font-normal text-warm-gray-light">(leave blank to keep current)</span>}
                </label>
                <input
                  type="password"
                  required={!editing}
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder={editing ? '••••••••' : 'Min 8 characters'}
                  className="mt-1.5 w-full px-4 py-2.5 rounded-xl bg-ivory border border-sand/50 text-charcoal focus:outline-none focus:border-teal/50 text-sm"
                />
              </div>

              <div className="flex items-center gap-2 px-3 py-2.5 bg-cream/50 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-teal shrink-0" />
                <span className="text-xs text-warm-gray">This account will have full <strong>ADMIN</strong> access.</span>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeForm} className="flex-1 py-2.5 bg-sand/30 text-warm-gray font-semibold rounded-xl text-sm hover:bg-sand/50 transition-colors">Cancel</button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-primary text-primary-foreground font-semibold rounded-lg text-sm disabled:opacity-50 hover:bg-primary/90 transition-colors"
                >
                  {submitting ? 'Saving...' : editing ? 'Update User' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
