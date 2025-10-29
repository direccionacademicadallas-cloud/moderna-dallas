import React from 'react';
import { useExamStats } from '../hooks/useExams';
import {
  BarChart3,
  FileText,
  CheckCircle,
  Clock,
  TrendingUp,
} from 'lucide-react';

interface SupervisionStatsProps {
  areaId: string;
}

const SupervisionStats: React.FC<SupervisionStatsProps> = ({ areaId }) => {
  const { stats, isLoading, error } = useExamStats(areaId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, index) => (
          <div
            key={index}
            className="bg-white p-6 rounded-lg border border-gray-200"
          >
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex">
          <svg
            className="h-5 w-5 text-red-400"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          <span className="ml-2 text-sm text-red-700">
            Error al cargar las estadísticas del área
          </span>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total de Exámenes',
      value: stats.totalExams,
      icon: FileText,
      color: 'blue',
      description: 'Exámenes registrados',
    },
    {
      title: 'En Borrador',
      value: stats.draftExams,
      icon: Clock,
      color: 'yellow',
      description: 'Pendientes de completar',
    },
    {
      title: 'Completados',
      value: stats.completedExams,
      icon: CheckCircle,
      color: 'green',
      description: 'Listos para revisión',
    },
    {
      title: 'Finalizados',
      value: stats.finalizedExams,
      icon: BarChart3,
      color: 'purple',
      description: 'Proceso terminado',
    },
    {
      title: 'Promedio General',
      value: `${stats.averageScore.toFixed(1)}%`,
      icon: TrendingUp,
      color: 'indigo',
      description: 'Rendimiento del área',
    },
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: 'bg-brand-50 text-brand-800 border-brand-200',
      yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
      green: 'bg-green-50 text-green-600 border-green-200',
      purple: 'bg-purple-50 text-purple-600 border-purple-200',
      indigo: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {statCards.map((card, index) => {
        const Icon = card.icon;
        const colorClasses = getColorClasses(card.color);

        return (
          <div
            key={index}
            className="bg-white p-6 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">
                  {card.title}
                </p>
                <p className="text-2xl font-bold text-gray-900 mb-1">
                  {card.value}
                </p>
                <p className="text-xs text-gray-500">{card.description}</p>
              </div>
              <div className={`p-3 rounded-lg border ${colorClasses}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SupervisionStats;
