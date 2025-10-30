import { renderHook, act } from '@testing-library/react';
import { vi } from 'vitest';
import { useAuth } from '../../hooks/useAuth';
import { AuthContext } from '../../contexts/AuthContext';
import { ReactNode } from 'react';

// Mock the auth service
vi.mock('../../services/auth.service', () => ({
  authService: {
    login: vi.fn(),
    logout: vi.fn(),
    validateToken: vi.fn(),
    getCurrentUser: vi.fn()
  }
}));

const mockAuthContext = {
  user: null,
  login: vi.fn(),
  logout: vi.fn(),
  isLoading: false
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <AuthContext.Provider value={mockAuthContext}>
    {children}
  </AuthContext.Provider>
);

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should return auth context values', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(typeof result.current.login).toBe('function');
    expect(typeof result.current.logout).toBe('function');
  });

  it('should call login function from context', async () => {
    const mockLogin = vi.fn().mockResolvedValue({
      user: { id: 'user-123', name: 'Test User', accessLevel: 1 },
      token: 'mock-token'
    });

    const contextWithLogin = {
      ...mockAuthContext,
      login: mockLogin
    };

    const wrapperWithLogin = ({ children }: { children: ReactNode }) => (
      <AuthContext.Provider value={contextWithLogin}>
        {children}
      </AuthContext.Provider>
    );

    const { result } = renderHook(() => useAuth(), { wrapper: wrapperWithLogin });

    await act(async () => {
      await result.current.login('google-token');
    });

    expect(mockLogin).toHaveBeenCalledWith('google-token');
  });

  it('should call logout function from context', async () => {
    const mockLogout = vi.fn().mockResolvedValue(undefined);

    const contextWithLogout = {
      ...mockAuthContext,
      logout: mockLogout
    };

    const wrapperWithLogout = ({ children }: { children: ReactNode }) => (
      <AuthContext.Provider value={contextWithLogout}>
        {children}
      </AuthContext.Provider>
    );

    const { result } = renderHook(() => useAuth(), { wrapper: wrapperWithLogout });

    await act(async () => {
      await result.current.logout();
    });

    expect(mockLogout).toHaveBeenCalled();
  });

  it('should provide user information when authenticated', () => {
    const mockUser = {
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
      accessLevel: 2 as const
    };

    const contextWithUser = {
      ...mockAuthContext,
      user: mockUser
    };

    const wrapperWithUser = ({ children }: { children: ReactNode }) => (
      <AuthContext.Provider value={contextWithUser}>
        {children}
      </AuthContext.Provider>
    );

    const { result } = renderHook(() => useAuth(), { wrapper: wrapperWithUser });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('should indicate loading state', () => {
    const contextWithLoading = {
      ...mockAuthContext,
      isLoading: true
    };

    const wrapperWithLoading = ({ children }: { children: ReactNode }) => (
      <AuthContext.Provider value={contextWithLoading}>
        {children}
      </AuthContext.Provider>
    );

    const { result } = renderHook(() => useAuth(), { wrapper: wrapperWithLoading });

    expect(result.current.isLoading).toBe(true);
  });
});