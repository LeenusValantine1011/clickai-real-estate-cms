import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2, Users, FileText, MessageSquare, ArrowRight,
  Plus, TrendingUp, Eye, ArrowUpRight, Activity,
} from 'lucide-react'
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  AreaChart, Area, ResponsiveContainer, BarChart, Bar, XAxis, Tooltip,
} from 'recharts'
import api from '@/lib/api'
import { formatPrice, getImageUrl, cn } from '@/lib/utils'

const sparkData = [
  { v: 4 }, { v: 7 }, { v: 5 }, { v: 9 }, { v: 6 }, { v: 11 }, { v: 8 }, { v: 14 },
]

const weeklyData = [
  { day: 'Mon', views: 45, inquiries: 3 },
  { day: 'Tue', views: 52, inquiries: 5 },
  { day: 'Wed', views: 38, inquiries: 2 },
  { day: 'Thu', views: 65, inquiries: 7 },
  { day: 'Fri', views: 48, inquiries: 4 },
  { day: 'Sat', views: 72, inquiries: 8 },
  { day: 'Sun', views: 55, inquiries: 6 },
]

const statusStyles = {
  ACTIVE:  'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800',
  DRAFT:   'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800',
  SOLD:    'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-900 dark:text-gray-400 dark:border-gray-700',
  RENTED:  'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800',
  NEW:     'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800',
  READ:    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800',
  REPLIED: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800',
}

