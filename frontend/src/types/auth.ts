export interface User {
  id: string;
  email: string;
  name: string;
  googleId: string;
  accessLevel: 1 | 2 | 3;
  isActive: boolean;
  assignedAreas?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface AuthContextType extends AuthState {
  login: (tokenOrUser: string | User) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

export interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredLevel?: 1 | 2 | 3;
  allowedLevels?: (1 | 2 | 3)[];
  fallback?: React.ReactNode;
}
