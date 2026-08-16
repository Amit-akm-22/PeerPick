import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, ShoppingBag, GitPullRequestArrow,
  Store, Tag, Flag, Settings, X, ChevronRight, LogOut,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { NAV_ITEMS } from '../../constants';

const ICON_MAP = {
  LayoutDashboard, Users, ShoppingBag, GitPullRequestArrow,
  Store, Tag, Flag, Settings,
};

export default function Sidebar({ isOpen, onClose }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <>
      {/* Sidebar panel */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30
          flex flex-col w-64 bg-surface-900 border-r border-surface-800
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo + close button */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-surface-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <Store size={16} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-surface-100 leading-none">Campus Market</p>
              <p className="text-[10px] text-brand-400 font-medium mt-0.5">Admin Panel</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden btn-ghost p-1 rounded-lg"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {NAV_ITEMS.map(({ label, path, icon }) => {
            const Icon = ICON_MAP[icon];
            return (
              <NavLink
                key={path}
                to={path}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link group ${isActive ? 'active' : ''}`
                }
              >
                {Icon && <Icon size={18} className="shrink-0" />}
                <span className="flex-1">{label}</span>
                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </NavLink>
            );
          })}
        </nav>

        {/* Admin profile footer */}
        <div className="shrink-0 border-t border-surface-800 p-3">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {admin?.name?.charAt(0)?.toUpperCase() ?? 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-surface-200 truncate">{admin?.name ?? 'Admin'}</p>
              <p className="text-[10px] text-surface-500 truncate capitalize">{admin?.role?.replace('_', ' ')}</p>
            </div>
            <button
              onClick={handleLogout}
              className="btn-ghost p-1.5 rounded-lg text-surface-500 hover:text-red-400"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
