import { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

const initialState = {
  admin: null,
  isAuthenticated: false,
  isLoading: true, // true until we verify session on mount
};

function authReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'LOGIN_SUCCESS':
      return { admin: action.payload, isAuthenticated: true, isLoading: false };
    case 'LOGOUT':
      return { admin: null, isAuthenticated: false, isLoading: false };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // On mount — verify the HttpOnly cookie is still valid
  useEffect(() => {
    const verifySession = async () => {
      try {
        const res = await authService.getMe();
        dispatch({ type: 'LOGIN_SUCCESS', payload: res.data.data });
      } catch {
        dispatch({ type: 'LOGOUT' });
      }
    };
    verifySession();
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await authService.login(credentials);
    dispatch({ type: 'LOGIN_SUCCESS', payload: res.data.data });
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside AuthProvider');
  return ctx;
};
