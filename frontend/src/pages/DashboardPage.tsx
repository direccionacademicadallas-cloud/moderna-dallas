import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { BarChart3 } from 'lucide-react';
import Statistics from '../components/Statistics';
import QuickActions from '../components/QuickActions';

export function DashboardPage() {
  const { user } = useAuth();

  const getUserLevelLabel = (level: 1 | 2 | 3): string => {
    switch (level) {
      case 1:
        return 'Profesor Evaluador';
      case 2:
        return 'Supervisor de Área';
      case 3:
        return 'Director';
      default:
        return 'Usuario';
    }
  };

  const getWelcomeMessage = (level: 1 | 2 | 3): string => {
    switch (level) {
      case 1:
        return 'Aquí puedes crear y gestionar exámenes para tus estudiantes.';
      case 2:
        return 'Supervisa las evaluaciones de tus áreas asignadas y revisa estadísticas.';
      case 3:
        return 'Gestiona usuarios, áreas y supervisa todo el sistema de exámenes.';
      default:
        return 'Bienvenido al sistema.';
    }
  };

  // Mock data for demonstration - in real app this would come from API
  const mockAreaSummaries = [
    {
      id: '1',
      name: 'Maquillaje',
      totalExams: 25,
      completedExams: 20,
      averageScore: 8.5,
      activeStudents: 15,
    },
    {
      id: '2',
      name: 'Corte Dama',
      totalExams: 18,
      completedExams: 15,
      averageScore: 7.8,
      activeStudents: 12,
    },
    {
      id: '3',
      name: 'Barbería',
      totalExams: 22,
      completedExams: 18,
      averageScore: 8.2,
      activeStudents: 14,
    },
    {
      id: '4',
      name: 'Manicura',
      totalExams: 16,
      completedExams: 14,
      averageScore: 9.1,
      activeStudents: 10,
    },
  ];

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-800"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          ¡Bienvenido, {user.name}!
        </h1>
        <p className="text-lg text-gray-600 mb-4">
          {getWelcomeMessage(user.accessLevel)}
        </p>
        <div className="bg-brand-50 border border-brand-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="bg-brand-100 rounded-full p-2">
                <BarChart3 className="h-5 w-5 text-brand-800" />
              </div>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-brand-800">
                Nivel de Acceso: {getUserLevelLabel(user.accessLevel)}
              </h3>
              <p className="text-sm text-brand-800">
                Tienes permisos de nivel {user.accessLevel} en el sistema
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <QuickActions userLevel={user.accessLevel} />
      </div>

      {/* Statistics */}
      <div className="mb-8">
        <Statistics
          userLevel={user.accessLevel}
          areaSummaries={user.accessLevel >= 2 ? mockAreaSummaries : []}
          totalUsers={45}
          totalExams={81}
          completedExams={67}
        />
      </div>

      {/* User Profile Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Mi Perfil</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre Completo
            </label>
            <p className="text-sm text-gray-900">{user.name}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correo Electrónico
            </label>
            <p className="text-sm text-gray-900">{user.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nivel de Acceso
            </label>
            <p className="text-sm text-gray-900">
              Nivel {user.accessLevel} - {getUserLevelLabel(user.accessLevel)}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estado
            </label>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                user.isActive
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {user.isActive ? 'Activo' : 'Inactivo'}
            </span>
          </div>
          {user.assignedAreas && user.assignedAreas.length > 0 && (
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Áreas Asignadas
              </label>
              <div className="flex flex-wrap gap-2">
                {user.assignedAreas.map((area, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-100 text-brand-800"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
