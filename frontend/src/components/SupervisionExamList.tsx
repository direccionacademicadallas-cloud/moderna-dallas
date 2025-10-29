import React from 'react';
import { ExamSummary } from '../types/exam';
import ExamStatusBadge from './ExamStatusBadge';
import { Eye, Calendar, User, Award } from 'lucide-react';

interface SupervisionExamListProps {
  exams: ExamSummary[];
  isLoading: boolean;
  onExamSelect: (examId: string) => void;
}

const SupervisionExamList: React.FC<SupervisionExamListProps> = ({
  exams,
  isLoading,
  onExamSelect,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-brand-800';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="h-8 w-20 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (exams.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">
          No hay exámenes
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          No se encontraron exámenes con los filtros aplicados.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-medium text-gray-900">
          Exámenes del Área ({exams.length})
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Lista de exámenes para supervisión y revisión
        </p>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estudiante
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Puntuación
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fechas
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {exams.map(exam => (
              <tr key={exam.id} className="hover:bg-brand-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-brand-100 flex items-center justify-center">
                        <User className="h-5 w-5 text-brand-800" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {exam.studentName}
                      </div>
                      <div className="text-sm text-gray-500">
                        ID: {exam.studentId}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <ExamStatusBadge status={exam.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <Award className="h-4 w-4 text-gray-400 mr-2" />
                    <div>
                      <div
                        className={`text-sm font-medium ${getScoreColor(exam.percentage)}`}
                      >
                        {exam.totalScore.toFixed(1)} / {exam.maxScore}
                      </div>
                      <div
                        className={`text-xs ${getScoreColor(exam.percentage)}`}
                      >
                        {exam.percentage.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <div className="space-y-1">
                    <div className="flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      <span className="text-xs">
                        Creado: {formatDate(exam.createdAt)}
                      </span>
                    </div>
                    {exam.completedAt && (
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        <span className="text-xs">
                          Completado: {formatDate(exam.completedAt)}
                        </span>
                      </div>
                    )}
                    {exam.finalizedAt && (
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        <span className="text-xs">
                          Finalizado: {formatDate(exam.finalizedAt)}
                        </span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => onExamSelect(exam.id)}
                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-brand-800 bg-brand-100 hover:bg-brand-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Ver Detalles
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden">
        <div className="divide-y divide-gray-200">
          {exams.map(exam => (
            <div key={exam.id} className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center mr-3">
                    <User className="h-4 w-4 text-brand-800" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {exam.studentName}
                    </div>
                    <div className="text-xs text-gray-500">
                      ID: {exam.studentId}
                    </div>
                  </div>
                </div>
                <ExamStatusBadge status={exam.status} />
              </div>

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Award className="h-4 w-4 text-gray-400 mr-2" />
                  <span
                    className={`text-sm font-medium ${getScoreColor(exam.percentage)}`}
                  >
                    {exam.totalScore.toFixed(1)} / {exam.maxScore} (
                    {exam.percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>

              <div className="text-xs text-gray-500 mb-3">
                <div>Creado: {formatDate(exam.createdAt)}</div>
                {exam.completedAt && (
                  <div>Completado: {formatDate(exam.completedAt)}</div>
                )}
                {exam.finalizedAt && (
                  <div>Finalizado: {formatDate(exam.finalizedAt)}</div>
                )}
              </div>

              <button
                onClick={() => onExamSelect(exam.id)}
                className="w-full inline-flex items-center justify-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-brand-800 bg-brand-100 hover:bg-brand-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800"
              >
                <Eye className="h-4 w-4 mr-1" />
                Ver Detalles
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SupervisionExamList;
