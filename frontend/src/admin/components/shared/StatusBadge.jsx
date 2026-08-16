/**
 * StatusBadge — renders a colour-coded pill for any status enum.
 */
const STATUS_CONFIG = {
  // User
  active_verified:   { label: 'Verified',    class: 'bg-emerald-950/60 text-emerald-400 ring-1 ring-emerald-800' },
  active_unverified: { label: 'Unverified',  class: 'bg-amber-950/60 text-amber-400 ring-1 ring-amber-800' },
  deactivated:       { label: 'Deactivated', class: 'bg-red-950/60 text-red-400 ring-1 ring-red-900' },
  // Listing
  active:            { label: 'Active',      class: 'bg-emerald-950/60 text-emerald-400 ring-1 ring-emerald-800' },
  sold:              { label: 'Sold',        class: 'bg-sky-950/60 text-sky-400 ring-1 ring-sky-800' },
  removed:           { label: 'Removed',     class: 'bg-red-950/60 text-red-400 ring-1 ring-red-900' },
  // Requests
  pending:           { label: 'Pending',     class: 'bg-amber-950/60 text-amber-400 ring-1 ring-amber-800' },
  accepted:          { label: 'Accepted',    class: 'bg-emerald-950/60 text-emerald-400 ring-1 ring-emerald-800' },
  rejected:          { label: 'Rejected',    class: 'bg-red-950/60 text-red-400 ring-1 ring-red-900' },
  closed_sold:       { label: 'Closed (Sold)',    class: 'bg-sky-950/60 text-sky-400 ring-1 ring-sky-800' },
  closed_removed:    { label: 'Closed (Removed)', class: 'bg-surface-800 text-surface-400 ring-1 ring-surface-700' },
  // Reports
  reviewed:          { label: 'Reviewed',    class: 'bg-blue-950/60 text-blue-400 ring-1 ring-blue-800' },
  resolved:          { label: 'Resolved',    class: 'bg-emerald-950/60 text-emerald-400 ring-1 ring-emerald-800' },
  dismissed:         { label: 'Dismissed',   class: 'bg-surface-800 text-surface-400 ring-1 ring-surface-700' },
  // Shop
  inactive:          { label: 'Inactive',    class: 'bg-surface-800 text-surface-400 ring-1 ring-surface-700' },
  // Conditions
  new:               { label: 'New',         class: 'bg-brand-950/60 text-brand-400 ring-1 ring-brand-800' },
  like_new:          { label: 'Like New',    class: 'bg-emerald-950/60 text-emerald-400 ring-1 ring-emerald-800' },
  good:              { label: 'Good',        class: 'bg-sky-950/60 text-sky-400 ring-1 ring-sky-800' },
  fair:              { label: 'Fair',        class: 'bg-amber-950/60 text-amber-400 ring-1 ring-amber-800' },
  poor:              { label: 'Poor',        class: 'bg-red-950/60 text-red-400 ring-1 ring-red-900' },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status];
  if (!config) {
    return (
      <span className="badge bg-surface-800 text-surface-400 ring-1 ring-surface-700">
        {status ?? 'Unknown'}
      </span>
    );
  }
  return (
    <span className={`badge ${config.class}`}>
      {config.label}
    </span>
  );
}