function StatCard({ label, value, icon: Icon, trend, sparkColor, loading }) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground font-medium">{label}</span>
              <div className="h-9 w-9 rounded-lg bg-primary/8 flex items-center justify-center">
                <Icon className="h-4.5 w-4.5 text-primary" />
              </div>
            </div>
            <div className="text-3xl font-bold text-foreground tracking-tight mb-1">{value}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mb-4">
              <TrendingUp className="h-3 w-3 text-emerald-500" />
              <span className="text-emerald-600 font-medium">{trend}</span>
            </p>
            <ResponsiveContainer width="100%" height={36}>
              <AreaChart data={sparkData}>
                <defs>
                  <linearGradient id={`g-${label.replace(/\s/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={sparkColor} stopOpacity={0.15} />
                    <stop offset="100%" stopColor={sparkColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={sparkColor}
                  fill={`url(#g-${label.replace(/\s/g, '')})`}
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState({ properties: 0, agents: 0, posts: 0, inquiries: 0, newInquiries: 0 })
  const [recentProperties, setRecentProperties] = useState([])
  const [recentInquiries, setRecentInquiries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [propsRes, agentsRes, blogRes, contactRes] = await Promise.all([
          api.get('/properties?status=all&limit=5'),
          api.get('/agents'),
          api.get('/blog'),
          api.get('/contact?limit=5'),
        ])
        const properties = propsRes.data.properties || []
        const agents     = agentsRes.data || []
        const posts      = blogRes.data.posts || []
        const contacts   = contactRes.data.contacts || []

        setStats({
          properties: propsRes.data.total || properties.length,
          agents:     agents.length,
          posts:      blogRes.data.total || posts.length,
          inquiries:  contactRes.data.total || contacts.length,
          newInquiries: contacts.filter(c => c.status === 'NEW').length,
        })
        setRecentProperties(properties.slice(0, 5))
        setRecentInquiries(contacts.slice(0, 5))
      } catch (err) {
        console.error('Dashboard fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  const statCards = [
    { label: 'Total Listings',  value: stats.properties, icon: Building2,     sparkColor: 'hsl(199, 89%, 48%)',  trend: `${stats.properties} listings` },
    { label: 'Active Agents',   value: stats.agents,     icon: Users,         sparkColor: 'hsl(173, 58%, 39%)',  trend: `${stats.agents} team members` },
    { label: 'Blog Posts',      value: stats.posts,      icon: FileText,      sparkColor: 'hsl(43, 74%, 66%)',   trend: `${stats.posts} published` },
    { label: 'New Inquiries',   value: stats.newInquiries, icon: MessageSquare, sparkColor: 'hsl(346, 63%, 56%)', trend: `${stats.inquiries} total` },
  ]

  return (
    <div className="space-y-8 max-w-[1400px]">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Welcome back! Here's your platform overview.
          </p>
        </div>
        <Button asChild className="rounded-lg shadow-sm">
          <Link to="/admin/properties" className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Listing
          </Link>
        </Button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} loading={loading} />
        ))}
      </div>

      {/* Charts + Quick Actions Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly Activity Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-sm font-semibold">Weekly Activity</CardTitle>
              <CardDescription className="text-xs">Views and inquiries this week</CardDescription>
            </div>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData} barGap={2}>
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: 'hsl(215, 14%, 46%)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  }}
                  cursor={{ fill: 'hsl(var(--muted))', radius: 4 }}
                />
                <Bar dataKey="views" fill="hsl(199, 89%, 48%)" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="inquiries" fill="hsl(173, 58%, 39%)" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-6 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Views
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: 'hsl(173, 58%, 39%)' }} /> Inquiries
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: 'Add Listing',     to: '/admin/properties', icon: Building2,     color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400' },
              { label: 'Write Blog Post',  to: '/admin/blog',       icon: FileText,      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400' },
              { label: 'View Inquiries',   to: '/admin/inquiries',  icon: MessageSquare, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400' },
              { label: 'Manage Agents',    to: '/admin/agents',     icon: Users,         color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400' },
            ].map(({ label, to, icon: Icon, color }) => (
              <Link key={to} to={to}>
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group cursor-pointer">
                  <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center shrink-0', color)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors flex-1">{label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Listings */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-sm font-semibold">Recent Listings</CardTitle>
              <CardDescription className="text-xs">Latest property additions</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="text-xs h-7 px-2 rounded-md">
              <Link to="/admin/properties" className="flex items-center gap-1">
                View all <ArrowUpRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="px-6 pb-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-10 w-12 rounded-lg shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentProperties.length === 0 ? (
              <div className="px-6 pb-6 pt-4 text-center">
                <Building2 className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-3">No properties yet</p>
                <Button size="sm" variant="outline" asChild className="rounded-lg text-xs">
                  <Link to="/admin/properties">Add your first listing</Link>
                </Button>
              </div>
            ) : (
              <div>
                {recentProperties.map((p, i) => {
                  const img = p.images?.find(im => im.isPrimary) || p.images?.[0]
                  return (
                    <div
                      key={p.id}
                      className={cn(
                        'flex items-center gap-3 px-6 py-3 hover:bg-muted/40 transition-colors',
                        i < recentProperties.length - 1 && 'border-b border-border/50'
                      )}
                    >
                      <div className="h-10 w-12 rounded-lg overflow-hidden bg-muted shrink-0">
                        {img?.url ? (
                          <img src={getImageUrl(img.url)} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <Building2 className="h-4 w-4 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{p.title}</p>
                        <p className="text-xs text-muted-foreground">{p.city} · {formatPrice(p.price)}</p>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn('text-[10px] font-semibold shrink-0 border', statusStyles[p.status])}
                      >
                        {p.status}
                      </Badge>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Inquiries */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-sm font-semibold">Recent Inquiries</CardTitle>
              <CardDescription className="text-xs">Latest contact submissions</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="text-xs h-7 px-2 rounded-md">
              <Link to="/admin/inquiries" className="flex items-center gap-1">
                View all <ArrowUpRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="px-6 pb-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-full shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-1/3" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentInquiries.length === 0 ? (
              <div className="px-6 pb-6 pt-4 text-center">
                <MessageSquare className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No inquiries yet</p>
              </div>
            ) : (
              <div>
                {recentInquiries.map((inq, i) => (
                  <div
                    key={inq.id}
                    className={cn(
                      'flex items-center gap-3 px-6 py-3 hover:bg-muted/40 transition-colors',
                      i < recentInquiries.length - 1 && 'border-b border-border/50'
                    )}
                  >
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                      {inq.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{inq.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {inq.property?.title || 'General inquiry'}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn('text-[10px] font-semibold shrink-0 border', statusStyles[inq.status])}
                    >
                      {inq.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
