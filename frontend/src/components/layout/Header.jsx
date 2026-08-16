import { NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, Store, PlusCircle, User, Heart, Bell } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { useState } from 'react';
import NotificationDropdown from './NotificationDropdown';

const NAV_LINKS = [
  { to: '/',       label: 'Home',   end: true  },
  { to: '/campus', label: 'Campus', end: false },
  { to: '/buy',    label: 'Browse', end: false },
];

export default function Header() {
  const navigate = useNavigate();
  const { wishlistIds, requireLogin, loggedIn, user, unreadCount } = useAppContext();
  const wishlistCount = wishlistIds.size;
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-ink/5 bg-white/70 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.02)]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center gap-2 sm:gap-6">

        {/* Brand */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 shrink-0 group"
          aria-label="Peerpick Home"
        >
          <img src="/image.png" alt="Peerpick Logo" className="w-11 h-11 rounded-xl object-cover transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 shrink-0 shadow-sm border-2 border-transparent hover:border-moss/20" />
          <img src="/image copy.png" alt="Peerpick" className="h-10 sm:h-11 object-contain" />
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5 ml-4" aria-label="Main navigation">
          {NAV_LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative px-4 py-2 rounded-full text-[14px] font-semibold transition-all duration-300 ease-out
                 ${isActive
                   ? 'text-moss bg-moss/10'
                   : 'text-ink/60 hover:text-ink hover:bg-ink/5'
                 }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex-1" />

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4 shrink-0">

          {/* Notifications */}
          {loggedIn && (
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                aria-label={`Notifications — ${unreadCount} unread`}
                className={`relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-white border shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group
                           ${isNotifOpen ? 'bg-moss/5 border-moss/30 ring-1 ring-moss/30' : 'border-ink/10 hover:border-moss/40'}`}
              >
                <Bell
                  size={18}
                  strokeWidth={2}
                  className={`transition-colors duration-300 ${isNotifOpen || unreadCount > 0 ? 'text-moss' : 'text-ink/60 group-hover:text-moss/80'}`}
                  fill={unreadCount > 0 ? 'currentColor' : 'none'}
                />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-moss text-white text-[10px] font-bold w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded-full flex items-center justify-center leading-none shadow-sm shadow-moss/30 border border-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              <NotificationDropdown isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
            </div>
          )}


          {/* Profile / Login */}
          {loggedIn ? (
            <button
              onClick={() => navigate('/profile')}
              aria-label="Profile"
              className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-white border-2 border-white shadow-sm ring-1 ring-ink/10 hover:ring-moss/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 overflow-hidden group shrink-0"
            >
              {user?.profileImage && !imgError ? (
                <img
                  src={user.profileImage}
                  alt={user?.name || 'Profile'}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              ) : (
                <div className="w-full h-full bg-moss/10 flex items-center justify-center group-hover:bg-moss/20 transition-colors duration-300">
                  <span className="text-moss font-bold text-[15px]">
                    {user?.name ? user.name.charAt(0).toUpperCase() : <User size={18} strokeWidth={2} />}
                  </span>
                </div>
              )}
            </button>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full font-bold text-[14px] whitespace-nowrap text-ink border border-ink/15 hover:bg-ink/5 hover:border-ink/20 active:scale-[0.98] transition-all duration-300"
            >
              Log In
            </button>
          )}

          {/* Sell CTA */}
          {loggedIn && (
            <button
              onClick={() => navigate('/sell')}
              className="hidden sm:flex items-center gap-2 pl-3.5 pr-4 py-2 rounded-full bg-green-700 text-white
                         text-[14px] font-bold hover:shadow-lg hover:bg-green-800 active:scale-[0.98]
                         transition-all duration-300 border border-green-700"
            >
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-white/20">
                <PlusCircle size={15} strokeWidth={2.5} className="text-white" />
              </div>
              Sell
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
