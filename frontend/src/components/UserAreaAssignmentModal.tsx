import React, { useState, useEffect } from 'react';
import { X, AlertCircle, MapPin } from 'lucide-react';
import { UserWithAreas, AssignAreasDto } from '../types/user';
import { BeautyArea } from '../types/area';
import userService from '../services/user.service';

interface UserAreaAssignmentModalProps {
  user: UserWithAreas;
  areas: BeautyArea[];
  onClose: () => void;
  onSuccess: () => void;
}

export function UserAreaAssignmentModal({
  user,
  areas,
  onClose,
  onSuccess,
}: UserAreaAssignmentModalProps) {
  const [selectedAreaIds, setSelectedAreaIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize with currently assigned areas
    const currentAreaIds = user.areaAssignments.map(
      assignment => assignment.areaId
    );
    setSelectedAreaIds(currentAreaIds);
  }, [user]);

  const handleAreaToggle = (areaId: string) => {
    setSelectedAreaIds(prev =>
      prev.includes(areaId)
        ? prev.filter(id => id !== areaId)
        : [...prev, areaId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const assignData: AssignAreasDto = {
        areaIds: selectedAreaIds,
      };
      await userService.assignAreas(user.id, assignData);
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al asignar áreas');
    } finally {
      setLoading(false);
    }
  };

  const activeAreas = areas.filter(area => area.isActive);

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              Asignar Áreas de Belleza
            </h3>
            <p className="text-sm text-gray-600">
              Usuario: {user.name} (Nivel {user.accessLevel})
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {user.accessLevel !== 2 && (
          <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
              <div className="ml-3">
                <p className="text-sm text-yellow-800">
                  Solo los usuarios de Nivel 2 (Supervisores) pueden tener áreas
                  asignadas.
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Seleccionar áreas de belleza:
            </label>

            {activeAreas.length === 0 ? (
              <div className="text-center py-8">
                <MapPin className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  No hay áreas disponibles
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  No hay áreas de belleza activas para asignar.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {activeAreas.map(area => (
                  <div
                    key={area.id}
                    className="flex items-center p-3 border border-gray-200 rounded-md hover:bg-brand-50"
                  >
                    <input
                      type="checkbox"
                      id={`area-${area.id}`}
                      checked={selectedAreaIds.includes(area.id)}
                      onChange={() => handleAreaToggle(area.id)}
                      disabled={user.accessLevel !== 2}
                      className="h-4 w-4 text-brand-800 focus:ring-brand-800 border-gray-300 rounded disabled:opacity-50"
                    />
                    <label
                      htmlFor={`area-${area.id}`}
                      className="ml-3 flex-1 cursor-pointer"
                    >
                      <div className="text-sm font-medium text-gray-900">
                        {area.name}
                      </div>
                      {area.description && (
                        <div className="text-sm text-gray-500">
                          {area.description}
                        </div>
                      )}
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-gray-50 rounded-md p-3">
            <p className="text-sm text-gray-600">
              <strong>Áreas seleccionadas:</strong> {selectedAreaIds.length}
            </p>
            {selectedAreaIds.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {selectedAreaIds.map(areaId => {
                  const area = areas.find(a => a.id === areaId);
                  return area ? (
                    <span
                      key={areaId}
                      className="inline-flex px-2 py-1 text-xs font-medium bg-brand-100 text-brand-800 rounded-full"
                    >
                      {area.name}
                    </span>
                  ) : null;
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-brand-800 rounded-md shadow-sm text-sm font-medium text-brand-800 bg-white hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || user.accessLevel !== 2}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-800 hover:bg-brand-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800 disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Asignar Áreas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserAreaAssignmentModal;
