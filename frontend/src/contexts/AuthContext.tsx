import React, { createContext, useReducer, useEffect, ReactNode } from 'react';
import { AuthState, AuthContextType, User } from '../types/auth';
import AuthService from '../services/auth.service';

// Auth reducer actions
type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: User }
  | { type: 'SET_TOKEN'; payload: string }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'LOGOUT' }
  | { type: 'SET_AUTHENTICATED'; payload: { user: User; token: string } };

// Initial state
const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Auth reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        error: null,
      };

    case 'SET_TOKEN':
      return { ...state, token: action.payload };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case 'CLEAR_ERROR':
      return { ...state, error: null };

    case 'LOGOUT':
      return {
        ...initialState,
        isLoading: false,
      };

    case 'SET_AUTHENTICATED':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    default:
      return state;
  }
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider component
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });

        const token = AuthService.getToken();
        if (!token) {
          dispatch({ type: 'SET_LOADING', payload: false });
          return;
        }

        // Verify token and get user data
        const { user } = await AuthService.verifyToken(token);
        dispatch({
          type: 'SET_AUTHENTICATED',
          payload: { user, token },
        });
      } catch (error) {
        console.error('Auth initialization error:', error);
        AuthService.clearToken();
        dispatch({ type: 'LOGOUT' });
      }
    };

    initializeAuth();
  }, []);

  // Login function
  const login = async (tokenOrUser: string | User): Promise<void> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      // Si es un objeto User (login de desarrollo)
      if (typeof tokenOrUser === 'object') {
        const user = tokenOrUser;
        const mockToken = `dev-token-${user.id}`;
        
        dispatch({
          type: 'SET_AUTHENTICATED',
          payload: { user, token: mockToken },
        });
        return;
      }

      // Si es un token (login normal)
      const token = tokenOrUser;
      AuthService.setToken(token);
      const { user } = await AuthService.verifyToken(token);

      dispatch({
        type: 'SET_AUTHENTICATED',
        payload: { user, token },
      });
    } catch (error) {
      console.error('Login error:', error);
      AuthService.clearToken();
      dispatch({
        type: 'SET_ERROR',
        payload: 'Error al iniciar sesión. Por favor, intenta de nuevo.',
      });
      throw error;
    }
  };

  // Logout function
  const logout = async (): Promise<void> => {
    try {
      await AuthService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: 'LOGOUT' });
    }
  };

  // Refresh user data
  const refreshUser = async (): Promise<void> => {
    try {
      if (!state.isAuthenticated) return;

      const user = await AuthService.getCurrentUser();
      dispatch({ type: 'SET_USER', payload: user });
    } catch (error) {
      console.error('Refresh user error:', error);
      dispatch({
        type: 'SET_ERROR',
        payload: 'Error al actualizar información del usuario.',
      });
    }
  };

  // Clear error
  const clearError = (): void => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const contextValue: AuthContextType = {
    ...state,
    login,
    logout,
    refreshUser,
    clearError,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

// Export context for custom hooks
export { AuthContext };

export default AuthContext;
