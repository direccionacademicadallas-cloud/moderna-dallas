import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { useNotifications } from '../contexts/NotificationContext';
import httpClient from '../services/httpClient';

export function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isConnected, setIsConnected] = useState(true);
  const [isRetrying, setIsRetrying] = useState(false);
  const { showError, showSuccess, showWarning } = useNotifications();

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      checkServerConnection();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setIsConnected(false);
      showWarning('Sin conexión', 'Se ha perdido la conexión a internet');
    };

    // Check server connectivity
    const checkServerConnection = async () => {
      try {
        const connected = await httpClient.checkConnectivity();
        if (connected && !isConnected) {
          showSuccess(
            'Conexión restaurada',
            'La conexión con el servidor se ha restablecido'
          );
        } else if (!connected && isConnected) {
          showError(
            'Error de conexión',
            'No se puede conectar con el servidor'
          );
        }
        setIsConnected(connected);
      } catch (error) {
        setIsConnected(false);
      }
    };

    // Initial connectivity check
    checkServerConnection();

    // Set up event listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Periodic connectivity check
    const interval = setInterval(checkServerConnection, 30000); // Check every 30 seconds

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, [isConnected, showError, showSuccess, showWarning]);

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      const connected = await httpClient.checkConnectivity();
      setIsConnected(connected);
      if (connected) {
        showSuccess(
          'Conexión restaurada',
          'La conexión se ha restablecido correctamente'
        );
      } else {
        showError('Sin conexión', 'No se pudo restablecer la conexión');
      }
    } catch (error) {
      showError('Error de conexión', 'No se pudo verificar la conectividad');
    } finally {
      setIsRetrying(false);
    }
  };

  // Don't show anything if everything is working
  if (isOnline && isConnected) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            {isOnline ? (
              <WifiOff className="h-6 w-6 text-red-500" />
            ) : (
              <WifiOff className="h-6 w-6 text-gray-500" />
            )}
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-medium text-gray-900">
              {!isOnline ? 'Sin conexión a internet' : 'Error de servidor'}
            </h4>
            <p className="text-sm text-gray-500">
              {!isOnline
                ? 'Verifique su conexión a internet'
                : 'No se puede conectar con el servidor'}
            </p>
          </div>
          <div className="flex-shrink-0">
            <button
              onClick={handleRetry}
              disabled={isRetrying || !isOnline}
              className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-brand-800 bg-brand-100 hover:bg-brand-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw
                className={`h-3 w-3 mr-1 ${isRetrying ? 'animate-spin' : ''}`}
              />
              {isRetrying ? 'Verificando...' : 'Reintentar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NetworkStatus;
