import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

/**
 * StatCard — dashboard metric card with icon, value, label, and optional trend.
 */
export default function StatCard({ label, value, icon: Icon, color = 'brand', trend, trendLabel, loading }) {
  const colorMap = {
    brand: 'text-brand-400 bg-brand-950/60',
    green: 'text-emerald-400 bg-emerald-950/60',
    yellow: 'text-amber-400 bg-amber-950/60',
    red: 'text-red-400 bg-red-950/60',
    blue: 'text-sky-400 bg-sky-950/60',
    purple: 'text-purple-400 bg-purple-950/60',
  };

  const iconClass = colorMap[color] || colorMap.brand;

  if (loading) {
    return (
      <div className="card p-5 skeleton-pulse">
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <div className="h-3 bg-surface-700 rounded w-24" />
            <div className="h-7 bg-surface-700 rounded w-16" />
          </div>
          <div className="w-10 h-10 bg-surface-700 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="card p-5 hover:border-surface-700 transition-colors duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-surface-500 uppercase tracking-wider mb-1">{label}</p>
          <p className="text-2xl font-bold text-surface-100 tabular-nums">
            {typeof value === 'number' ? value.toLocaleString('en-IN') : value ?? '—'}
          </p>
          {trendLabel && (
            <p className="text-xs text-surface-500 mt-1">{trendLabel}</p>
          )}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}>
            <Icon size={20} />
          </div>
        )}
      </div>

      {trend !== undefined && (
        <div className="mt-3 pt-3 border-t border-surface-800 flex items-center gap-1.5">
          {trend > 0 ? (
            <TrendingUp size={14} className="text-emerald-400" />
          ) : trend < 0 ? (
            <TrendingDown size={14} className="text-red-400" />
          ) : (
            <Minus size={14} className="text-surface-500" />
          )}
          <span className={`text-xs font-medium ${trend > 0 ? 'text-emerald-400' : trend < 0 ? 'text-red-400' : 'text-surface-500'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
          <span className="text-xs text-surface-500">vs last period</span>
        </div>
      )}
    </div>
  );
}
