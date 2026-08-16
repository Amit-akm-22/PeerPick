import { NavLink } from 'react-router-dom';
import { ShoppingCart, Store, PlusCircle, User, Heart, Home } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

const tabs = [
  { to: '/',        label: 'Home',     Icon: Home },
  { to: '/campus',  label: 'Campus',   Icon: Store },
  { to: '/buy',     label: 'Browse',   Icon: ShoppingCart },
  { to: '/sell',    label: 'Sell',     Icon: PlusCircle },
  { to: '/wishlist',label: 'Wishlist', Icon: Heart },
  { to: '/profile', label: 'Profile',  Icon: User },
];

/**
 * SideNav — visible only on desktop (lg+). Replaces the BottomNav.
 */
export default function SideNav() {
  const { wishlistIds } = useAppContext();
  const wishlistCount = wishlistIds.size;

  return (
    <aside
      className="hidden lg:flex flex-col gap-1 w-56 shrink-0 sticky top-0 h-screen border-r border-ink-faint bg-paper pt-6 px-4"
      aria-label="Main navigation"
    >
      {/* Brand */}
      <div className="flex items-center gap-2 mb-8 px-2">
        <img src="/image.png" alt="Peerpick Logo" className="w-7 h-7 object-contain shrink-0" />
        <img src="/image copy.png" alt="Peerpick" className="h-6 object-contain" />
      </div>

      {/* Nav links */}
      {tabs.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-[7px] text-[15px] font-semibold transition-colors relative
             ${isActive
               ? 'bg-moss-soft text-moss'
               : 'text-ink-soft hover:bg-ink-faint hover:text-ink'
             }`
          }
        >
          {({ isActive }) => (
            <>
              <span className="relative">
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  fill={to === '/wishlist' && wishlistCount > 0 ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                {to === '/wishlist' && wishlistCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center leading-none">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </span>
              {label}
              {to === '/wishlist' && wishlistCount > 0 && (
                <span className="ml-auto text-[11px] font-bold text-red-500">
                  {wishlistCount}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}

      <div className="mt-auto mb-6 px-2 flex flex-col gap-3">
        <p className="text-xs text-ink-soft leading-relaxed">
          Non-profit · Zero commission · Students only
        </p>
        <div className="flex gap-1.5">
          {[
            { label: 'Instagram', href: 'https://instagram.com', text: 'IG' },
            { label: 'Twitter', href: 'https://twitter.com', text: '𝕏' },
            { label: 'WhatsApp', href: 'https://wa.me', text: 'WA' },
            { label: 'LinkedIn', href: 'https://linkedin.com', text: 'in' },
          ].map(({ label, href, text }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="w-7 h-7 text-[11px] font-bold flex items-center justify-center rounded-md border border-ink-faint text-ink-soft hover:bg-moss-soft hover:text-moss hover:border-moss transition-all duration-150"
            >
              {text}
            </a>
          ))}
        </div>
      </div>
    </aside>
  );
}
