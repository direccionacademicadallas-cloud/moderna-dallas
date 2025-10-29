import React, { useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import {
  NotificationProvider,
  useNotifications,
} from './contexts/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import DashboardPage from './pages/DashboardPage';
import UserManagementPage from './pages/UserManagementPage';
import AreaManagementPage from './pages/AreaManagementPage';
import ExamPage from './pages/ExamPage';
import SupervisionPage from './pages/SupervisionPage';
import NetworkStatus from './components/NetworkStatus';
import httpClient from './services/httpClient';

const queryClient = new QueryClient();

function AppContent() {
  const { showError, showWarning, showSuccess } = useNotifications();

  useEffect(() => {
    // Set up global error handlers for HTTP client
    httpClient.setNotificationHandler((message, type) => {
      switch (type) {
        case 'error':
          showError('Error', message);
          break;
        case 'warning':
          showWarning('Advertencia', message);
          break;
        case 'success':
          showSuccess('Éxito', message);
          break;
      }
    });

    httpClient.setAuthErrorHandler(() => {
      // Redirect to login on auth errors
      window.location.href = '/login';
    });
  }, [showError, showWarning, showSuccess]);

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <DashboardPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Placeholder routes for future implementation */}
        <Route
          path="/exams"
          element={
            <ProtectedRoute>
              <Layout>
                <ExamPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute requiredLevel={3}>
              <Layout>
                <UserManagementPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/areas"
          element={
            <ProtectedRoute requiredLevel={3}>
              <Layout>
                <AreaManagementPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/supervision"
          element={
            <ProtectedRoute allowedLevels={[2, 3]}>
              <Layout>
                <SupervisionPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedLevels={[2, 3]}>
              <Layout>
                <div className="p-8">
                  <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
                  <p className="text-gray-600 mt-2">
                    Funcionalidad en desarrollo...
                  </p>
                </div>
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Catch all route */}
        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                <p className="text-gray-600 mb-4">Página no encontrada</p>
                <a
                  href="/dashboard"
                  className="text-brand-800 hover:text-brand-800"
                >
                  Volver al Dashboard
                </a>
              </div>
            </div>
          }
        />
      </Routes>
      <NetworkStatus />
    </Router>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
