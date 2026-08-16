import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Store, PlusCircle, User, Heart } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

const PUBLIC_TABS = [
  { to: '/campus', label: 'Campus', Icon: Store },
  { to: '/buy',    label: 'Browse', Icon: ShoppingBag },
];

const PROTECTED_TABS = [
  { to: '/sell',     label: 'Sell',    Icon: PlusCircle },
  { to: '/wishlist', label: 'Saved',   Icon: Heart      },
  { to: '/profile',  label: 'Profile', Icon: User       },
];

export default function BottomNav() {
  const { wishlistIds, requireLogin, loggedIn, user } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const wishlistCount = wishlistIds.size;

  const allTabs = [
    ...PUBLIC_TABS.map(t => ({ ...t, isProtected: false })),
    ...PROTECTED_TABS.map(t => ({ ...t, isProtected: true })),
  ].filter(t => !t.isProtected || loggedIn);

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 lg:hidden"
      aria-label="Main navigation"
    >
      {/* Glass effect bar */}
      <div className="flex w-full max-w-full overflow-hidden bg-white/95 backdrop-blur-md border-t border-ink/8 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        {allTabs.map(({ to, label, Icon, isProtected }) => {
          const isActive = location.pathname === to || location.pathname.startsWith(to + '/');
          const isSell = to === '/sell';
          const isWishlist = to === '/wishlist';

          const tabContent = (active) => (
            <>
              <span className="relative">
                {/* Sell tab — elevated pill */}
                {isSell ? (
                  <span className={`w-11 h-11 rounded-full flex items-center justify-center shadow-md transition-all duration-200
                    ${active ? 'bg-[#3c5940] scale-105' : 'bg-moss'}`}
                  >
                    <Icon size={20} strokeWidth={2} className="text-paper" aria-hidden="true" />
                  </span>
                ) : (
                  <>
                    {isActive && (
                      <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-moss" />
                    )}
                    {/* Profile — show avatar if logged in */}
                    {to === '/profile' && loggedIn && user?.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt=""
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        className={`w-6 h-6 rounded-full object-cover transition-all ${active ? 'ring-2 ring-moss' : ''}`}
                      />
                    ) : (
                      <Icon
                        size={22}
                        strokeWidth={active ? 2.2 : 1.7}
                        fill={isWishlist && wishlistCount > 0 ? (active ? 'currentColor' : 'none') : 'none'}
                        aria-hidden="true"
                        className={isWishlist && wishlistCount > 0 ? 'text-red-500' : ''}
                      />
                    )}
                    {isWishlist && wishlistCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center leading-none">
                        {wishlistCount > 9 ? '9+' : wishlistCount}
                      </span>
                    )}
                  </>
                )}
              </span>
              {!isSell && (
                <span className={`text-[10px] font-semibold tracking-tight transition-colors ${active ? 'text-moss' : 'text-ink-soft'}`}>
                  {label}
                </span>
              )}
            </>
          );

          if (isProtected) {
            return (
              <button
                key={to}
                onClick={() => requireLogin(() => navigate(to))}
                className={`flex flex-1 flex-col items-center justify-center gap-1 transition-colors
                  py-2 pb-[max(10px,env(safe-area-inset-bottom))]
                  ${isSell ? '-mt-4' : ''}`}
                aria-label={label}
              >
                {tabContent(isActive)}
              </button>
            );
          }

          return (
            <NavLink
              key={to}
              to={to}
              className="flex flex-1 flex-col items-center justify-center gap-1 transition-colors
                py-2 pb-[max(10px,env(safe-area-inset-bottom))]"
            >
              {({ isActive: active }) => tabContent(active)}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
