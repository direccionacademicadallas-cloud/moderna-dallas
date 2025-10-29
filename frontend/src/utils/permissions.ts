/**
 * Permission validation utilities
 * Provides centralized permission checking and validation
 */

import React from 'react'
import { User } from '../types/auth'

export type AccessLevel = 1 | 2 | 3
export type Permission = 
  | 'view_own_exams'
  | 'create_exams'
  | 'edit_own_exams'
  | 'finalize_own_exams'
  | 'view_area_exams'
  | 'view_area_stats'
  | 'manage_users'
  | 'manage_areas'
  | 'view_all_exams'
  | 'edit_all_exams'
  | 'delete_users'
  | 'delete_areas'
  | 'assign_areas'

/**
 * Permission matrix defining what each access level can do
 */
const PERMISSION_MATRIX: Record<AccessLevel, Permission[]> = {
  1: [ // Profesor (Level 1)
    'view_own_exams',
    'create_exams',
    'edit_own_exams',
    'finalize_own_exams'
  ],
  2: [ // Supervisor (Level 2)
    'view_own_exams',
    'create_exams',
    'edit_own_exams',
    'finalize_own_exams',
    'view_area_exams',
    'view_area_stats'
  ],
  3: [ // Director (Level 3)
    'view_own_exams',
    'create_exams',
    'edit_own_exams',
    'finalize_own_exams',
    'view_area_exams',
    'view_area_stats',
    'manage_users',
    'manage_areas',
    'view_all_exams',
    'edit_all_exams',
    'delete_users',
    'delete_areas',
    'assign_areas'
  ]
}

/**
 * Check if user has a specific permission
 */
export function hasPermission(user: User | null, permission: Permission): boolean {
  if (!user) return false
  
  const userPermissions = PERMISSION_MATRIX[user.accessLevel] || []
  return userPermissions.includes(permission)
}

/**
 * Check if user has any of the specified permissions
 */
export function hasAnyPermission(user: User | null, permissions: Permission[]): boolean {
  if (!user) return false
  
  return permissions.some(permission => hasPermission(user, permission))
}

/**
 * Check if user has all of the specified permissions
 */
export function hasAllPermissions(user: User | null, permissions: Permission[]): boolean {
  if (!user) return false
  
  return permissions.every(permission => hasPermission(user, permission))
}

/**
 * Check if user has required access level
 */
export function hasAccessLevel(user: User | null, requiredLevel: AccessLevel): boolean {
  if (!user) return false
  
  return user.accessLevel >= requiredLevel
}

/**
 * Check if user can access a specific route
 */
export function canAccessRoute(user: User | null, route: string): boolean {
  if (!user) return false

  // Route-based permission mapping
  const routePermissions: Record<string, Permission[]> = {
    '/dashboard': [], // All authenticated users can access dashboard
    '/exams': ['view_own_exams'],
    '/exams/create': ['create_exams'],
    '/supervision': ['view_area_exams'],
    '/users': ['manage_users'],
    '/areas': ['manage_areas']
  }

  const requiredPermissions = routePermissions[route]
  if (!requiredPermissions) {
    // If route is not defined, allow access (default behavior)
    return true
  }

  if (requiredPermissions.length === 0) {
    // No specific permissions required, just need to be authenticated
    return true
  }

  return hasAnyPermission(user, requiredPermissions)
}

/**
 * Check if user can edit a specific exam
 */
export function canEditExam(user: User | null, exam: { createdBy: string; status: string }): boolean {
  if (!user) return false

  // Directors can edit all exams
  if (hasPermission(user, 'edit_all_exams')) {
    return true
  }

  // Users can edit their own exams if not finalized
  if (exam.createdBy === user.id && exam.status !== 'finalized') {
    return hasPermission(user, 'edit_own_exams')
  }

  return false
}

/**
 * Check if user can finalize a specific exam
 */
export function canFinalizeExam(user: User | null, exam: { createdBy: string; status: string }): boolean {
  if (!user) return false

  // Can only finalize completed exams
  if (exam.status !== 'completed') {
    return false
  }

  // Directors can finalize all exams
  if (hasPermission(user, 'edit_all_exams')) {
    return true
  }

  // Users can finalize their own exams
  if (exam.createdBy === user.id) {
    return hasPermission(user, 'finalize_own_exams')
  }

  return false
}

