import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { UserWithAreas, CreateUserDto, UpdateUserDto } from '../types/user';
import { BeautyArea } from '../types/area';
import userService from '../services/user.service';
import areaService from '../services/area.service';
import { validateUserForm, formatValidationErrors } from '../utils/validation';
import { useNotifications } from '../contexts/NotificationContext';
import FormField from './FormField';

interface UserFormProps {
  user?: UserWithAreas | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function UserForm({ user, onClose, onSuccess }: UserFormProps) {
  const { showSuccess, showError } = useNotifications();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    googleId: '',
    accessLevel: 1 as 1 | 2 | 3,
    isActive: true,
    assignedAreaIds: [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const [areas, setAreas] = useState<BeautyArea[]>([]);
  const [loadingAreas, setLoadingAreas] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[]>
  >({});

  // Cargar áreas disponibles
  useEffect(() => {
    const loadAreas = async () => {
      setLoadingAreas(true);
      try {
        const response = await areaService.getAreas();
        setAreas(response.areas);
      } catch (error) {
        console.error('Error loading areas:', error);
        showError('Error', 'No se pudieron cargar las áreas disponibles');
      } finally {
        setLoadingAreas(false);
      }
    };

    loadAreas();
  }, [showError]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        googleId: user.googleId,
        accessLevel: user.accessLevel,
        isActive: user.isActive,
        assignedAreaIds: user.areaAssignments?.map(assignment => assignment.areaId) || [],
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form data
    const validation = validateUserForm({
      name: formData.name,
      email: formData.email,
      googleId: user ? undefined : (formData.googleId || undefined), // Opcional ahora
      accessLevel: formData.accessLevel,
    });

    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      showError(
        'Error de validación',
        formatValidationErrors(validation.errors)
      );
      return;
    }

    // Validación adicional para usuarios nivel 1
    if (formData.accessLevel === 1 && formData.assignedAreaIds.length === 0) {
      showError(
        'Error de validación',
        'Los usuarios de nivel 1 deben tener al menos un área asignada'
      );
      return;
    }

    setLoading(true);
    setValidationErrors({});

    try {
      if (user) {
        // Update existing user
        const updateData: UpdateUserDto = {
          name: formData.name,
          email: formData.email,
          accessLevel: formData.accessLevel,
          isActive: formData.isActive,
        };
        await userService.updateUser(user.id, updateData);
        showSuccess(
          'Usuario actualizado',
          'El usuario ha sido actualizado correctamente'
        );
      } else {
        // Create new user
        const createData: CreateUserDto = {
          name: formData.name,
          email: formData.email,
          googleId: formData.googleId || `manual-${Date.now()}`, // Generar ID automático si no se proporciona
          accessLevel: formData.accessLevel,
          assignedAreaIds: formData.accessLevel === 1 ? formData.assignedAreaIds : undefined,
        };
        await userService.createUser(createData);
        showSuccess(
          'Usuario creado',
          'El usuario ha sido creado correctamente'
        );
      }
      onSuccess();
    } catch (err: any) {
      // Error handling is now done by the HTTP client
      console.error('Error saving user:', err);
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

  const handleAreaToggle = (areaId: string) => {
    setFormData(prev => ({
      ...prev,
      assignedAreaIds: prev.assignedAreaIds.includes(areaId)
        ? prev.assignedAreaIds.filter(id => id !== areaId)
        : [...prev.assignedAreaIds, areaId]
    }));
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            {user ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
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
            label="Nombre completo"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleFieldChange}
            required
            errors={validationErrors.name}
            placeholder="Ingrese el nombre completo"
            autoComplete="name"
          />

          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleFieldChange}
            required
            errors={validationErrors.email}
            placeholder="usuario@ejemplo.com"
            autoComplete="email"
          />

          {!user && (
            <FormField
              label="Google ID (Opcional)"
              name="googleId"
              type="text"
              value={formData.googleId}
              onChange={handleFieldChange}
              required={false}
              errors={validationErrors.googleId}
              placeholder="Dejar vacío para generar automáticamente"
              helpText="Si se deja vacío, se generará automáticamente un ID único"
            />
          )}

          <FormField
            label="Nivel de Acceso"
            name="accessLevel"
            type="select"
            value={formData.accessLevel}
            onChange={handleFieldChange}
            required
            errors={validationErrors.accessLevel}
            options={[
              { value: 1, label: 'Nivel 1 - Profesor' },
              { value: 2, label: 'Nivel 2 - Supervisor' },
              { value: 3, label: 'Nivel 3 - Director' },
            ]}
            helpText="Determina los permisos del usuario en el sistema"
          />

          {/* Selector de áreas para usuarios nivel 1 */}
          {formData.accessLevel === 1 && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Áreas Asignadas *
              </label>
              {loadingAreas ? (
                <div className="text-sm text-gray-500">Cargando áreas...</div>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-300 rounded-md p-3">
                  {areas.length === 0 ? (
                    <div className="text-sm text-gray-500">No hay áreas disponibles</div>
                  ) : (
                    areas.map((area) => (
                      <label key={area.id} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.assignedAreaIds.includes(area.id)}
                          onChange={() => handleAreaToggle(area.id)}
                          className="rounded border-gray-300 text-brand-800 focus:ring-brand-800"
                        />
                        <span className="text-sm text-gray-700">{area.name}</span>
                      </label>
                    ))
                  )}
                </div>
              )}
              <p className="text-xs text-gray-500">
                Los usuarios de nivel 1 solo pueden acceder a las áreas asignadas
              </p>
            </div>
          )}

          {user && (
            <FormField
              label="Usuario activo"
              name="isActive"
              type="checkbox"
              value={formData.isActive}
              onChange={handleFieldChange}
              helpText="Los usuarios inactivos no pueden acceder al sistema"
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
              {loading ? 'Guardando...' : user ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserForm;
