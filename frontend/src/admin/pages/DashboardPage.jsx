import { useEffect, useState, useCallback } from 'react';
import { Users, ShoppingBag, GitPullRequestArrow, Store, UserCheck, UserX, UserMinus, Package, Archive, Trash2 } from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import StatCard from '../components/shared/StatCard';
import PageHeader from '../components/shared/PageHeader';
import ErrorState from '../components/shared/ErrorState';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 shadow-card-lg text-xs">
      <p className="text-surface-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: <span className="font-semibold">{p.value}</span></p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [userGrowth, setUserGrowth] = useState([]);
  const [listingStats, setListingStats] = useState([]);
  const [requestStats, setRequestStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, growthRes, listingRes, reqRes] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getUserGrowth(30),
        dashboardService.getListingStats(30),
        dashboardService.getRequestStats(30),
      ]);
      setStats(statsRes.data.data);
      setUserGrowth(growthRes.data.data);
      setListingStats(listingRes.data.data);
      setRequestStats(reqRes.data.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Process listing stats for chart — group by date
  const processedListingStats = (() => {
    const dateMap = {};
    listingStats.forEach(({ date, status, count }) => {
      if (!dateMap[date]) dateMap[date] = { date };
      dateMap[date][status] = count;
    });
    return Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date));
  })();

  // Request pie data
  const requestPieData = requestStats.map((r) => ({ name: r.status, value: r.count }));

  if (error) return <ErrorState message={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Platform overview for Campus Market — MITS Gwalior" />

      {/* ── Stats Cards ── */}
      <div>
        <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-3">Users</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={stats?.users.total} icon={Users} color="brand" loading={loading} />
          <StatCard label="Verified" value={stats?.users.verified} icon={UserCheck} color="green" loading={loading} />
          <StatCard label="Unverified" value={stats?.users.unverified} icon={UserX} color="yellow" loading={loading} />
          <StatCard label="Deactivated" value={stats?.users.deactivated} icon={UserMinus} color="red" loading={loading} />
        </div>
      </div>

      <div>
        <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-3">Listings</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Listings" value={stats?.listings.total} icon={ShoppingBag} color="brand" loading={loading} />
          <StatCard label="Active" value={stats?.listings.active} icon={Package} color="green" loading={loading} />
          <StatCard label="Sold" value={stats?.listings.sold} icon={Archive} color="blue" loading={loading} />
          <StatCard label="Removed" value={stats?.listings.removed} icon={Trash2} color="red" loading={loading} />
        </div>
      </div>

      <div>
        <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-3">Requests & Shops</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Requests" value={stats?.requests.total} icon={GitPullRequestArrow} color="brand" loading={loading} />
          <StatCard label="Pending" value={stats?.requests.pending} icon={GitPullRequestArrow} color="yellow" loading={loading} />
          <StatCard label="Accepted" value={stats?.requests.accepted} icon={GitPullRequestArrow} color="green" loading={loading} />
          <StatCard label="Active Shops" value={stats?.shops.total} icon={Store} color="purple" loading={loading} />
        </div>
      </div>

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-surface-200 mb-4">User Growth (last 30 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={userGrowth}>
              <defs>
                <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" name="New Users" stroke="#6366f1" fill="url(#userGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Listing Activity */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-surface-200 mb-4">Listing Activity (last 30 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={processedListingStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              <Bar dataKey="active" name="Active" fill="#10b981" radius={[3, 3, 0, 0]} />
              <Bar dataKey="sold" name="Sold" fill="#06b6d4" radius={[3, 3, 0, 0]} />
              <Bar dataKey="removed" name="Removed" fill="#ef4444" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Request Status Pie */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-surface-200 mb-4">Connect Request Breakdown</h3>
          {requestPieData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-surface-500 text-sm">No request data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={requestPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {requestPieData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Quick stats summary */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-surface-200 mb-4">Platform Summary</h3>
          <div className="space-y-3">
            {[
              { label: 'Verification Rate', value: stats ? `${stats.users.total > 0 ? Math.round((stats.users.verified / stats.users.total) * 100) : 0}%` : '—', color: 'text-emerald-400' },
              { label: 'Listing Active Rate', value: stats ? `${stats.listings.total > 0 ? Math.round((stats.listings.active / stats.listings.total) * 100) : 0}%` : '—', color: 'text-sky-400' },
              { label: 'Request Success Rate', value: stats ? `${stats.requests.total > 0 ? Math.round((stats.requests.accepted / stats.requests.total) * 100) : 0}%` : '—', color: 'text-brand-400' },
              { label: 'Active Shops', value: stats?.shops.total ?? '—', color: 'text-purple-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0">
                <span className="text-sm text-surface-400">{label}</span>
                <span className={`text-sm font-semibold ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
