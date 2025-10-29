import { useContext } from 'react';
import AuthContext, { AuthContextType } from '../contexts/AuthContext';

/**
 * Custom hook to use authentication context
 * Provides access to authentication state and methods
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

/**
 * Hook to check if user has required access level
 */
export function useAccessLevel(requiredLevel: 1 | 2 | 3): boolean {
  const { user } = useAuth();
  return user ? user.accessLevel >= requiredLevel : false;
}

/**
 * Hook to check if user has any of the allowed access levels
 */
export function useAllowedLevels(allowedLevels: (1 | 2 | 3)[]): boolean {
  const { user } = useAuth();
  return user ? allowedLevels.includes(user.accessLevel) : false;
}

/**
 * Hook to get user level label
 */
export function useUserLevelLabel(): string {
  const { user } = useAuth();

  if (!user) return 'Usuario';

  switch (user.accessLevel) {
    case 1:
      return 'Profesor';
    case 2:
      return 'Supervisor';
    case 3:
      return 'Director';
    default:
      return 'Usuario';
  }
}

export default useAuth;
