import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Bell } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { useState } from 'react';
import NotificationDropdown from './NotificationDropdown';

/**
 * TopBar — sticky header for every screen.
 *
 * Props:
 *  - title        (string)     — screen title
 *  - showBack     (bool)       — show ← button (default false)
 *  - onBack       (fn)         — custom back handler; falls back to navigate(-1)
 *  - right        (ReactNode)  — optional right-side content (icon buttons etc.)
 *  - showBrand    (bool)       — show brand dot + title (used on root tab screens)
 *  - showWishlist (bool)       — show wishlist heart icon (default false)
 *  - showNotifications (bool)  — show notifications bell icon (default false)
 */
export default function TopBar({ title, showBack = false, onBack, right, showBrand = false, showWishlist = false, showNotifications = false }) {
  const navigate = useNavigate();
  const { wishlistIds, unreadCount, requireLogin } = useAppContext();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const wishlistCount = wishlistIds.size;

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  return (
    <header className="sticky top-0 z-20 flex items-center gap-2.5 px-4 py-3.5 border-b border-ink-faint bg-paper/95 backdrop-blur-sm">
      {showBack && (
        <button
          onClick={handleBack}
          aria-label="Go back"
          className="w-9 h-9 flex items-center justify-center rounded-[7px] border border-ink-faint shrink-0
                     hover:bg-ink-faint transition-colors"
        >
          <ArrowLeft size={18} strokeWidth={2} />
        </button>
      )}

      {showBrand && !showBack && (
        <span
          className="w-2.5 h-2.5 rounded-sm bg-moss shrink-0"
          style={{ transform: 'rotate(-6deg)' }}
          aria-hidden="true"
        />
      )}

      <h1 className="font-serif text-[21px] font-bold text-ink leading-tight flex-1 truncate">
        {title}
      </h1>

      <div className="flex items-center gap-2 shrink-0">
        {right && <div className="flex items-center gap-2">{right}</div>}

        {showNotifications && (
          <div className="relative">
            <button
              onClick={() => requireLogin(() => setIsNotifOpen(!isNotifOpen))}
              aria-label={`Notifications (${unreadCount} unread)`}
              className={`w-9 h-9 flex items-center justify-center rounded-[7px] border transition-colors
                         ${isNotifOpen ? 'bg-moss/10 border-moss/20 text-moss' : 'border-ink-faint hover:bg-ink-faint text-ink'}`}
            >
              <Bell size={18} strokeWidth={2} />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <NotificationDropdown isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
          </div>
        )}

        {showWishlist && (
          <button
            onClick={() => navigate('/wishlist')}
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative w-9 h-9 flex items-center justify-center rounded-[7px] border border-ink-faint
                       hover:bg-ink-faint transition-colors"
          >
            <Heart
              size={18}
              strokeWidth={2}
              className={wishlistCount > 0 ? 'text-red-500' : 'text-ink'}
              fill={wishlistCount > 0 ? 'currentColor' : 'none'}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                {wishlistCount > 9 ? '9+' : wishlistCount}
              </span>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
