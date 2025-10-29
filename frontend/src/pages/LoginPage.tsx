import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, GraduationCap } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import LoginButton from '../components/LoginButton';
import ModernaDallasLogo from '../components/ModernaDallasLogo';
import { DevLoginButton } from '../components/DevLoginButton';

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, isLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  // Check for error parameters from OAuth callback
  useEffect(() => {
    const errorParam = searchParams.get('error');
    if (errorParam) {
      switch (errorParam) {
        case 'auth_failed':
          setError(
            'Error en la autenticación con Google. Por favor, intenta de nuevo.'
          );
          break;
        case 'no_user':
          setError('No se pudo obtener la información del usuario.');
          break;
        case 'callback_failed':
          setError(
            'Error en el proceso de autenticación. Por favor, intenta de nuevo.'
          );
          break;
        default:
          setError('Error desconocido en la autenticación.');
      }
    }
  }, [searchParams]);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 px-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-brand-800 p-4 rounded-full">
              <ModernaDallasLogo size="xl" className="filter brightness-0 invert" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            MODERNA DALLAS
          </h2>
          <p className="text-lg text-gray-600 mb-2">
            Sistema de Gestión de Exámenes
          </p>
          <p className="text-sm text-gray-500">
            Inicia sesión para acceder al sistema
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">
                Error de autenticación
              </h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Login Card */}
        <div className="bg-white py-8 px-6 shadow-lg rounded-lg border border-gray-200">
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Acceso al Sistema
              </h3>
              <p className="text-sm text-gray-600">
                Utiliza tu cuenta de Google para iniciar sesión
              </p>
            </div>

            <div className="flex justify-center">
              <LoginButton className="w-full max-w-sm" />
            </div>

            {/* Botón de desarrollo */}
            <DevLoginButton />

            <div className="text-center">
              <p className="text-xs text-gray-500">
                Solo usuarios autorizados pueden acceder al sistema
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500">
          <p>
            ¿Problemas para acceder?{' '}
            <a
              href="mailto:soporte@modernadallas.com"
              className="text-brand-800 hover:text-brand-700"
            >
              Contacta soporte
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
