import { Menu, Bell, Search } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function TopNavbar({ onMenuClick }) {
  const { admin } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-surface-900 border-b border-surface-800 px-4 md:px-6 flex items-center justify-between gap-4 shrink-0">
      {/* Left: mobile menu + breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden btn-ghost p-2 rounded-lg"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <span className="hidden sm:block text-sm text-surface-400 font-medium">
          MITS Gwalior — Campus Market
        </span>
      </div>

      {/* Right: actions + profile */}
      <div className="flex items-center gap-2">
        {/* Notification bell (placeholder — no notification system in MVP) */}
        <button className="btn-ghost p-2 rounded-lg relative" aria-label="Notifications">
          <Bell size={18} />
        </button>

        {/* Admin profile chip */}
        <button
          onClick={() => navigate('/admin/settings')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-surface-800 transition-colors"
          aria-label="Admin settings"
        >
          <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center text-xs font-bold text-white">
            {admin?.name?.charAt(0)?.toUpperCase() ?? 'A'}
          </div>
          <span className="hidden sm:block text-sm text-surface-300 font-medium">
            {admin?.name ?? 'Admin'}
          </span>
        </button>
      </div>
    </header>
  );
}