/**
 * Check if user can view exams from a specific area
 */
export function canViewAreaExams(user: User | null, areaId: string): boolean {
  if (!user) return false

  // Directors can view all areas
  if (hasPermission(user, 'view_all_exams')) {
    return true
  }

  // Supervisors can view their assigned areas
  if (hasPermission(user, 'view_area_exams')) {
    return user.assignedAreas?.includes(areaId) || false
  }

  return false
}

/**
 * Check if user can manage (create/edit/delete) users
 */
export function canManageUsers(user: User | null): boolean {
  return hasPermission(user, 'manage_users')
}

/**
 * Check if user can manage (create/edit/delete) areas
 */
export function canManageAreas(user: User | null): boolean {
  return hasPermission(user, 'manage_areas')
}

/**
 * Get user level label
 */
export function getUserLevelLabel(accessLevel: AccessLevel): string {
  switch (accessLevel) {
    case 1: return 'Profesor'
    case 2: return 'Supervisor'
    case 3: return 'Director'
    default: return 'Usuario'
  }
}

/**
 * Get user level description
 */
export function getUserLevelDescription(accessLevel: AccessLevel): string {
  switch (accessLevel) {
    case 1: return 'Puede crear y evaluar exámenes'
    case 2: return 'Puede supervisar exámenes de áreas asignadas'
    case 3: return 'Acceso completo al sistema'
    default: return 'Sin permisos específicos'
  }
}

/**
 * Validate if user can perform an action and return error message if not
 */
export function validatePermission(
  user: User | null, 
  permission: Permission
): { allowed: boolean; message?: string } {
  if (!user) {
    return {
      allowed: false,
      message: 'Debe iniciar sesión para realizar esta acción'
    }
  }

  if (!hasPermission(user, permission)) {
    return {
      allowed: false,
      message: `No tiene permisos suficientes para realizar esta acción. Se requiere: ${getPermissionDescription(permission)}`
    }
  }

  return { allowed: true }
}

/**
 * Get human-readable description of a permission
 */
function getPermissionDescription(permission: Permission): string {
  const descriptions: Record<Permission, string> = {
    'view_own_exams': 'Ver sus propios exámenes',
    'create_exams': 'Crear exámenes',
    'edit_own_exams': 'Editar sus propios exámenes',
    'finalize_own_exams': 'Finalizar sus propios exámenes',
    'view_area_exams': 'Ver exámenes de áreas asignadas',
    'view_area_stats': 'Ver estadísticas de áreas',
    'manage_users': 'Gestionar usuarios',
    'manage_areas': 'Gestionar áreas',
    'view_all_exams': 'Ver todos los exámenes',
    'edit_all_exams': 'Editar todos los exámenes',
    'delete_users': 'Eliminar usuarios',
    'delete_areas': 'Eliminar áreas',
    'assign_areas': 'Asignar áreas a usuarios'
  }

  return descriptions[permission] || permission
}

/**
 * Permission-based component wrapper
 */
export interface PermissionWrapperProps {
  user: User | null
  permission?: Permission
  permissions?: Permission[]
  accessLevel?: AccessLevel
  fallback?: React.ReactNode
  children: React.ReactNode
}

/**
 * Higher-order component for permission-based rendering
 */
export function withPermission<P extends object>(
  Component: React.ComponentType<P>,
  requiredPermission: Permission | Permission[],
  fallback?: React.ComponentType<P>
) {
  return function PermissionWrappedComponent(props: P & { user?: User | null }) {
    const { user, ...componentProps } = props
    
    const hasRequiredPermission = Array.isArray(requiredPermission)
      ? hasAnyPermission(user || null, requiredPermission)
      : hasPermission(user || null, requiredPermission)

    if (!hasRequiredPermission) {
      if (fallback) {
        const FallbackComponent = fallback
        return React.createElement(FallbackComponent, componentProps as P)
      }
      return null
    }

    return React.createElement(Component, componentProps as P)
  }
}