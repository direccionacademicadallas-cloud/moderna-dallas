import React from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  FileText,
  Users,
  MapPin,
  BarChart3,
  UserCheck,
  BookOpen,
  Search,
  Settings,
} from 'lucide-react';

interface QuickAction {
  name: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  isPrimary?: boolean;
}

interface QuickActionsProps {
  userLevel: 1 | 2 | 3;
}

export function QuickActions({ userLevel }: QuickActionsProps) {
  const getActionsForLevel = (): QuickAction[] => {
    const actions: QuickAction[] = [];

    // Level 1 - Profesor Evaluador
    if (userLevel >= 1) {
      actions.push(
        {
          name: 'Crear Examen',
          description: 'Iniciar nueva evaluación de estudiante',
          href: '/exams/create',
          icon: Plus,
          color: 'bg-brand-800 hover:bg-brand-800',
          isPrimary: true,
        },
        {
          name: 'Mis Exámenes',
          description: 'Ver exámenes que he creado',
          href: '/exams/my-exams',
          icon: FileText,
          color: 'bg-gray-500 hover:bg-gray-600',
        }
      );
    }

    // Level 2 - Supervisor de Área
    if (userLevel >= 2) {
      actions.push(
        {
          name: 'Supervisar Áreas',
          description: 'Revisar exámenes de mis áreas',
          href: '/supervision',
          icon: UserCheck,
          color: 'bg-green-500 hover:bg-green-600',
        },
        {
          name: 'Ver Reportes',
          description: 'Estadísticas y análisis detallados',
          href: '/reports',
          icon: BarChart3,
          color: 'bg-purple-500 hover:bg-purple-600',
        }
      );
    }

    // Level 3 - Director
    if (userLevel >= 3) {
      actions.push(
        {
          name: 'Gestionar Usuarios',
          description: 'Administrar profesores y supervisores',
          href: '/users',
          icon: Users,
          color: 'bg-orange-500 hover:bg-orange-600',
        },
        {
          name: 'Configurar Áreas',
          description: 'Gestionar áreas de belleza',
          href: '/areas',
          icon: MapPin,
          color: 'bg-indigo-500 hover:bg-indigo-600',
        }
      );
    }

    // Common actions for all levels
    actions.push({
      name: 'Buscar Exámenes',
      description: 'Encontrar exámenes específicos',
      href: '/exams/search',
      icon: Search,
      color: 'bg-teal-500 hover:bg-teal-600',
    });

    return actions;
  };

  const actions = getActionsForLevel();
  const primaryActions = actions.filter(action => action.isPrimary);
  const secondaryActions = actions.filter(action => !action.isPrimary);

  return (
    <div className="space-y-6">
      {/* Primary Actions */}
      {primaryActions.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Acciones Principales
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {primaryActions.map(action => (
              <Link
                key={action.name}
                to={action.href}
                className={`${action.color} rounded-lg p-6 text-white transition-colors duration-200 group`}
              >
                <div className="flex items-center">
                  <div className="bg-white bg-opacity-20 rounded-lg p-3 mr-4">
                    <action.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-1">
                      {action.name}
                    </h3>
                    <p className="text-sm opacity-90">{action.description}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Secondary Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Acciones Rápidas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {secondaryActions.map(action => (
            <Link
              key={action.name}
              to={action.href}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 group"
            >
              <div className="flex items-center mb-4">
                <div className={`${action.color.split(' ')[0]} rounded-lg p-3`}>
                  <action.icon className="h-6 w-6 text-white" />
                </div>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2 group-hover:text-brand-800">
                {action.name}
              </h3>
              <p className="text-sm text-gray-600">{action.description}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Level-specific Tips */}
      <div className="bg-brand-50 border border-brand-200 rounded-lg p-6">
        <div className="flex items-start">
          <div className="bg-brand-100 rounded-full p-2 mr-4">
            <BookOpen className="h-5 w-5 text-brand-800" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-brand-800 mb-2">
              {userLevel === 1 && 'Consejos para Profesores'}
              {userLevel === 2 && 'Consejos para Supervisores'}
              {userLevel === 3 && 'Consejos para Directores'}
            </h3>
            <div className="text-sm text-brand-800 space-y-1">
              {userLevel === 1 && (
                <>
                  <p>
                    • Utiliza el autoguardado para no perder el progreso de
                    evaluaciones
                  </p>
                  <p>• Revisa las observaciones antes de finalizar un examen</p>
                  <p>• Puedes editar puntuaciones hasta finalizar el examen</p>
                </>
              )}
              {userLevel === 2 && (
                <>
                  <p>
                    • Revisa regularmente las estadísticas de tus áreas
                    asignadas
                  </p>
                  <p>
                    • Utiliza los reportes para identificar tendencias de
                    rendimiento
                  </p>
                  <p>• Supervisa que los exámenes se completen en tiempo</p>
                </>
              )}
              {userLevel === 3 && (
                <>
                  <p>
                    • Asigna áreas específicas a supervisores para mejor
                    organización
                  </p>
                  <p>
                    • Revisa los reportes generales para tomar decisiones
                    estratégicas
                  </p>
                  <p>
                    • Mantén actualizada la configuración de áreas según el
                    currículo
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuickActions;
