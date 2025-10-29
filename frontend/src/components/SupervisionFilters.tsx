import React, { useState } from 'react';
import { ExamFilters } from '../types/exam';
import { BeautyArea } from '../types/area';
import { Search, Filter, X } from 'lucide-react';

interface SupervisionFiltersProps {
  onFiltersChange: (filters: ExamFilters) => void;
  assignedAreas: BeautyArea[];
  selectedAreaId?: string | null;
}

const SupervisionFilters: React.FC<SupervisionFiltersProps> = ({
  onFiltersChange,
  assignedAreas,
  selectedAreaId,
}) => {
  const [filters, setFilters] = useState<ExamFilters>({});
  const [isExpanded, setIsExpanded] = useState(false);

  const handleFilterChange = (field: keyof ExamFilters, value: string) => {
    const newFilters = {
      ...filters,
      [field]: value || undefined,
    };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    setFilters({});
    onFiltersChange({});
  };

  const hasActiveFilters = Object.values(filters).some(
    value => value !== undefined && value !== ''
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Filter Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5 text-gray-400" />
          <h3 className="text-sm font-medium text-gray-900">
            Filtros de Búsqueda
          </h3>
          {hasActiveFilters && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-brand-100 text-brand-800">
              Filtros activos
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center"
            >
              <X className="h-4 w-4 mr-1" />
              Limpiar
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-sm text-brand-800 hover:text-brand-800"
          >
            {isExpanded ? 'Ocultar' : 'Mostrar'} filtros
          </button>
        </div>
      </div>

      {/* Quick Search */}
      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={filters.studentName || ''}
            onChange={e => handleFilterChange('studentName', e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
            placeholder="Buscar por nombre del estudiante..."
          />
        </div>
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="px-4 pb-4 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado del Examen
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

            {/* Area Filter (only show if not already filtered by area) */}
            {!selectedAreaId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Área de Belleza
                </label>
                <select
                  value={filters.areaId || ''}
                  onChange={e => handleFilterChange('areaId', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
                >
                  <option value="">Todas las áreas</option>
                  {assignedAreas.map(area => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Date From */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha Desde
              </label>
              <input
                type="date"
                value={filters.dateFrom || ''}
                onChange={e => handleFilterChange('dateFrom', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
              />
            </div>

            {/* Date To */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha Hasta
              </label>
              <input
                type="date"
                value={filters.dateTo || ''}
                onChange={e => handleFilterChange('dateTo', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
              />
            </div>

            {/* Student ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ID del Estudiante
              </label>
              <input
                type="text"
                value={filters.studentId || ''}
                onChange={e => handleFilterChange('studentId', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
                placeholder="Ej: EST001"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupervisionFilters;
