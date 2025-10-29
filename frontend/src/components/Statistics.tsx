import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  FileText,
  CheckCircle,
  Clock,
} from 'lucide-react';

interface StatisticCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface AreaSummary {
  id: string;
  name: string;
  totalExams: number;
  completedExams: number;
  averageScore: number;
  activeStudents: number;
}

interface StatisticsProps {
  userLevel: 1 | 2 | 3;
  areaSummaries?: AreaSummary[];
  totalUsers?: number;
  totalExams?: number;
  completedExams?: number;
}

function StatisticCard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  color,
}: StatisticCardProps) {
  const getChangeColor = () => {
    switch (changeType) {
      case 'positive':
        return 'text-green-600';
      case 'negative':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getChangeIcon = () => {
    if (changeType === 'positive') return <TrendingUp className="h-3 w-3" />;
    if (changeType === 'negative')
      return <TrendingUp className="h-3 w-3 rotate-180" />;
    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change && (
            <div className={`flex items-center mt-2 ${getChangeColor()}`}>
              {getChangeIcon()}
              <span className="text-sm font-medium ml-1">{change}</span>
            </div>
          )}
        </div>
        <div className={`${color} rounded-lg p-3`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );
}

export function Statistics({
  userLevel,
  areaSummaries = [],
  totalUsers = 0,
  totalExams = 0,
  completedExams = 0,
}: StatisticsProps) {
  const getStatisticsForLevel = () => {
    const baseStats = [
      {
        title: 'Exámenes Totales',
        value: totalExams,
        change: '+12% este mes',
        changeType: 'positive' as const,
        icon: FileText,
        color: 'bg-brand-800',
      },
      {
        title: 'Exámenes Completados',
        value: completedExams,
        change: `${totalExams > 0 ? Math.round((completedExams / totalExams) * 100) : 0}% completado`,
        changeType: 'neutral' as const,
        icon: CheckCircle,
        color: 'bg-green-500',
      },
    ];

    if (userLevel >= 2) {
      baseStats.push({
        title: 'Promedio General',
        value:
          areaSummaries.length > 0
            ? `${(areaSummaries.reduce((acc, area) => acc + area.averageScore, 0) / areaSummaries.length).toFixed(1)}/10`
            : '0/10',
        change: '+0.5 puntos',
        changeType: 'positive' as const,
        icon: BarChart3,
        color: 'bg-purple-500',
      });
    }

    if (userLevel >= 3) {
      baseStats.push({
        title: 'Usuarios Activos',
        value: totalUsers,
        change: '+3 este mes',
        changeType: 'positive' as const,
        icon: Users,
        color: 'bg-orange-500',
      });
    }

    return baseStats;
  };

  const statistics = getStatisticsForLevel();

  return (
    <div className="space-y-6">
      {/* Main Statistics */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Estadísticas Generales
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statistics.map((stat, index) => (
            <StatisticCard key={index} {...stat} />
          ))}
        </div>
      </div>

      {/* Area Summaries for Level 2+ */}
      {userLevel >= 2 && areaSummaries.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Resumen por Áreas
          </h2>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Área
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Exámenes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Completados
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Promedio
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estudiantes
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {areaSummaries.map(area => (
                    <tr key={area.id} className="hover:bg-brand-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {area.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {area.totalExams}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="text-sm text-gray-900">
                            {area.completedExams}
                          </div>
                          <div className="ml-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-brand-800 h-2 rounded-full"
                                style={{
                                  width: `${area.totalExams > 0 ? (area.completedExams / area.totalExams) * 100 : 0}%`,
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            area.averageScore >= 8
                              ? 'bg-green-100 text-green-800'
                              : area.averageScore >= 6
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {area.averageScore.toFixed(1)}/10
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {area.activeStudents}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Actividad Reciente
        </h2>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-brand-100 rounded-full p-2">
                <FileText className="h-4 w-4 text-brand-800" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Nuevo examen creado en Maquillaje
                </p>
                <p className="text-xs text-gray-500">Hace 2 horas</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 rounded-full p-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Examen completado en Corte Dama
                </p>
                <p className="text-xs text-gray-500">Hace 4 horas</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-orange-100 rounded-full p-2">
                <Clock className="h-4 w-4 text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Examen pendiente en Barbería
                </p>
                <p className="text-xs text-gray-500">Hace 1 día</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Statistics;
