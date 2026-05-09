import { DollarSign, Users, FileText, AlertTriangle, UserCheck, Activity } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { StatCard, PageHeader } from '../components/ui'
import { formatCurrency, formatDate } from '../utils/helpers'
import { revenueData, userGrowthData, recentActivities, payments, lawyers, contracts } from '../data/mockData'

const CHART_STYLE = {
  tooltip: {
    contentStyle: { background: '#111827', border: '1px solid #2D3748', borderRadius: 6, fontSize: 12 },
    labelStyle: { color: '#94A3B8' },
    itemStyle: { color: '#F1F5F9' },
  },
  tick: { fontSize: 11, fill: '#64748B' },
  grid: { stroke: '#2D3748', strokeDasharray: '3 3' },
}

const activityIcons = {
  lawyer_approved:  { icon: UserCheck, color: 'text-status-success' },
  payment_verified: { icon: DollarSign, color: 'text-status-info' },
  dispute_opened:   { icon: AlertTriangle, color: 'text-status-danger' },
  service_flagged:  { icon: Activity, color: 'text-status-warning' },
  contract_created: { icon: FileText, color: 'text-primary' },
  lawyer_applied:   { icon: Users, color: 'text-status-purple' },
}

const totalRevenue = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0)
const pendingDisputes = contracts.filter((c) => c.status === 'disputed').length
const pendingLawyers = lawyers.filter((l) => l.status === 'pending').length

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Overview of LegalAid platform activity" />

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value={formatCurrency(totalRevenue)} icon={DollarSign} color="success" trend={12.4} trendLabel="vs last month" />
        <StatCard label="Active Users" value="528" icon={Users} color="info" trend={8.1} trendLabel="vs last month" />
        <StatCard label="Pending Disputes" value={pendingDisputes} icon={AlertTriangle} color="danger" trend={-2} trendLabel="vs last month" />
        <StatCard label="Lawyer Approvals" value={pendingLawyers} icon={UserCheck} color="warning" trend={0} trendLabel="pending review" />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-5 gap-4">
        {/* Revenue chart */}
        <div className="card p-5 lg:col-span-3">
          <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">Monthly Revenue</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...CHART_STYLE.grid} />
              <XAxis dataKey="month" tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
              <YAxis tick={CHART_STYLE.tick} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip {...CHART_STYLE.tooltip} formatter={(v) => [formatCurrency(v), 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2} fill="url(#revGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* User growth */}
        <div className="card p-5 lg:col-span-2">
          <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">User Growth</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={userGrowthData} barSize={10} barGap={4}>
              <CartesianGrid {...CHART_STYLE.grid} />
              <XAxis dataKey="month" tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
              <YAxis tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
              <Tooltip {...CHART_STYLE.tooltip} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#64748B' }} />
              <Bar dataKey="clients" fill="#6366F1" radius={[3, 3, 0, 0]} name="Clients" />
              <Bar dataKey="lawyers" fill="#10B981" radius={[3, 3, 0, 0]} name="Lawyers" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-5 gap-4">
        {/* Recent transactions */}
        <div className="card lg:col-span-3">
          <div className="px-5 py-4 border-b border-bg-border">
            <p className="text-xs font-medium text-text-muted uppercase tracking-wider">Recent Transactions</p>
          </div>
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>ID</th><th>Client</th><th>Amount</th><th>Method</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.slice(0, 5).map((p) => (
                  <tr key={p.id}>
                    <td className="font-mono text-xs text-text-muted">{p.id}</td>
                    <td className="text-text-primary">{p.client}</td>
                    <td className="font-medium text-text-primary">{formatCurrency(p.amount)}</td>
                    <td>{p.method}</td>
                    <td>
                      <span className={`badge ${
                        p.status === 'paid' ? 'badge-success' :
                        p.status === 'pending_verification' ? 'badge-warning' :
                        p.status === 'refunded' ? 'badge-purple' : 'badge-danger'
                      }`}>
                        {p.status === 'pending_verification' ? 'Pending' : p.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity feed */}
        <div className="card lg:col-span-2">
          <div className="px-5 py-4 border-b border-bg-border">
            <p className="text-xs font-medium text-text-muted uppercase tracking-wider">Latest Activity</p>
          </div>
          <ul className="divide-y divide-bg-border/50">
            {recentActivities.map((a) => {
              const cfg = activityIcons[a.type] || { icon: Activity, color: 'text-text-muted' }
              const Icon = cfg.icon
              return (
                <li key={a.id} className="px-5 py-3 flex items-start gap-3">
                  <div className={`mt-0.5 flex-shrink-0 ${cfg.color}`}>
                    <Icon size={14} />
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary leading-snug">{a.message}</p>
                    <p className="text-[11px] text-text-muted mt-0.5">{a.time}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
