import { useAuthContext } from '../context/AuthContext';

/**
 * Convenience hook to access auth state + actions.
 * Usage: const { admin, isAuthenticated, isLoading, login, logout } = useAuth();
 */
export const useAuth = () => useAuthContext();
