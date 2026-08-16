import { useLocation } from 'react-router-dom';
import Header from './Header';
import BottomNav from './BottomNav';
import Footer from './Footer';

/**
 * Shell — the root responsive layout wrapper.
 *
 * Layout:
 *  - Header (sticky top, full width) — replaces the old SideNav
 *  - Main content area (max-w-6xl, centred)
 *  - Footer
 *  - BottomNav (mobile only, fixed bottom)
 */
export default function Shell({ children }) {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isProfileCompletion = location.pathname === '/complete-profile';

  // Profile completion is a clean fullscreen onboarding page — no nav/footer
  if (isProfileCompletion) {
    return (
      <div className="min-h-screen bg-paper flex flex-col w-full overflow-x-hidden">
        <main className="flex-1 flex flex-col w-full">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper flex flex-col w-full overflow-x-hidden">
      {/* Top header — always visible */}
      <Header />

      {/* Page content */}
      <main className="flex-1 flex flex-col w-full max-w-6xl mx-auto pb-20 lg:pb-0">
        {children}
      </main>

      {/* Footer - only on home page */}
      {isHome && <Footer />}

      {/* Bottom nav — mobile/tablet only */}
      <BottomNav />
    </div>
  );
}
