import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AlertCircle, Lock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ProtectedRouteProps } from '../types/auth';
import { canAccessRoute, getUserLevelLabel } from '../utils/permissions';

export function ProtectedRoute({
  children,
  requiredLevel,
  allowedLevels,
  fallback,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando acceso...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check access level requirements
  const hasRequiredAccess = () => {
    if (requiredLevel !== undefined) {
      return user.accessLevel >= requiredLevel;
    }

    if (allowedLevels && allowedLevels.length > 0) {
      return allowedLevels.includes(user.accessLevel);
    }

    // Check route-based permissions
    return canAccessRoute(user, location.pathname);
  };

  // Show access denied if user doesn't have required permissions
  if (!hasRequiredAccess()) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="bg-red-100 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Lock className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Acceso Denegado
            </h2>
            <p className="text-gray-600 mb-4">
              No tienes permisos suficientes para acceder a esta sección.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-sm text-yellow-800">
                    <strong>Tu nivel de acceso:</strong>{' '}
                    {getUserLevelLabel(user.accessLevel)}
                  </p>
                  {requiredLevel && (
                    <p className="text-sm text-yellow-800">
                      <strong>Nivel requerido:</strong>{' '}
                      {getUserLevelLabel(requiredLevel as 1 | 2 | 3)} o superior
                    </p>
                  )}
                  {allowedLevels && (
                    <p className="text-sm text-yellow-800">
                      <strong>Niveles permitidos:</strong>{' '}
                      {allowedLevels
                        .map(level => getUserLevelLabel(level))
                        .join(', ')}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={() => window.history.back()}
              className="bg-brand-800 text-white px-4 py-2 rounded-lg hover:bg-brand-900 transition-colors"
            >
              Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render children if all checks pass
  return <>{children}</>;
}

export default ProtectedRoute;
