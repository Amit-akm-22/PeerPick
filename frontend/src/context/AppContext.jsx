import { createContext, useState, useContext, useCallback, useEffect, useRef } from 'react';
import Modal from '../components/ui/Modal';
import { authService, listingService, categoryService, notificationService } from '../services/index';
import { GoogleLogin } from '@react-oauth/google';
import { useToast } from '../hooks/useToast';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [authLoading, setAuthLoading] = useState(true); // verify session on mount
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  // My Listings counts — kept in sync for ProfilePage stats
  const [myListingsCounts, setMyListingsCounts] = useState({ active: 0, sold: 0 });

  // Login Gate Modal
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  // Wishlist — stored as a Set of listing IDs (client-side for now)
  const [wishlistIds, setWishlistIds] = useState(new Set());

  // Notifications
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const toast = useToast();
  const pollInterval = useRef(null);

  // ── Fetch my listing counts (called after login + after mutations) ──────────
  const refreshMyListingsCounts = useCallback(async () => {
    try {
      const res = await listingService.getMyListings();
      const all = res.data.data || [];
      setMyListingsCounts({
        active: all.filter(l => l.status === 'active').length,
        sold:   all.filter(l => l.status === 'sold').length,
      });
    } catch {
      // silently ignore — counts just won't update
    }
  }, []);

  // ── Verify session on mount ────────────────────────────────────────────────
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await authService.getMe();
        if (res.data.data) {
          setUser(res.data.data);
          setLoggedIn(true);
        } else {
          setLoggedIn(false);
          setUser(null);
        }
      } catch {
        // Fallback for network errors
        setLoggedIn(false);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };
    const fetchCategories = async () => {
      try {
        const res = await categoryService.getAll();
        setCategories(res.data.data || []);
      } catch (err) {
        console.error('Failed to fetch categories:', err.message);
      }
    };
    checkSession();
    fetchCategories();
  }, []);

  // Fetch counts when user logs in (only after authLoading is done to avoid race conditions)
  useEffect(() => {
    if (loggedIn && !authLoading) {
      refreshMyListingsCounts();
      // Re-fetch categories in case the mount-time fetch failed (MongoDB was still connecting)
      categoryService.getAll()
        .then(res => setCategories(res.data.data || []))
        .catch(() => {});
        
      // Fetch initial notifications
      fetchNotifications();
      
      // Start polling for notifications every 2 minutes (120000ms) to avoid spamming the API
      pollInterval.current = setInterval(pollNotifications, 120000);
      
    } else if (!loggedIn) {
      setMyListingsCounts({ active: 0, sold: 0 });
      setNotifications([]);
      setUnreadCount(0);
      if (pollInterval.current) clearInterval(pollInterval.current);
    }
    
    return () => {
      if (pollInterval.current) clearInterval(pollInterval.current);
    };
  }, [loggedIn, authLoading, refreshMyListingsCounts]);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await notificationService.getAll();
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      // ignore
    }
  }, []);

  const pollNotifications = useCallback(async () => {
    try {
      const res = await notificationService.getAll();
      const newNotifs = res.data.data || [];
      
      setNotifications(prev => {
        // Find if there are any new unread notifications that we didn't have before
        const prevUnreadIds = new Set(prev.filter(n => !n.read).map(n => n._id));
        const newlyReceived = newNotifs.filter(n => !n.read && !prevUnreadIds.has(n._id));
        
        if (newlyReceived.length > 0) {
          // Trigger a top pop up (toast) for the most recent one
          toast(newlyReceived[0].message);
        }
        return newNotifs;
      });
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      // ignore
    }
  }, [toast]);

  // ── Fetch all active listings ──────────────────────────────────────────────
  const fetchListings = useCallback(async (params = {}) => {
    setListingsLoading(true);
    try {
      const res = await listingService.getAll(params);
      setListings(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch listings:', err.message);
    } finally {
      setListingsLoading(false);
    }
  }, []);

  // ── Auth actions ───────────────────────────────────────────────────────────
  const login = useCallback(async (credentials) => {
    const res = await authService.login(credentials);
    setUser(res.data.data);
    setLoggedIn(true);
    return res.data;
  }, []);

  const googleLogin = useCallback(async (credential) => {
    const res = await authService.googleLogin(credential);
    // Store JWT in localStorage for iOS Safari ITP fallback
    // (Safari blocks cross-origin SameSite=None cookies)
    if (res.data.token) {
      localStorage.setItem('jwt_user', res.data.token);
    }
    setUser(res.data.data);
    setLoggedIn(true);
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      // Clear both cookie (server-side) and localStorage token
      localStorage.removeItem('jwt_user');
      setUser(null);
      setLoggedIn(false);
      setMyListingsCounts({ active: 0, sold: 0 });
    }
  }, []);

  // ── Wishlist ───────────────────────────────────────────────────────────────
  const toggleWishlist = useCallback((id) => {
    setWishlistIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const isWishlisted = useCallback((id) => wishlistIds.has(id), [wishlistIds]);

  // ── Login gate ─────────────────────────────────────────────────────────────
  const requireLogin = useCallback((action) => {
    if (loggedIn) {
      action();
    } else {
      setPendingAction(() => action);
      setIsLoginModalOpen(true);
    }
  }, [loggedIn]);

  const value = {
    user, setUser,
    loggedIn, setLoggedIn,
    authLoading,
    listings, setListings, fetchListings, listingsLoading,
    categories,
    myListingsCounts, setMyListingsCounts, refreshMyListingsCounts,
    login, googleLogin, logout,
    requireLogin,
    wishlistIds, toggleWishlist, isWishlisted,
    notifications, setNotifications, unreadCount, setUnreadCount, fetchNotifications,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <LoginGateModal
        isOpen={isLoginModalOpen}
        onClose={() => { setIsLoginModalOpen(false); setPendingAction(null); }}
        onLogin={async (credential) => {
          await googleLogin(credential);
          setIsLoginModalOpen(false);
          if (pendingAction) {
            pendingAction();
            setPendingAction(null);
          }
        }}
      />
    </AppContext.Provider>
  );
}

function LoginGateModal({ isOpen, onClose, onLogin }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setLoading(true);
    try {
      await onLogin(credentialResponse.credential);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Try again.');
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Log in to continue"
      description="You need an account to do that. Browsing listings and shops doesn't require login — this action does."
    >
      <div className="mt-6 flex flex-col items-center justify-center gap-4">
        {loading ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <div className="w-8 h-8 rounded-full border-2 border-moss border-t-transparent animate-spin" />
            <p className="text-sm font-semibold text-moss">Signing in...</p>
          </div>
        ) : (
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Google Sign-In failed')}
            useOneTap={false}
            shape="rectangular"
            theme="outline"
            size="large"
            text="continue_with"
            width="320"
          />
        )}
        
        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
        
        <button type="button" onClick={onClose} className="w-full mt-2 py-2.5 rounded-[7px] font-semibold border border-ink text-ink hover:bg-ink/5 transition-colors">
          Cancel
        </button>
      </div>
    </Modal>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
