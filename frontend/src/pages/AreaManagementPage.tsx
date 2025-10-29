import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Plus,
  Search,
  Edit,
  Trash2,
  ToggleLeft,
  ToggleRight,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { BeautyArea, AreaFilters } from '../types/area';
import areaService from '../services/area.service';
import AreaForm from '../components/AreaForm';
import ConfirmDialog from '../components/ConfirmDialog';

export function AreaManagementPage() {
  const { user: currentUser } = useAuth();
  const [areas, setAreas] = useState<BeautyArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<AreaFilters>({});

  // Modal states
  const [showAreaForm, setShowAreaForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedArea, setSelectedArea] = useState<BeautyArea | null>(null);

  useEffect(() => {
    loadAreas();
  }, [filters]);

  const loadAreas = async () => {
    try {
      setLoading(true);
      const searchFilters = { ...filters };
      if (searchTerm.trim()) {
        searchFilters.search = searchTerm.trim();
      }
      const response = await areaService.getAreas(searchFilters);
      setAreas(response.areas);
      setError(null);
    } catch (err) {
      setError('Error al cargar áreas de belleza');
      console.error('Error loading areas:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    loadAreas();
  };

  const handleCreateArea = () => {
    setSelectedArea(null);
    setShowAreaForm(true);
  };

  const handleEditArea = (area: BeautyArea) => {
    setSelectedArea(area);
    setShowAreaForm(true);
  };

  const handleDeleteArea = (area: BeautyArea) => {
    setSelectedArea(area);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteArea = async () => {
    if (!selectedArea) return;

    try {
      await areaService.deleteArea(selectedArea.id);
      await loadAreas();
      setShowDeleteConfirm(false);
      setSelectedArea(null);
    } catch (err) {
      setError('Error al eliminar área. Puede que tenga exámenes asociados.');
      console.error('Error deleting area:', err);
    }
  };

  const handleToggleAreaStatus = async (area: BeautyArea) => {
    try {
      await areaService.toggleAreaStatus(area.id);
      await loadAreas();
    } catch (err) {
      setError('Error al cambiar estado del área');
      console.error('Error toggling area status:', err);
    }
  };

  if (!currentUser || currentUser.accessLevel < 3) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            Acceso Denegado
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            No tienes permisos para acceder a esta página.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Gestión de Áreas de Belleza
          </h1>
          <p className="mt-2 text-sm text-gray-700">
            Administra las áreas de especialización del instituto
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={handleCreateArea}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-800 hover:bg-brand-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nueva Área
          </button>
        </div>
      </div>
      {/* Search and Filters */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label
              htmlFor="search"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Buscar áreas
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSearch()}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-brand-800 focus:border-brand-800"
                placeholder="Buscar por nombre o descripción..."
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Estado
            </label>
            <select
              id="status"
              value={
                filters.isActive !== undefined
                  ? filters.isActive.toString()
                  : ''
              }
              onChange={e =>
                setFilters({
                  ...filters,
                  isActive: e.target.value
                    ? e.target.value === 'true'
                    : undefined,
                })
              }
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
            >
              <option value="">Todos los estados</option>
              <option value="true">Activas</option>
              <option value="false">Inactivas</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={handleSearch}
            className="inline-flex items-center px-4 py-2 border border-brand-800 rounded-md shadow-sm text-sm font-medium text-brand-800 bg-white hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800"
          >
            <Search className="h-4 w-4 mr-2" />
            Buscar
          </button>
        </div>
      </div>{' '}
      {/* E
rror Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}
      {/* Areas Grid */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Áreas de Belleza ({areas.length})
            </h3>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-800"></div>
              <p className="mt-2 text-sm text-gray-500">Cargando áreas...</p>
            </div>
          ) : areas.length === 0 ? (
            <div className="text-center py-8">
              <MapPin className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No hay áreas
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Comienza creando una nueva área de belleza.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {areas.map(area => (
                <div
                  key={area.id}
                  className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-medium text-gray-900 mb-2">
                          {area.name}
                        </h4>
                        {area.description && (
                          <p className="text-sm text-gray-600 mb-3">
                            {area.description}
                          </p>
                        )}
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              area.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {area.isActive ? 'Activa' : 'Inactiva'}
                          </span>
                          <span>
                            Creada:{' '}
                            {new Date(area.createdAt).toLocaleDateString(
                              'es-ES'
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditArea(area)}
                          className="text-brand-800 hover:text-brand-900"
                          title="Editar área"
                        >
                          <Edit className="h-4 w-4" />
                        </button>

                        <button
                          onClick={() => handleToggleAreaStatus(area)}
                          className={
                            area.isActive
                              ? 'text-orange-600 hover:text-orange-900'
                              : 'text-green-600 hover:text-green-900'
                          }
                          title={
                            area.isActive ? 'Desactivar área' : 'Activar área'
                          }
                        >
                          {area.isActive ? (
                            <ToggleRight className="h-4 w-4" />
                          ) : (
                            <ToggleLeft className="h-4 w-4" />
                          )}
                        </button>

                        <button
                          onClick={() => handleDeleteArea(area)}
                          className="text-red-600 hover:text-red-900"
                          title="Eliminar área"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center text-sm text-gray-500">
                        <FileText className="h-4 w-4 mr-1" />
                        <span>Ver exámenes</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* Area Form Modal */}
      {showAreaForm && (
        <AreaForm
          area={selectedArea}
          onClose={() => {
            setShowAreaForm(false);
            setSelectedArea(null);
          }}
          onSuccess={() => {
            setShowAreaForm(false);
            setSelectedArea(null);
            loadAreas();
          }}
        />
      )}
      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && selectedArea && (
        <ConfirmDialog
          title="Eliminar Área"
          message={`¿Estás seguro de que deseas eliminar el área "${selectedArea.name}"? Esta acción no se puede deshacer y puede afectar exámenes existentes.`}
          confirmText="Eliminar"
          cancelText="Cancelar"
          onConfirm={confirmDeleteArea}
          onCancel={() => {
            setShowDeleteConfirm(false);
            setSelectedArea(null);
          }}
          type="danger"
        />
      )}
    </div>
  );
}

export default AreaManagementPage;
