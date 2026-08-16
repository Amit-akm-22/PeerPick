import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAppContext } from './context/AppContext';
import Shell from './components/layout/Shell';
import ScrollToTop from './components/ScrollToTop';

// Student Pages
import HomePage     from './pages/HomePage';
import BuyPage      from './pages/BuyPage';
import CampusPage   from './pages/CampusPage';
import SellPage     from './pages/SellPage';
import ProfilePage  from './pages/ProfilePage';
import ListingDetailPage from './pages/ListingDetailPage';
import ShopDetailPage from './pages/ShopDetailPage';
import VerifyPage   from './pages/VerifyPage';
import WishlistPage from './pages/WishlistPage';
import LoginPage    from './pages/LoginPage';
import MyListingsPage from './pages/profile/MyListingsPage';
import ConnectRequestsPage from './pages/profile/ConnectRequestsPage';
import SettingsPage from './pages/profile/SettingsPage';
import EditProfilePage from './pages/profile/EditProfilePage';
import EditListingPage from './pages/profile/EditListingPage';
import ProfileCompletionPage from './pages/ProfileCompletionPage';

// Admin Context & Layout
import { AuthProvider as AdminAuthProvider } from './admin/context/AuthContext';
import AdminProtectedRoute from './admin/routes/ProtectedRoute';
import AdminLayout from './admin/components/layout/AdminLayout';

// Admin Pages
import AdminLoginPage from './admin/pages/LoginPage';
import AdminDashboardPage from './admin/pages/DashboardPage';
import AdminUsersPage from './admin/pages/UsersPage';
import AdminUserDetailPage from './admin/pages/UserDetailPage';
import AdminListingsPage from './admin/pages/ListingsPage';
import AdminListingDetailPage from './admin/pages/ListingDetailPage';
import AdminRequestsPage from './admin/pages/RequestsPage';
import AdminRequestDetailPage from './admin/pages/RequestDetailPage';
import AdminShopsPage from './admin/pages/ShopsPage';
import AdminShopDetailPage from './admin/pages/ShopDetailPage';
import AdminCategoriesPage from './admin/pages/CategoriesPage';
import AdminReportsPage from './admin/pages/ReportsPage';
import AdminReportDetailPage from './admin/pages/ReportDetailPage';
import AdminSettingsPage from './admin/pages/SettingsPage';

/**
 * GlobalProfileGuard — If the user is logged in but hasn't completed their profile,
 * redirect them to /complete-profile immediately, blocking access to all other pages.
 */
function GlobalProfileGuard({ children }) {
  const { loggedIn, authLoading, user } = useAppContext();
  const location = useLocation();

  if (authLoading) return children;

  const isProfileComplete = user && user.program && user.department && user.branch && user.phone;

  if (loggedIn && !isProfileComplete && location.pathname !== '/complete-profile') {
    return <Navigate to="/complete-profile" replace />;
  }

  return children;
}

/**
 * ProtectedRoute — waits for session verification, then allows access or redirects to login.
 */
function ProtectedRoute({ children }) {
  const { loggedIn, authLoading } = useAppContext();
  const location = useLocation();

  if (authLoading) {
    return null;
  }

  if (!loggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

/**
 * ResponsiveHome — Renders BuyPage for mobile devices and HomePage for desktops.
 */
function ResponsiveHome() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile ? <BuyPage /> : <HomePage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>

        {/* ── ADMIN ROUTES (No Shell wrapper) ── */}
        <Route
          path="/admin/*"
          element={
            <AdminAuthProvider>
              <Routes>
                <Route path="login" element={<AdminLoginPage />} />
                <Route
                  path="*"
                  element={
                    <AdminProtectedRoute>
                      <AdminLayout />
                    </AdminProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboardPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="users/:id" element={<AdminUserDetailPage />} />
                  <Route path="listings" element={<AdminListingsPage />} />
                  <Route path="listings/:id" element={<AdminListingDetailPage />} />
                  <Route path="requests" element={<AdminRequestsPage />} />
                  <Route path="requests/:id" element={<AdminRequestDetailPage />} />
                  <Route path="shops" element={<AdminShopsPage />} />
                  <Route path="shops/:id" element={<AdminShopDetailPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="reports" element={<AdminReportsPage />} />
                  <Route path="reports/:id" element={<AdminReportDetailPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                </Route>
              </Routes>
            </AdminAuthProvider>
          }
        />

        {/* ── STUDENT MARKETPLACE ROUTES ── */}
        <Route
          path="/*"
          element={
            <Shell>
              <GlobalProfileGuard>
                <Routes>
                  {/* Home page */}
                  <Route path="/" element={<ResponsiveHome />} />

                  {/* Public pages */}
                  <Route path="/buy"          element={<BuyPage />} />
                  <Route path="/listing/:id"  element={<ListingDetailPage />} />
                  <Route path="/campus"       element={<CampusPage />} />
                  <Route path="/shop/:id"     element={<ShopDetailPage />} />
                  <Route path="/login"        element={<LoginPage />} />

                  {/* Protected pages */}
                  <Route path="/complete-profile" element={<ProtectedRoute><ProfileCompletionPage /></ProtectedRoute>} />
                  <Route path="/sell"     element={<ProtectedRoute><SellPage /></ProtectedRoute>} />
                  <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
                  <Route path="/profile"  element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                  <Route path="/verify"   element={<ProtectedRoute><VerifyPage /></ProtectedRoute>} />

                  {/* Profile Sub-screens */}
                  <Route path="/profile/listings"      element={<ProtectedRoute><MyListingsPage /></ProtectedRoute>} />
                  <Route path="/profile/listings/:id/edit" element={<ProtectedRoute><EditListingPage /></ProtectedRoute>} />
                  <Route path="/profile/requests"      element={<ProtectedRoute><ConnectRequestsPage /></ProtectedRoute>} />
                  <Route path="/profile/settings"      element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
                  <Route path="/profile/edit"          element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>} />

                  {/* Catch-all → Home */}
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </GlobalProfileGuard>
            </Shell>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
