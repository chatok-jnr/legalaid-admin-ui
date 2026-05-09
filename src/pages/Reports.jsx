import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { PageHeader } from '../components/ui'
import { revenueData, lawyers, services, contracts, payments } from '../data/mockData'
import { formatCurrency } from '../utils/helpers'

const CHART_STYLE = {
  tooltip: { contentStyle: { background: '#111827', border: '1px solid #2D3748', borderRadius: 6, fontSize: 12 }, labelStyle: { color: '#94A3B8' } },
  tick: { fontSize: 11, fill: '#64748B' },
  grid: { stroke: '#2D3748', strokeDasharray: '3 3' },
}

const lawyerStatusData = [
  { name: 'Approved', value: lawyers.filter(l => l.status === 'approved').length, color: '#10B981' },
  { name: 'Pending', value: lawyers.filter(l => l.status === 'pending').length, color: '#F59E0B' },
  { name: 'Rejected', value: lawyers.filter(l => l.status === 'rejected').length, color: '#EF4444' },
]

const contractStatusData = [
  { name: 'Active', value: contracts.filter(c => c.status === 'active').length, color: '#6366F1' },
  { name: 'Completed', value: contracts.filter(c => c.status === 'completed').length, color: '#10B981' },
  { name: 'Disputed', value: contracts.filter(c => c.status === 'disputed').length, color: '#EF4444' },
  { name: 'Cancelled', value: contracts.filter(c => c.status === 'cancelled').length, color: '#64748B' },
  { name: 'Other', value: contracts.filter(c => !['active','completed','disputed','cancelled'].includes(c.status)).length, color: '#F59E0B' },
]

export default function Reports() {
  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Summary statistics and platform health metrics" />

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Revenue', value: formatCurrency(payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0)) },
          { label: 'Active Contracts', value: contracts.filter(c => c.status === 'active').length },
          { label: 'Total Lawyers', value: lawyers.filter(l => l.status === 'approved').length },
          { label: 'Live Services', value: services.filter(s => s.status === 'active').length },
        ].map((k) => (
          <div key={k.label} className="card px-4 py-4">
            <p className="text-xs text-text-muted mb-1">{k.label}</p>
            <p className="text-xl font-semibold text-text-primary">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Revenue Bar */}
        <div className="card p-5">
          <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">Revenue per Month</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueData} barSize={20}>
              <CartesianGrid {...CHART_STYLE.grid} />
              <XAxis dataKey="month" tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
              <YAxis tick={CHART_STYLE.tick} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip {...CHART_STYLE.tooltip} formatter={(v) => [formatCurrency(v), 'Revenue']} />
              <Bar dataKey="revenue" fill="#6366F1" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Lawyer status pie */}
        <div className="card p-5">
          <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">Lawyer Application Status</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={lawyerStatusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {lawyerStatusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
              <Tooltip {...CHART_STYLE.tooltip} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Contract distribution */}
        <div className="card p-5">
          <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">Contract Distribution</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={contractStatusData} cx="50%" cy="50%" outerRadius={80} paddingAngle={2} dataKey="value">
                {contractStatusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
              <Tooltip {...CHART_STYLE.tooltip} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Contracts per month */}
        <div className="card p-5">
          <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">Contracts per Month</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueData} barSize={20}>
              <CartesianGrid {...CHART_STYLE.grid} />
              <XAxis dataKey="month" tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
              <YAxis tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
              <Tooltip {...CHART_STYLE.tooltip} />
              <Bar dataKey="contracts" fill="#10B981" radius={[4,4,0,0]} name="Contracts" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
