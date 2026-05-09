import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { PageHeader } from '../components/ui'
import { revenueData, userGrowthData } from '../data/mockData'
import { formatCurrency } from '../utils/helpers'

const CHART_STYLE = {
  tooltip: { contentStyle: { background: '#111827', border: '1px solid #2D3748', borderRadius: 6, fontSize: 12 }, labelStyle: { color: '#94A3B8' } },
  tick: { fontSize: 11, fill: '#64748B' },
  grid: { stroke: '#2D3748', strokeDasharray: '3 3' },
}

const conversionData = [
  { month: 'Oct', rate: 62 },
  { month: 'Nov', rate: 68 },
  { month: 'Dec', rate: 58 },
  { month: 'Jan', rate: 71 },
  { month: 'Feb', rate: 74 },
  { month: 'Mar', rate: 77 },
]

const avgOrderData = [
  { month: 'Oct', avg: 390 },
  { month: 'Nov', avg: 415 },
  { month: 'Dec', avg: 400 },
  { month: 'Jan', avg: 420 },
  { month: 'Feb', avg: 409 },
  { month: 'Mar', avg: 400 },
]

export default function Analytics() {
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="Deep-dive into platform metrics and growth trends" />

      <div className="grid gap-4">
        {/* Revenue & contracts combined */}
        <div className="card p-5">
          <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">Revenue vs Contracts</p>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={revenueData}>
              <CartesianGrid {...CHART_STYLE.grid} />
              <XAxis dataKey="month" tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={CHART_STYLE.tick} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <YAxis yAxisId="right" orientation="right" tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
              <Tooltip {...CHART_STYLE.tooltip} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
              <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2} dot={{ r: 3, fill: '#6366F1' }} name="Revenue" />
              <Line yAxisId="right" type="monotone" dataKey="contracts" stroke="#10B981" strokeWidth={2} dot={{ r: 3, fill: '#10B981' }} name="Contracts" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          {/* User growth area */}
          <div className="card p-5">
            <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">User Growth</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={userGrowthData}>
                <defs>
                  <linearGradient id="clientGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="lawyerGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...CHART_STYLE.grid} />
                <XAxis dataKey="month" tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
                <YAxis tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
                <Tooltip {...CHART_STYLE.tooltip} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
                <Area type="monotone" dataKey="clients" stroke="#6366F1" strokeWidth={2} fill="url(#clientGrad)" dot={false} name="Clients" />
                <Area type="monotone" dataKey="lawyers" stroke="#10B981" strokeWidth={2} fill="url(#lawyerGrad)" dot={false} name="Lawyers" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Conversion rate */}
          <div className="card p-5">
            <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">Conversion Rate (%)</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={conversionData}>
                <defs>
                  <linearGradient id="convGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...CHART_STYLE.grid} />
                <XAxis dataKey="month" tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
                <YAxis tick={CHART_STYLE.tick} axisLine={false} tickLine={false} domain={[50, 85]} />
                <Tooltip {...CHART_STYLE.tooltip} formatter={(v) => [`${v}%`, 'Conversion']} />
                <Area type="monotone" dataKey="rate" stroke="#F59E0B" strokeWidth={2} fill="url(#convGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Avg order value */}
        <div className="card p-5">
          <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">Average Order Value</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={avgOrderData}>
              <CartesianGrid {...CHART_STYLE.grid} />
              <XAxis dataKey="month" tick={CHART_STYLE.tick} axisLine={false} tickLine={false} />
              <YAxis tick={CHART_STYLE.tick} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} domain={[350, 450]} />
              <Tooltip {...CHART_STYLE.tooltip} formatter={(v) => [formatCurrency(v), 'Avg Order']} />
              <Line type="monotone" dataKey="avg" stroke="#818CF8" strokeWidth={2} dot={{ r: 3, fill: '#818CF8' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
