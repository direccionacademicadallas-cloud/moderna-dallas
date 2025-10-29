import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { BeautyArea, CreateAreaDto, UpdateAreaDto } from '../types/area';
import areaService from '../services/area.service';
import { validateAreaForm, formatValidationErrors } from '../utils/validation';
import { useNotifications } from '../contexts/NotificationContext';
import FormField from './FormField';

interface AreaFormProps {
  area?: BeautyArea | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function AreaForm({ area, onClose, onSuccess }: AreaFormProps) {
  const { showSuccess, showError } = useNotifications();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    if (area) {
      setFormData({
        name: area.name,
        description: area.description || '',
        isActive: area.isActive,
      });
    }
  }, [area]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form data
    const validation = validateAreaForm({
      name: formData.name,
      description: formData.description,
    });

    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      showError(
        'Error de validación',
        formatValidationErrors(validation.errors)
      );
      return;
    }

    setLoading(true);
    setValidationErrors({});

    try {
      if (area) {
        // Update existing area
        const updateData: UpdateAreaDto = {
          name: formData.name,
          description: formData.description || undefined,
          isActive: formData.isActive,
        };
        await areaService.updateArea(area.id, updateData);
        showSuccess(
          'Área actualizada',
          'El área ha sido actualizada correctamente'
        );
      } else {
        // Create new area
        const createData: CreateAreaDto = {
          name: formData.name,
          description: formData.description || undefined,
        };
        await areaService.createArea(createData);
        showSuccess('Área creada', 'El área ha sido creada correctamente');
      }
      onSuccess();
    } catch (err: any) {
      // Error handling is now done by the HTTP client
      console.error('Error saving area:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (name: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            {area ? 'Editar Área' : 'Crear Nueva Área'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Nombre del área"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleFieldChange}
            required
            errors={validationErrors.name}
            placeholder="Ej: Tratamientos Capilares"
          />

          <FormField
            label="Descripción"
            name="description"
            type="textarea"
            value={formData.description}
            onChange={handleFieldChange}
            errors={validationErrors.description}
            placeholder="Descripción opcional del área de belleza..."
            rows={3}
            helpText="Descripción opcional para proporcionar más detalles sobre el área"
          />

          {area && (
            <FormField
              label="Área activa"
              name="isActive"
              type="checkbox"
              value={formData.isActive}
              onChange={handleFieldChange}
              helpText="Las áreas inactivas no aparecerán en los formularios de examen"
            />
          )}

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
              disabled={loading}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-800 hover:bg-brand-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800 disabled:opacity-50"
            >
              {loading ? 'Guardando...' : area ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AreaForm;
