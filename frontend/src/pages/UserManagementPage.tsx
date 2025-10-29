import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { UserWithAreas, UserFilters } from '../types/user';
import { BeautyArea } from '../types/area';
import userService from '../services/user.service';
import areaService from '../services/area.service';
import UserForm from '../components/UserForm';
import UserAreaAssignmentModal from '../components/UserAreaAssignmentModal';
import ConfirmDialog from '../components/ConfirmDialog';

export function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserWithAreas[]>([]);
  const [areas, setAreas] = useState<BeautyArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<UserFilters>({});

  // Modal states
  const [showUserForm, setShowUserForm] = useState(false);
  const [showAreaAssignment, setShowAreaAssignment] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithAreas | null>(null);

  useEffect(() => {
    loadUsers();
    loadAreas();
  }, [filters]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const searchFilters = { ...filters };
      if (searchTerm.trim()) {
        searchFilters.search = searchTerm.trim();
      }
      const response = await userService.getUsers(searchFilters);
      setUsers(response.users);
      setError(null);
    } catch (err) {
      setError('Error al cargar usuarios');
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAreas = async () => {
    try {
      const response = await areaService.getActiveAreas();
      setAreas(response);
    } catch (err) {
      console.error('Error loading areas:', err);
    }
  };

  const handleSearch = () => {
    loadUsers();
  };

  const handleCreateUser = () => {
    setSelectedUser(null);
    setShowUserForm(true);
  };

  const handleEditUser = (user: UserWithAreas) => {
    setSelectedUser(user);
    setShowUserForm(true);
  };

  const handleDeleteUser = (user: UserWithAreas) => {
    setSelectedUser(user);
    setShowDeleteConfirm(true);
  };

  const handleAssignAreas = (user: UserWithAreas) => {
    setSelectedUser(user);
    setShowAreaAssignment(true);
  };

  const confirmDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      await userService.deleteUser(selectedUser.id);
      await loadUsers();
      setShowDeleteConfirm(false);
      setSelectedUser(null);
    } catch (err) {
      setError('Error al eliminar usuario');
      console.error('Error deleting user:', err);
    }
  };

  const handleToggleUserStatus = async (user: UserWithAreas) => {
    try {
      await userService.toggleUserStatus(user.id);
      await loadUsers();
    } catch (err) {
      setError('Error al cambiar estado del usuario');
      console.error('Error toggling user status:', err);
    }
  };

  const getUserLevelLabel = (level: 1 | 2 | 3): string => {
    switch (level) {
      case 1:
        return 'Profesor';
      case 2:
        return 'Supervisor';
      case 3:
        return 'Director';
      default:
        return 'Usuario';
    }
  };

  const getUserLevelColor = (level: 1 | 2 | 3): string => {
    switch (level) {
      case 1:
        return 'bg-green-100 text-green-800';
      case 2:
        return 'bg-brand-100 text-brand-800';
      case 3:
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
            Gestión de Usuarios
          </h1>
          <p className="mt-2 text-sm text-gray-700">
            Administra usuarios, niveles de acceso y asignaciones de áreas
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={handleCreateUser}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-800 hover:bg-brand-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Usuario
          </button>
        </div>
      </div>
      {/* Search and Filters */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label
              htmlFor="search"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Buscar usuarios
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
                placeholder="Buscar por nombre o email..."
              />
            </div>
          </div>

          {/* Access Level Filter */}
          <div>
            <label
              htmlFor="accessLevel"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Nivel de Acceso
            </label>
            <select
              id="accessLevel"
              value={filters.accessLevel || ''}
              onChange={e =>
                setFilters({
                  ...filters,
                  accessLevel: e.target.value
                    ? (parseInt(e.target.value) as 1 | 2 | 3)
                    : undefined,
                })
              }
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
            >
              <option value="">Todos los niveles</option>
              <option value="1">Nivel 1 - Profesor</option>
              <option value="2">Nivel 2 - Supervisor</option>
              <option value="3">Nivel 3 - Director</option>
            </select>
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
              <option value="true">Activos</option>
              <option value="false">Inactivos</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={handleSearch}
            className="inline-flex items-center px-4 py-2 border border-brand-800 rounded-md shadow-sm text-sm font-medium text-brand-800 bg-white hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800"
          >
            <Filter className="h-4 w-4 mr-2" />
            Aplicar Filtros
          </button>
        </div>
      </div>{' '}
      {/* 
Error Message */}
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
      {/* Users Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Lista de Usuarios ({users.length})
            </h3>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-800"></div>
              <p className="mt-2 text-sm text-gray-500">Cargando usuarios...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8">
              <Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No hay usuarios
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Comienza creando un nuevo usuario.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Usuario
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nivel de Acceso
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Áreas Asignadas
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha de Creación
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map(user => (
                    <tr key={user.id} className="hover:bg-brand-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {user.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getUserLevelColor(user.accessLevel)}`}
                        >
                          {getUserLevelLabel(user.accessLevel)} (Nivel{' '}
                          {user.accessLevel})
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {user.accessLevel === 2 &&
                        user.areaAssignments.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {user.areaAssignments
                              .slice(0, 2)
                              .map(assignment => (
                                <span
                                  key={assignment.id}
                                  className="inline-flex px-2 py-1 text-xs font-medium bg-brand-100 text-brand-800 rounded-full"
                                >
                                  {assignment.area.name}
                                </span>
                              ))}
                            {user.areaAssignments.length > 2 && (
                              <span className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                                +{user.areaAssignments.length - 2} más
                              </span>
                            )}
                          </div>
                        ) : user.accessLevel === 2 ? (
                          <span className="text-sm text-gray-500">
                            Sin áreas asignadas
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {user.isActive ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString('es-ES')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleEditUser(user)}
                            className="text-brand-800 hover:text-brand-900"
                            title="Editar usuario"
                          >
                            <Edit className="h-4 w-4" />
                          </button>

                          {user.accessLevel === 2 && (
                            <button
                              onClick={() => handleAssignAreas(user)}
                              className="text-green-600 hover:text-green-900"
                              title="Asignar áreas"
                            >
                              <MapPin className="h-4 w-4" />
                            </button>
                          )}

                          <button
                            onClick={() => handleToggleUserStatus(user)}
                            className={
                              user.isActive
                                ? 'text-orange-600 hover:text-orange-900'
                                : 'text-green-600 hover:text-green-900'
                            }
                            title={
                              user.isActive
                                ? 'Desactivar usuario'
                                : 'Activar usuario'
                            }
                          >
                            {user.isActive ? (
                              <UserX className="h-4 w-4" />
                            ) : (
                              <UserCheck className="h-4 w-4" />
                            )}
                          </button>

                          {user.id !== currentUser.id && (
                            <button
                              onClick={() => handleDeleteUser(user)}
                              className="text-red-600 hover:text-red-900"
                              title="Eliminar usuario"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      {/* User Form Modal */}
      {showUserForm && (
        <UserForm
          user={selectedUser}
          onClose={() => {
            setShowUserForm(false);
            setSelectedUser(null);
          }}
          onSuccess={() => {
            setShowUserForm(false);
            setSelectedUser(null);
            loadUsers();
          }}
        />
      )}
      {/* Area Assignment Modal */}
      {showAreaAssignment && selectedUser && (
        <UserAreaAssignmentModal
          user={selectedUser}
          areas={areas}
          onClose={() => {
            setShowAreaAssignment(false);
            setSelectedUser(null);
          }}
          onSuccess={() => {
            setShowAreaAssignment(false);
            setSelectedUser(null);
            loadUsers();
          }}
        />
      )}
      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && selectedUser && (
        <ConfirmDialog
          title="Eliminar Usuario"
          message={`¿Estás seguro de que deseas eliminar al usuario "${selectedUser.name}"? Esta acción no se puede deshacer.`}
          confirmText="Eliminar"
          cancelText="Cancelar"
          onConfirm={confirmDeleteUser}
          onCancel={() => {
            setShowDeleteConfirm(false);
            setSelectedUser(null);
          }}
          type="danger"
        />
      )}
    </div>
  );
}

export default UserManagementPage;
