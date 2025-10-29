import React, { useState, useEffect } from 'react';
import { ExamSummary, ExamFilters } from '../types/exam';
import { BeautyArea } from '../types/area';
import ExamService from '../services/exam.service';
import AreaService from '../services/area.service';
import ExamStatusBadge from './ExamStatusBadge';
import { useAuth } from '../hooks/useAuth';

interface ExamListProps {
  onExamSelect: (examId: string) => void;
  filters?: ExamFilters;
  showFilters?: boolean;
}

const ExamList: React.FC<ExamListProps> = ({
  onExamSelect,
  filters: externalFilters,
  showFilters = true,
}) => {
  const { user } = useAuth();
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [areas, setAreas] = useState<BeautyArea[]>([]);
  const [filters, setFilters] = useState<ExamFilters>(externalFilters || {});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data
  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [examsResponse, areasResponse] = await Promise.all([
        ExamService.getExamSummaries(filters),
        showFilters
          ? AreaService.getAreas({ isActive: true })
          : Promise.resolve({ areas: [] }),
      ]);

      setExams(examsResponse);
      if (showFilters) {
        setAreas(areasResponse.areas);
      }
    } catch (err) {
      console.error('Error loading exams:', err);
      setError('Error al cargar los exámenes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (field: keyof ExamFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value || undefined,
    }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-800"></div>
        <span className="ml-2 text-gray-600">Cargando exámenes...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      {showFilters && (
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado
              </label>
              <select
                value={filters.status || ''}
                onChange={e => handleFilterChange('status', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
              >
                <option value="">Todos los estados</option>
                <option value="draft">Borrador</option>
                <option value="completed">Completado</option>
                <option value="finalized">Finalizado</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Área
              </label>
              <select
                value={filters.areaId || ''}
                onChange={e => handleFilterChange('areaId', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
              >
                <option value="">Todas las áreas</option>
                {areas.map(area => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del Estudiante
              </label>
              <input
                type="text"
                value={filters.studentName || ''}
                onChange={e =>
                  handleFilterChange('studentName', e.target.value)
                }
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
                placeholder="Buscar por nombre..."
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-brand-50"
              >
                Limpiar Filtros
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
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
            <span className="ml-2 text-sm text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* Exams List */}
      {exams.length === 0 ? (
        <div className="text-center py-12">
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
            {Object.keys(filters).length > 0
              ? 'No se encontraron exámenes con los filtros aplicados.'
              : 'Comience creando un nuevo examen.'}
          </p>
        </div>
      ) : (
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estudiante
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Área
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Puntuación
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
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
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {exam.studentName}
                        </div>
                        <div className="text-sm text-gray-500">
                          ID: {exam.studentId}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {exam.areaName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <ExamStatusBadge status={exam.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {exam.totalScore.toFixed(1)} / {exam.maxScore}
                      </div>
                      <div className="text-sm text-gray-500">
                        {exam.percentage.toFixed(1)}%
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>Creado: {formatDate(exam.createdAt)}</div>
                      {exam.completedAt && (
                        <div>Completado: {formatDate(exam.completedAt)}</div>
                      )}
                      {exam.finalizedAt && (
                        <div>Finalizado: {formatDate(exam.finalizedAt)}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => onExamSelect(exam.id)}
                        className="text-brand-800 hover:text-brand-900"
                      >
                        Ver Detalles
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamList;
